import type {
	ConfirmEmailChangeRequest,
	ConfirmEmailChangeResponse,
	ConfirmPhoneChangeRequest,
	ConfirmPhoneChangeResponse,
	GetAccountRequest,
	GetAccountResponse,
	InitEmailChangeRequest,
	InitEmailChangeResponse,
	InitPhoneChangeRequest,
	InitPhoneChangeResponse
} from '@choncinema/contracts/gen/ts/account'
import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'

import { AccountService } from './account.service'

@Controller()
export class AccountController {
	constructor(private readonly accountService: AccountService) {}

	@GrpcMethod('AccountService', 'GetAccount')
	async getAccount(data: GetAccountRequest): Promise<GetAccountResponse> {
		// @ts-expect-error bug with prisma and grpc enums
		return await this.accountService.getAccount(data)
	}

	@GrpcMethod('AccountService', 'InitEmailChange')
	initEmailChange(
		data: InitEmailChangeRequest
	): Promise<InitEmailChangeResponse> {
		return this.accountService.initEmailChange(data)
	}

	@GrpcMethod('AccountService', 'ConfirmEmailChange')
	confirmEmailChange(
		data: ConfirmEmailChangeRequest
	): Promise<ConfirmEmailChangeResponse> {
		return this.accountService.confirmEmailChange(data)
	}

	@GrpcMethod('AccountService', 'InitPhoneChange')
	initPhoneChange(
		data: InitPhoneChangeRequest
	): Promise<InitPhoneChangeResponse> {
		return this.accountService.initPhoneChange(data)
	}

	@GrpcMethod('AccountService', 'ConfirmPhoneChange')
	confirmPhoneChange(
		data: ConfirmPhoneChangeRequest
	): Promise<ConfirmPhoneChangeResponse> {
		return this.accountService.initPhoneChange(data)
	}
}
