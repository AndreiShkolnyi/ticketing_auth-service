import { PassportService, type TokenPayload } from '@choncinema/passport'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import type { AllConfigs } from '@/config'

@Injectable()
export class TokenService {
	private readonly ACCESS_TOKEN_TTL: number
	private readonly REFRESH_TOKEN_TTL: number
	public constructor(
		private readonly configService: ConfigService<AllConfigs>,
		private readonly passportService: PassportService
	) {
		this.ACCESS_TOKEN_TTL = this.configService.get('passport.accessTtl', {
			infer: true
		})
		this.REFRESH_TOKEN_TTL = this.configService.get('passport.refreshTtl', {
			infer: true
		})
	}

	public generate(userId: string) {
		const payload: TokenPayload = { sub: userId }

		const accessToken = this.passportService.generateToken(
			payload.sub as string,
			this.ACCESS_TOKEN_TTL
		)
		const refreshToken = this.passportService.generateToken(
			payload.sub as string,
			this.REFRESH_TOKEN_TTL
		)

		return {
			accessToken,
			refreshToken
		}
	}

	public verify(refreshToken: string) {
		return this.passportService.verifyToken(refreshToken)
	}
}
