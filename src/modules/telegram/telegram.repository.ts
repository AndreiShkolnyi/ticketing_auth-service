import { Injectable } from '@nestjs/common'
import { Account } from '@prisma/generated/client'

import { PrismaService } from '@/infrastructure/prisma/prisma.service'

@Injectable()
export class TelegramRepository {
	constructor(private readonly prismaService: PrismaService) {}

	public async findByTelegramId(telegramId: string): Promise<Account | null> {
		return await this.prismaService.account.findUnique({
			where: {
				telegramId
			}
		})
	}
}
