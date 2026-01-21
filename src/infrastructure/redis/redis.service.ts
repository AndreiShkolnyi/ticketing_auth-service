/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
	Injectable,
	Logger,
	OnModuleDestroy,
	OnModuleInit
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Redis, RedisOptions } from 'ioredis'

type RedisEvent = 'connect' | 'ready' | 'error' | 'close' | 'reconnecting'

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
	private readonly logger = new Logger(RedisService.name)
	private readonly client: Redis

	private onClientEvent(
		event: RedisEvent,
		listener: (...args: any[]) => void
	) {
		this.client.on(event, listener)
	}

	constructor(private readonly configService: ConfigService) {
		const options: RedisOptions = {
			username: configService.get<string>('REDIS_USERNAME'),
			host: configService.get<string>('REDIS_HOST'),
			port: configService.get<number>('REDIS_PORT'),
			password: configService.get<string>('REDIS_PASSWORD'),
			maxRetriesPerRequest: 5,
			enableOfflineQueue: true
		}

		this.client = new Redis(options)
	}

	onModuleInit() {
		const start = Date.now()

		this.logger.log('Connection to redis...')

		this.onClientEvent('connect', () => {
			this.logger.log('Connected to redis')
		})

		this.onClientEvent('ready', () => {
			const ms = Date.now() - start
			this.logger.log(`Connected to redis in ${ms}ms`)
		})

		this.onClientEvent('error', (err: Error) => {
			this.logger.error('Failed to connect to redis', {
				error: err.message ?? err
			})
		})

		this.onClientEvent('close', () => {
			this.logger.warn('Redis connection closed')
		})

		this.onClientEvent('reconnecting', () => {
			this.logger.log('Reconnecting to redis...')
		})
	}

	async onModuleDestroy() {
		this.logger.log('Disconnecting from redis...')

		try {
			await this.client.quit()
			this.logger.log('Disconnected from redis')
		} catch (err) {
			this.logger.error('Error disconnecting from redis', {
				error: err.message ?? err
			})
		}
	}
}
