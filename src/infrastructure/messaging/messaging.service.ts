/* eslint-disable @typescript-eslint/await-thenable */
import type {
	EmailChangedEvent,
	OtpRequestedEvent,
	PhoneChangedEvent
} from '@choncinema/contracts'
import { Inject, Injectable } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'

@Injectable()
export class MessagingService {
	public constructor(
		@Inject('NOTIFICATIONS_CLIENT')
		private readonly notificationsClient: ClientProxy
	) {}

	public async otpRequested(data: OtpRequestedEvent) {
		return await this.notificationsClient.emit('auth.otp.requested', data)
	}

	public async phoneChanged(data: PhoneChangedEvent) {
		return await this.notificationsClient.emit(
			'account.phone.changed',
			data
		)
	}

	public async emailChanged(data: EmailChangedEvent) {
		return await this.notificationsClient.emit(
			'account.email.changed',
			data
		)
	}
}
