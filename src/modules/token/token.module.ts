import { PassportModule } from '@choncinema/passport'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'

import { TokenService } from './token.service'
import { getPassportConfig } from '@/config'

@Module({
	imports: [
		PassportModule.registerAsync({
			imports: [ConfigModule],
			useFactory: getPassportConfig,
			inject: [ConfigService]
		})
	],
	controllers: [],
	providers: [TokenService],
	exports: [TokenService]
})
export class TokenModule {}
