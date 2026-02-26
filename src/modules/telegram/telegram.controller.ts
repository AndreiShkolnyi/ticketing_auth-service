import type {
	TelegramCompleteRequest,
	TelegramCompleteResponse,
	TelegramConsumeRequest,
	TelegramConsumeResponse,
	TelegramInitResponse,
	TelegramVerifyRequest,
	TelegramVerifyResponse
} from '@choncinema/contracts/gen/ts/telegram'
import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'

import { TelegramService } from './telegram.service'

@Controller()
export class TelegramController {
	constructor(private readonly telegramService: TelegramService) {}

	@GrpcMethod('TelegramService', 'TelegramInit')
	// eslint-disable-next-line @typescript-eslint/require-await
	public async getAuthUrl(): Promise<TelegramInitResponse> {
		return this.telegramService.getAuthUrl()
	}

	@GrpcMethod('TelegramService', 'TelegramVerify')
	public async verify(
		data: TelegramVerifyRequest
	): Promise<TelegramVerifyResponse> {
		const result = await this.telegramService.verify(data)
		return result
	}

	@GrpcMethod('TelegramService', 'TelegramComplete')
	public async complete(
		data: TelegramCompleteRequest
	): Promise<TelegramCompleteResponse> {
		return await this.telegramService.complete(data)
	}

	@GrpcMethod('TelegramService', 'TelegramConsume')
	public async consume(
		data: TelegramConsumeRequest
	): Promise<TelegramConsumeResponse> {
		return await this.telegramService.consumeSession(data)
	}
}
