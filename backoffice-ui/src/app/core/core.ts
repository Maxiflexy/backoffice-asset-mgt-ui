import { ConfigService } from '../config.service';
import { LocalStorageService } from '../shared/services/local-storage.service';
import { APIHelper } from './helpers/api-helpers';

const core = [ConfigService, APIHelper, LocalStorageService];

export { core };
