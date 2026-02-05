import type { DatabaseConfig } from './database.interface'
import type { GrpcConfig } from './grpc.interface'
import { PassportConfig } from './passport.interface'
import { RedisConfig } from './redis.interface'
import { RmqConfig } from './rmq.interface'
import { TelegramConfig } from './telegram.interface'

export interface AllConfigs {
	grpc: GrpcConfig
	database: DatabaseConfig
	redis: RedisConfig
	rmq: RmqConfig
	passport: PassportConfig
	telegram: TelegramConfig
}
