import { IsString, IsUrl } from 'class-validator'

export class TelegramValidator {
	@IsString()
	TELEGRAM_BOT_TOKEN: string

	@IsString()
	TELEGRAM_BOT_ID: string

	@IsString()
	TELEGRAM_BOT_NAME: string

	@IsUrl()
	TELEGRAM_REDIRECT_ORIGIN: string

	@IsUrl()
	TELEGRAM_RETURN_TO: string
}
