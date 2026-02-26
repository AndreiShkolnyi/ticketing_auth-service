import { registerAs } from '@nestjs/config'

import type { RedisConfig } from '../interfaces/redis.interface'
import { RedisValidator } from '../validators'

import { validateEnv } from '@/shared/utils'

export const redisEnv = registerAs<RedisConfig>('redis', () => {
	validateEnv(process.env, RedisValidator)

	return {
		host: process.env.REDIS_HOST,
		port: parseInt(process.env.REDIS_PORT, 10),
		username: process.env.REDIS_USERNAME,
		password: process.env.REDIS_PASSWORD,
		db: parseInt(process.env.REDIS_DB)
	}
})
