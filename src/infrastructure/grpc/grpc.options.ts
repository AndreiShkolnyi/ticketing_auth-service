import { PROTO_PATHS } from '@choncinema/contracts'
import { GrpcOptions } from '@nestjs/microservices'

export const grpcPackages = ['auth.v1', 'account.v1', 'telegram.v1']

export const grpcProtoPaths = [
	PROTO_PATHS.AUTH,
	PROTO_PATHS.ACCOUNT,
	PROTO_PATHS.TELEGRAM
]

export const grpcLoader: NonNullable<GrpcOptions['options']['loader']> = {
	keepCase: false,
	longs: String,
	enums: String,
	defaults: true,
	oneofs: true
}
