import { Injectable } from '@nestjs/common'
import type { AccountCreateInput } from '@prisma/generated/models'

import { PrismaService } from '@/infrastructure/prisma/prisma.service'

@Injectable()
export class AuthRepository {
	constructor(private readonly prismaService: PrismaService) {}
	async findByPhone(phone: string) {
		return await this.prismaService.account.findUnique({
			where: {
				phone
			}
		})
	}

	async findByEmail(email: string) {
		return await this.prismaService.account.findUnique({
			where: {
				email
			}
		})
	}

	async createAccount(account: AccountCreateInput) {
		return await this.prismaService.account.create({
			data: account
		})
	}
}
