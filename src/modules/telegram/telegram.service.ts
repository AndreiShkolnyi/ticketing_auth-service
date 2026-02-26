/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { RpcStatus } from '@choncinema/common'
import type {
	TelegramCompleteRequest,
	TelegramConsumeRequest,
	TelegramConsumeResponse,
	TelegramVerifyRequest
} from '@choncinema/contracts/gen/ts/telegram'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { RpcException } from '@nestjs/microservices'
import { createHash, createHmac, randomBytes } from 'crypto'

import { TokenService } from '../token/token.service'
import { UserClientGrpc } from '../users/users.grpc'

import { TelegramRepository } from './telegram.repository'
import type { AllConfigs } from '@/config'
import { RedisService } from '@/infrastructure/redis/redis.service'
import { UserRepository } from '@/shared/repositories'

@Injectable()
export class TelegramService {
	private readonly BOT_ID: string
	private readonly BOT_TOKEN: string
	private readonly BOT_NAME: string
	private readonly REDIRECT_ORIGIN: string
	private readonly RETURN_TO: string

	public constructor(
		private readonly redisService: RedisService,
		private readonly configService: ConfigService<AllConfigs>,
		private readonly telegramRepository: TelegramRepository,
		private readonly userRepository: UserRepository,
		private readonly tokenService: TokenService,
		private readonly usersClient: UserClientGrpc
	) {
		this.BOT_ID = this.configService.getOrThrow('telegram.botId', {
			infer: true
		})
		this.BOT_TOKEN = this.configService.getOrThrow('telegram.botToken', {
			infer: true
		})
		this.BOT_NAME = this.configService.getOrThrow('telegram.botName', {
			infer: true
		})
		this.REDIRECT_ORIGIN = this.configService.getOrThrow(
			'telegram.redirectOrigin',
			{ infer: true }
		)
		this.RETURN_TO = this.configService.getOrThrow('telegram.returnTo', {
			infer: true
		})
	}

	public getAuthUrl() {
		const url = new URL(`https://oauth.telegram.org/auth`)

		url.searchParams.append('bot_id', this.BOT_ID)
		url.searchParams.append('origin', this.REDIRECT_ORIGIN)
		url.searchParams.append('request_access', 'write')
		url.searchParams.append('return_to', this.RETURN_TO)

		return { url: url.href }
	}

	public async verify(data: TelegramVerifyRequest) {
		const isValid = this.checkTelegramAuth(data.query)

		if (!isValid) {
			throw new RpcException({
				code: RpcStatus.UNAUTHENTICATED,
				message: 'Invalid telegram signature'
			})
		}
		const telegramId = data.query.id

		const exists =
			await this.telegramRepository.findByTelegramId(telegramId)
		if (exists && exists.phone) {
			console.log('exists', exists)
			return this.tokenService.generate(exists.id)
		}

		this.usersClient.create({ id: exists.id }).subscribe()

		const sessionId = randomBytes(16).toString('hex')

		await this.redisService.set(
			`telegram_session:${telegramId}`,
			JSON.stringify({
				sessionId,
				username: data.query.username
			}),
			'EX',
			300
		)

		return { url: `https://t.me/${this.BOT_NAME}?start=${sessionId}` }
	}

	public async complete(data: TelegramCompleteRequest) {
		const { sessionId, phone } = data

		const raw = await this.redisService.get(`telegram_session:${sessionId}`)

		if (!raw) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Session not found'
			})
		}

		const { telegramId } = JSON.parse(raw)

		let user = await this.userRepository.findByPhone(phone)

		if (!user) {
			user = await this.userRepository.createAccount({
				phone
			})
		}

		await this.userRepository.update(user.id, {
			telegramId,
			isPhoneVerified: true
		})

		const tokens = this.tokenService.generate(user.id)

		await this.redisService.set(
			`telegram_tokens:${sessionId}`,
			JSON.stringify(tokens),
			'EX',
			120
		)

		await this.redisService.del(`telegram_session:${sessionId}`)

		return { sessionId }
	}

	public async consumeSession(
		data: TelegramConsumeRequest
	): Promise<TelegramConsumeResponse> {
		const { sessionId } = data

		const raw = await this.redisService.get(`telegram_tokens:${sessionId}`)

		if (!raw) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Session not found'
			})
		}

		const tokens: TelegramConsumeResponse = JSON.parse(raw)

		await this.redisService.del(`telegram_tokens:${sessionId}`)

		return tokens
	}

	private checkTelegramAuth(query: Record<string, string>) {
		const hash = query.hash

		if (!hash) {
			return false
		}

		const dataCheckedString = Object.keys(query)
			.filter(k => k !== 'hash')
			.sort()
			.map(k => `${k}=${query[k]}`)
			.join('\n')

		const secretKey = createHash('sha256')
			.update(`${this.BOT_ID}:${this.BOT_TOKEN}`)
			.digest()

		const hmac = createHmac('sha256', secretKey)
			.update(dataCheckedString)
			.digest('hex')

		const isValid = hmac === hash

		return isValid
	}
}
