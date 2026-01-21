import type {
	SendOtpRequest,
	SendOtpResponse
} from '@choncinema/contracts/gen/auth'
import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'

import { AuthService } from './auth.service'

@Controller()
export class AuthController {
	constructor(private readonly authService: AuthService) {}
	@GrpcMethod('AuthService', 'SendOtp')
	sendOtp(data: SendOtpRequest): SendOtpResponse {
		return {
			ok: true
		}
	}
}
