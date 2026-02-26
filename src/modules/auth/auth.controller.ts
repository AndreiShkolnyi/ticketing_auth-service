import type {
	RefreshTokensRequest,
	RefreshTokensResponse,
	SendOtpRequest,
	VerifyOtpRequest,
	VerifyOtpResponse
} from '@choncinema/contracts/gen/ts/auth'
import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'

import { AuthService } from './auth.service'

@Controller()
export class AuthController {
	constructor(private readonly authService: AuthService) {}
	@GrpcMethod('AuthService', 'VerifyOtp')
	async verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
		return await this.authService.verifyOtp(data)
	}

	@GrpcMethod('AuthService', 'SendOtp')
	async sendOtp(data: SendOtpRequest) {
		return await this.authService.sendOtp(data)
	}

	@GrpcMethod('AuthService', 'RefreshTokens')
	refreshTokens(data: RefreshTokensRequest): RefreshTokensResponse {
		return this.authService.refreshTokens(data)
	}
}
