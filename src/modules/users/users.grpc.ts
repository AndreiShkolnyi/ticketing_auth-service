import type {
	CreateUserRequest,
	UsersServiceClient
} from '@choncinema/contracts/gen/ts/users'
import { Inject, Injectable, OnModuleInit } from '@nestjs/common'
import type { ClientGrpc } from '@nestjs/microservices'

@Injectable()
export class UserClientGrpc implements OnModuleInit {
	private usersService: UsersServiceClient

	constructor(@Inject('USERS_MODULE') private readonly client: ClientGrpc) {}

	onModuleInit() {
		this.usersService =
			this.client.getService<UsersServiceClient>('UsersService')
	}

	public create(data: CreateUserRequest) {
		return this.usersService.createUser(data)
	}
}
