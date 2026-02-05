import { registerAs } from '@nestjs/config'

import type { PassportConfig } from '../interfaces/passport.interface'
import { PassportValidator } from '../validators'

import { validateEnv } from '@/shared/utils'

export const passportEnv = registerAs<PassportConfig>('passport', () => {
	validateEnv(process.env, PassportValidator)

	return {
		secret: process.env.SECRET_KEY,
		accessTtl: parseInt(process.env.ACCESS_TTL, 10),
		refreshTtl: parseInt(process.env.REFRESH_TTL, 10)
	}
})
