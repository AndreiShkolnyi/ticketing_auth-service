import { PassportOptions } from '@choncinema/passport'
import { ConfigService } from '@nestjs/config'

import { AllConfigs } from '../interfaces'

export function getPassportConfig(
	configService: ConfigService<AllConfigs>
): PassportOptions {
	return configService.get('passport.secret', { infer: true })
}
