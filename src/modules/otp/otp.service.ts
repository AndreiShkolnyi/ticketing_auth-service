import { RpcStatus } from '@choncinema/common'
import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { createHash } from 'node:crypto'

import { TypeEnum } from '../auth/type.enum'

import { RedisService } from '@/infrastructure/redis/redis.service'

@Injectable()
export class OtpService {
	constructor(private readonly redisService: RedisService) {}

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
		console.log('type', type)
		const hash = await this.redisService.get(`otp:${type}:${identifier}`)
		if (!hash) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'OTP not found'
			})
		}
		const incomingHash = createHash('sha256')
			.update(String(code))
			.digest('hex')
		if (incomingHash !== hash) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				message: 'Invalid OTP'
			})
		}

		await this.redisService.del(`otp:${type}:${identifier}`)
	}

	async send(identifier: string, type: TypeEnum) {
		const { code, hash } = this.generateCode()

		await this.redisService.set(
			`otp:${type}:${identifier}`,
			hash,
			'EX',
			300
		)

		return { code, hash }
	}
}
