import { registerAs } from '@nestjs/config'

import { TelegramConfig } from '../interfaces/telegram.interface'
import { TelegramValidator } from '../validators'

import { validateEnv } from '@/shared/utils'

export const TelegramEnv = registerAs<TelegramConfig>('telegram', () => {
	validateEnv(process.env, TelegramValidator)

	return {
		botToken: process.env.TELEGRAM_BOT_TOKEN,
		botId: process.env.TELEGRAM_BOT_ID,
		botName: process.env.TELEGRAM_BOT_NAME,
		redirectOrigin: process.env.TELEGRAM_REDIRECT_ORIGIN,
		returnTo: process.env.TELEGRAM_RETURN_TO
	}
})
