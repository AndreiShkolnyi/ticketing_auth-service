import { SendOtpRequest } from '@choncinema/contracts/gen/auth'
import { Injectable } from '@nestjs/common'
import { Account } from '@prisma/generated/client'

import { AuthRepository } from './auth.repository'

@Injectable()
export class AuthService {
	constructor(private readonly authRepository: AuthRepository) {}
	async sendOtp(data: SendOtpRequest) {
		const { identifier, type } = data

		let account: Account | null

		if (type === 'phone') {
			account = await this.authRepository.findByPhone(identifier)
		} else {
			account = await this.authRepository.findByEmail(identifier)
		}

		if (!account) {
			account = await this.authRepository.createAccount({
				email: type === 'phone' ? null : identifier,
				phone: type === 'email' ? null : identifier
			})
		}

		return {
			ok: true
		}
	}
}
