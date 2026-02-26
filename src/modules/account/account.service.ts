import { convertEnum, RpcStatus } from '@choncinema/common'
import {
	ConfirmEmailChangeRequest,
	ConfirmPhoneChangeRequest,
	GetAccountRequest,
	InitEmailChangeRequest,
	InitPhoneChangeRequest
} from '@choncinema/contracts/gen/ts/account'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { Role } from '@prisma/generated/enums'

import { TypeEnum } from '../auth/type.enum'
import { OtpService } from '../otp/otp.service'

import { AccountRepository } from './account.repository'
import { MessagingService } from '@/infrastructure/messaging/messaging.service'
import { UserRepository } from '@/shared/repositories'

@Injectable()
export class AccountService {
	constructor(
		private readonly messagingService: MessagingService,
		private readonly accountRepository: AccountRepository,
		private readonly userRepository: UserRepository,
		private readonly otpService: OtpService
	) {}
	async getAccount(data: GetAccountRequest) {
		const { id } = data
		const account = await this.accountRepository.findById(id)
		if (!account) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Account not found'
			})
		}

		return {
			id: account.id,
			phone: account.phone,
			email: account.email,
			isPhoneVerified: account.isPhoneVerified,
			isEmailVerified: account.isEmailVerified,

			role: convertEnum(Role, account.role)
		}
	}

	async initEmailChange(data: InitEmailChangeRequest) {
		const { email, userId } = data

		const existedAccount = await this.userRepository.findByEmail(email)

		if (existedAccount) {
			throw new RpcException({
				code: RpcStatus.ALREADY_EXISTS,
				message: 'Email is already in use'
			})
		}

		const { code, hash } = await this.otpService.send(email, TypeEnum.EMAIL)

		await this.messagingService.emailChanged({
			email,
			code
		})

		await this.accountRepository.upsertPendingChange({
			accountId: userId,
			type: 'email',
			value: email,
			codeHash: hash,
			expiresAt: new Date(Date.now() + 5 * 60 * 1000)
		})

		return { ok: true }
	}

	async confirmEmailChange(data: ConfirmEmailChangeRequest) {
		const { email, code, userId } = data

		const pending = await this.accountRepository.findPendingChange(
			userId,
			'email'
		)

		if (!pending) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Pending change not found'
			})
		}

		if (pending.value !== email) {
			throw new RpcException({
				code: RpcStatus.INVALID_ARGUMENT,
				message: 'Email is invalid'
			})
		}

		if (pending.expiresAt < new Date()) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Pending change is expired'
			})
		}

		this.otpService.verify(pending.value, TypeEnum.EMAIL, code)

		await this.userRepository.update(userId, {
			email,
			isEmailVerified: true
		})

		await this.accountRepository.deletePendingChange(userId, 'email')

		return { ok: true }
	}

	async initPhoneChange(data: InitPhoneChangeRequest) {
		const { phone, userId } = data

		const existedAccount = await this.userRepository.findByPhone(phone)

		if (existedAccount) {
			throw new RpcException({
				code: RpcStatus.ALREADY_EXISTS,
				message: 'Phone is already in use'
			})
		}

		const { code, hash } = await this.otpService.send(phone, TypeEnum.EMAIL)

		await this.messagingService.phoneChanged({
			phone,
			code
		})

		await this.accountRepository.upsertPendingChange({
			accountId: userId,
			type: 'phone',
			value: phone,
			codeHash: hash,
			expiresAt: new Date(Date.now() + 5 * 60 * 1000)
		})

		return { ok: true }
	}

	async confirmPhoneChange(data: ConfirmPhoneChangeRequest) {
		const { phone, code, userId } = data

		const pending = await this.accountRepository.findPendingChange(
			userId,
			'phone'
		)

		if (!pending) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Pending change not found'
			})
		}

		if (pending.value !== phone) {
			throw new RpcException({
				code: RpcStatus.INVALID_ARGUMENT,
				message: 'Phone is invalid'
			})
		}

		if (pending.expiresAt < new Date()) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Pending change is expired'
			})
		}

		this.otpService.verify(pending.value, TypeEnum.PHONE, code)

		await this.userRepository.update(userId, {
			phone,
			isPhoneVerified: true
		})

		await this.accountRepository.deletePendingChange(userId, 'phone')

		return { ok: true }
	}
}
