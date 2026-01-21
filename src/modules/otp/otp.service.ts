import { Injectable } from '@nestjs/common'

import { RedisService } from '@/infrastructure/redis/redis.service'

@Injectable()
export class OtpService {
	constructor(private readonly redisService: RedisService) {}

	private generateCode() {
		const code = Math.floor(10000 + Math.random() * 90000)
	}
}
