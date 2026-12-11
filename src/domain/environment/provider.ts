import { EnvironmentConfig, IEnvironmentProvider } from './types';
import { LocalDevDataRepository, LocalDevAssetProvider } from './localAdapter';
import { ServerDatabaseDataRepository, ServerDatabaseAssetProvider } from './serverAdapter';

export function createEnvironmentProvider(config: EnvironmentConfig): IEnvironmentProvider {
  if (config.mode === 'prod') {
    const apiEndpoint = config.apiEndpoint || 'https://api.tagaze.game';
    const assetBaseUrl = config.assetBaseUrl || 'https://cdn.tagaze.game';
    return {
      config,
      dataRepo: new ServerDatabaseDataRepository(apiEndpoint),
      assetProvider: new ServerDatabaseAssetProvider(assetBaseUrl)
    };
  }

  return {
    config,
    dataRepo: new LocalDevDataRepository(),
    assetProvider: new LocalDevAssetProvider()
  };
}
