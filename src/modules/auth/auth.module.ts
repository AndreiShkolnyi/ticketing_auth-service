import { Module } from '@nestjs/common'

import { OtpService } from '../otp/otp.service'
import { TokenService } from '../token/token.service'
import { UsersModule } from '../users/users.module'

import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { PrismaModule } from '@/infrastructure/prisma/prisma.module'
import { UserRepository } from '@/shared/repositories'

@Module({
	imports: [PrismaModule, UsersModule],
	controllers: [AuthController],
	providers: [AuthService, OtpService, UserRepository, TokenService],
	exports: [AuthService]
})
export class AuthModule {}
