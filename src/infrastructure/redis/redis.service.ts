import {
	Injectable,
	Logger,
	OnModuleDestroy,
	OnModuleInit
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Redis, RedisOptions } from 'ioredis'

@Injectable()
export class RedisService
	extends Redis
	implements OnModuleInit, OnModuleDestroy
{
	private readonly logger = new Logger(RedisService.name)

	constructor(private readonly configService: ConfigService) {
		const options: RedisOptions = {
			username: configService.get<string>('REDIS_USERNAME'),
			host: configService.get<string>('REDIS_HOST'),
			port: configService.get<number>('REDIS_PORT'),
			password: configService.get<string>('REDIS_PASSWORD'),
			maxRetriesPerRequest: 5,
			enableOfflineQueue: true
		}

		super(options)
	}

	onModuleInit() {
		const start = Date.now()

		this.logger.log('Connection to redis...')

		this.on('connect', () => {
			this.logger.log('Connected to redis')
		})
		this.on('ready', () => {
			const ms = Date.now() - start
			this.logger.log(`Connected to redis in ${ms}ms`)
		})

		this.on('error', (err: Error) => {
			this.logger.error('Failed to connect to redis', {
				error: err.message ?? err
			})
		})

		this.on('close', () => {
			this.logger.warn('Redis connection closed')
		})

		this.on('reconnecting', () => {
			this.logger.log('Reconnecting to redis...')
		})
	}

	async onModuleDestroy() {
		this.logger.log('Disconnecting from redis...')

		try {
			await this.quit()
			this.logger.log('Disconnected from redis')
		} catch (err) {
			this.logger.error('Error disconnecting from redis', {
				error: (err as Error).message ?? err
			})
		}
	}
}
