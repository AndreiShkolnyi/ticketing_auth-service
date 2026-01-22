import { RpcStatus } from '@choncinema/common'
import {
	type SendOtpRequest,
	type VerifyOtpRequest,
	type VerifyOtpResponse
} from '@choncinema/contracts/gen/auth'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { Account } from '@prisma/generated/client'

import { OtpService } from '../otp/otp.service'

import { AuthRepository } from './auth.repository'
import { TypeEnum } from './type.enum'

@Injectable()
export class AuthService {
	constructor(
		private readonly authRepository: AuthRepository,
		private readonly otpService: OtpService
	) {}
	async sendOtp(data: SendOtpRequest) {
		const { identifier, type } = data
		const accountType: TypeEnum =
			TypeEnum[data.type as unknown as keyof typeof TypeEnum]

		let account: Account | null

		if (accountType === TypeEnum.PHONE) {
			account = await this.authRepository.findByPhone(identifier)
		} else {
			account = await this.authRepository.findByEmail(identifier)
		}

		if (!account) {
			account = await this.authRepository.createAccount({
				email: accountType === TypeEnum.PHONE ? null : identifier,
				phone: accountType === TypeEnum.EMAIL ? null : identifier
			})
		}

		const code = await this.otpService.send(identifier, type)

		console.debug(`Sending OTP ${code} to ${identifier}`)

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
			account = await this.authRepository.findByPhone(identifier)
		} else {
			account = await this.authRepository.findByEmail(identifier)
		}

		if (!account) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Account not found'
			})
		}

		if (accountType === TypeEnum.PHONE && !account.isPhoneVerified) {
			await this.authRepository.update(account.id, {
				isPhoneVerified: true
			})
		}

		if (accountType === TypeEnum.EMAIL && !account.isEmailVerified) {
			await this.authRepository.update(account.id, {
				isEmailVerified: true
			})
		}

		return {
			accessToken: '12313',
			refreshToken: '4235'
		}
	}
}
