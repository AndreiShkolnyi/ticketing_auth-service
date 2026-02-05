import { RpcStatus } from '@choncinema/common'
import {
	type RefreshTokensRequest,
	type RefreshTokensResponse,
	type SendOtpRequest,
	type VerifyOtpRequest,
	type VerifyOtpResponse
} from '@choncinema/contracts/gen/auth'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { Account } from '@prisma/generated/client'

import { OtpService } from '../otp/otp.service'
import { TokenService } from '../token/token.service'
import { UserClientGrpc } from '../users/users.grpc'

import { TypeEnum } from './type.enum'
import { MessagingService } from '@/infrastructure/messaging/messaging.service'
import { UserRepository } from '@/shared/repositories'

@Injectable()
export class AuthService {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly otpService: OtpService,
		private readonly tokenService: TokenService,
		private readonly messagingService: MessagingService,
		private readonly usersClient: UserClientGrpc
	) {}
	async sendOtp(data: SendOtpRequest) {
		const { identifier, type } = data
		const accountType: TypeEnum =
			TypeEnum[data.type as unknown as keyof typeof TypeEnum]

		let account: Account | null

		if (accountType === TypeEnum.PHONE) {
			account = await this.userRepository.findByPhone(identifier)
		} else {
			account = await this.userRepository.findByEmail(identifier)
		}

		if (!account) {
			account = await this.userRepository.createAccount({
				email: accountType === TypeEnum.PHONE ? null : identifier,
				phone: accountType === TypeEnum.EMAIL ? null : identifier
			})
		}

		const { code } = await this.otpService.send(identifier, type)

		await this.messagingService.otpRequested({
			identifier,
			type: String(type),
			code
		})

		return {
			ok: true
		}
	}

	async verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
		const { identifier, code, type } = data
		const accountType =
			TypeEnum[data.type as unknown as keyof typeof TypeEnum]

		await this.otpService.verify(String(identifier), type, String(code))

		let account: Account | null

		if (accountType === TypeEnum.PHONE) {
			account = await this.userRepository.findByPhone(identifier)
		} else {
			account = await this.userRepository.findByEmail(identifier)
		}

		if (!account) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Account not found'
			})
		}

		if (accountType === TypeEnum.PHONE && !account.isPhoneVerified) {
			await this.userRepository.update(account.id, {
				isPhoneVerified: true
			})
		}

		if (accountType === TypeEnum.EMAIL && !account.isEmailVerified) {
			await this.userRepository.update(account.id, {
				isEmailVerified: true
			})
		}

		this.usersClient.create({ id: account.id }).subscribe()

		return this.tokenService.generate(account.id)
	}

	public refreshTokens(data: RefreshTokensRequest): RefreshTokensResponse {
		const { refreshToken } = data

		if (!refreshToken) {
			throw new RpcException({
				code: RpcStatus.INVALID_ARGUMENT,
				message: 'Refresh token is required'
			})
		}

		const res = this.tokenService.verify(String(refreshToken))

		if (!res.isValid) {
			throw new RpcException({
				code: RpcStatus.UNAUTHENTICATED,
				message: 'Invalid refresh token'
			})
		}

		return this.tokenService.generate(res.userId)
	}
}
