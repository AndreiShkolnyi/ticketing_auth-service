import { registerAs } from '@nestjs/config'

import { RmqConfig } from '../interfaces/rmq.interface'
import { RmqValidator } from '../validators'

import { validateEnv } from '@/shared/utils'

export const rmqEnv = registerAs<RmqConfig>('rmq', () => {
	validateEnv(process.env, RmqValidator)

	return {
		url: process.env.RMQ_URL
	}
})
