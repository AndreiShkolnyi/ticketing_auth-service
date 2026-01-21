import { Module } from '@nestjs/common'

import { OtpService } from '../otp/otp.service'

import { AuthController } from './auth.controller'
import { AuthRepository } from './auth.repository'
import { AuthService } from './auth.service'
import { PrismaModule } from '@/infrastructure/prisma/prisma.module'

@Module({
	imports: [PrismaModule],
	controllers: [AuthController],
	providers: [AuthService, AuthRepository, OtpService],
	exports: [AuthService]
})
export class AuthModule {}
