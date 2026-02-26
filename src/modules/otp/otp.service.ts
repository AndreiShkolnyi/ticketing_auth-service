import { RpcStatus } from '@choncinema/common'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { PinoLogger } from 'nestjs-pino'
import { createHash } from 'node:crypto'

import { TypeEnum } from '../auth/type.enum'

import { RedisService } from '@/infrastructure/redis/redis.service'

@Injectable()
export class OtpService {
	constructor(
		private readonly redisService: RedisService,
		private readonly logger: PinoLogger
	) {}

	private generateCode(length = 6): { code: string; hash: string } {
		const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
		let code = ''
		for (let i = 0; i < length; i++) {
			const index = Math.floor(Math.random() * chars.length)
			code += chars[index]
		}
		const hash = createHash('sha256').update(String(code)).digest('hex')
		return { code, hash }
	}

	async verify(identifier: string, type: TypeEnum, code: string) {
		this.logger.info(`Verifying OTP for identifier=${identifier}`)

		const hash = await this.redisService.get(`otp:${type}:${identifier}`)
		if (!hash) {
			this.logger.warn(`OTP not found for identifier=${identifier}`)

			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'OTP not found'
			})
		}
		const incomingHash = createHash('sha256')
			.update(String(code))
			.digest('hex')

		if (incomingHash !== hash) {
			this.logger.warn(`Invalid OTP for identifier=${identifier}`)

			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Invalid OTP'
			})
		}

		this.logger.info(`OTP verified for identifier=${identifier}`)

		await this.redisService.del(`otp:${type}:${identifier}`)
	}

	async send(identifier: string, type: TypeEnum) {
		const { code, hash } = this.generateCode()

		this.logger.debug(
			`Sending OTP for identifier=${identifier}, code=${code}`
		)

		await this.redisService.set(
			`otp:${type}:${identifier}`,
			hash,
			'EX',
			300
		)

		this.logger.info(`OTP sent for identifier=${identifier}`)

		return { code, hash }
	}
}
