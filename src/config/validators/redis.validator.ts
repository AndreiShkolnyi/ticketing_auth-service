import { IsNumber, IsString, Max, Min } from 'class-validator'

export class RedisValidator {
	@IsString()
	REDIS_USERNAME: string

	@IsString()
	REDIS_HOST: string

	@IsString()
	REDIS_PASSWORD: string

	@IsNumber()
	@Min(1)
	@Max(65535)
	REDIS_PORT: number

	@IsNumber()
	REDIS_DB: string
}
