import { PROTO_PATHS } from '@choncinema/contracts'
import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ClientsModule, Transport } from '@nestjs/microservices'

import { UserClientGrpc } from './users.grpc'
import { AllConfigs } from '@/config'

@Module({
	imports: [
		ClientsModule.registerAsync([
			{
				name: 'USERS_MODULE',
				useFactory: (configService: ConfigService<AllConfigs>) => ({
					transport: Transport.GRPC,
					options: {
						package: 'users.v1',
						// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
						protoPath: PROTO_PATHS.USERS,
						url: configService.getOrThrow<string>(
							'grpc.clients.users',
							{ infer: true }
						)
					}
				}),
				inject: [ConfigService]
			}
		])
	],
	controllers: [],
	providers: [UserClientGrpc],
	exports: [UserClientGrpc]
})
export class UsersModule {}
