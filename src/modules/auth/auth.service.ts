import { RpcStatus } from '@choncinema/common'
import {
	type RefreshTokensRequest,
	type RefreshTokensResponse,
	type SendOtpRequest,
	type VerifyOtpRequest,
	type VerifyOtpResponse
} from '@choncinema/contracts/gen/ts/auth'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { Account } from '@prisma/generated/client'
import { PinoLogger } from 'nestjs-pino'

import { OtpService } from '../otp/otp.service'
import { TokenService } from '../token/token.service'
import { UserClientGrpc } from '../users/users.grpc'

import { TypeEnum } from './type.enum'
import { MessagingService } from '@/infrastructure/messaging/messaging.service'
import { UserRepository } from '@/shared/repositories'

@Injectable()
export class AuthService {
	constructor(
		private readonly logger: PinoLogger,
		private readonly userRepository: UserRepository,
		private readonly otpService: OtpService,
		private readonly tokenService: TokenService,
		private readonly messagingService: MessagingService,
		private readonly usersClient: UserClientGrpc
	) {
		this.logger.setContext(AuthService.name)
	}

	async sendOtp(data: SendOtpRequest) {
		const { identifier, type } = data
		const accountType: TypeEnum =
			TypeEnum[data.type as unknown as keyof typeof TypeEnum]

		this.logger.info(
			`OTP request received: identifier=${identifier}, type=${accountType}`
		)

		let account: Account | null

		if (accountType === TypeEnum.PHONE) {
			account = await this.userRepository.findByPhone(identifier)
		} else {
			account = await this.userRepository.findByEmail(identifier)
		}

		if (!account) {
			this.logger.info(
				`Account not found, creating new account for identifier=${identifier}`
			)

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

		this.logger.info(
			`OTP sent successfully: identifier=${identifier}, type=${accountType}`
		)

		return {
			ok: true
		}
	}

	async verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
		const { identifier, code, type } = data
		const accountType =
			TypeEnum[data.type as unknown as keyof typeof TypeEnum]

		this.logger.info(
			`OTP verification request received: identifier=${identifier}, type=${accountType}`
		)

		await this.otpService.verify(String(identifier), type, String(code))

		let account: Account | null

		if (accountType === TypeEnum.PHONE) {
			account = await this.userRepository.findByPhone(identifier)
		} else {
			account = await this.userRepository.findByEmail(identifier)
		}

		if (!account) {
			this.logger.warn(`Account not found for identifier=${identifier}`)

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

		this.logger.info(
			`OTP verified successfully: identifier=${identifier}, type=${accountType}`
		)

		this.usersClient.create({ id: account.id }).subscribe()

		return this.tokenService.generate(account.id)
	}

	public refreshTokens(data: RefreshTokensRequest): RefreshTokensResponse {
		const { refreshToken } = data

		this.logger.debug(`Refresh token requested`)

		if (!refreshToken) {
			this.logger.warn(
				`Refresh token not provided, returning empty tokens`
			)

			throw new RpcException({
				code: RpcStatus.INVALID_ARGUMENT,
				message: 'Refresh token is required'
			})
		}

		const res = this.tokenService.verify(String(refreshToken))

		if (!res.isValid) {
			this.logger.warn(`Refresh token is invalid`)

			throw new RpcException({
				code: RpcStatus.UNAUTHENTICATED,
				message: 'Invalid refresh token'
			})
		}

		this.logger.info(`Refresh token verified successfully`)

		return this.tokenService.generate(res.userId)
	}
}
