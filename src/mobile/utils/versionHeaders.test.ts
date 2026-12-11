import { describe, it, expect } from 'vitest';
import { getClientVersionHeaders, handleVersionResponse } from './versionHeaders';
import { APP_VERSION, DATA_SCHEMA_VERSION } from '../../domain/config/versionConfig';

describe('Client Version Headers & Response Interceptor', () => {
  it('returns current client app version and data schema version headers', () => {
    const headers = getClientVersionHeaders();
    expect(headers).toEqual({
      'X-Client-Version': APP_VERSION,
      'X-Data-Version': DATA_SCHEMA_VERSION
    });
    expect(headers['X-Client-Version']).toBe('0.8.0');
    expect(headers['X-Data-Version']).toBe('20261029.01');
  });

  it('intercepts 426 response and triggers HARD_UPGRADE_PROMPT', () => {
    const result = handleVersionResponse(426, {}, { requiredVersion: '0.9.0' });
    expect(result).toEqual({
      action: 'HARD_UPGRADE_PROMPT',
      requiredVersion: '0.9.0'
    });
  });

  it('intercepts response with X-Data-Update-Notice and triggers SOFT_DATA_SYNC', () => {
    const result = handleVersionResponse(200, { 'x-data-update-notice': 'DATA_OUTDATED' });
    expect(result).toEqual({
      action: 'SOFT_DATA_SYNC'
    });
  });

  it('returns NONE for standard 200 response without update notices', () => {
    const result = handleVersionResponse(200, {});
    expect(result).toEqual({
      action: 'NONE'
    });
  });
});
