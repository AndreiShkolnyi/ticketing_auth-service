import { IsNumber, IsString, Min } from 'class-validator'

export class PassportValidator {
	@IsString()
	SECRET_KEY: string

	@IsNumber()
	@Min(1)
	ACCESS_TTL: number

	@IsNumber()
	@Min(1)
	REFRESH_TTL: number
}
