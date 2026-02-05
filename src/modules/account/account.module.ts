import { Module } from '@nestjs/common'

import { OtpService } from '../otp/otp.service'

import { AccountController } from './account.controller'
import { AccountRepository } from './account.repository'
import { AccountService } from './account.service'
import { PrismaModule } from '@/infrastructure/prisma/prisma.module'
import { UserRepository } from '@/shared/repositories'

@Module({
	imports: [PrismaModule],
	controllers: [AccountController],
	providers: [AccountService, AccountRepository, UserRepository, OtpService]
})
export class AccountModule {}
