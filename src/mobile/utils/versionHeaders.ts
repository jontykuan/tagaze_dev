import { APP_VERSION, DATA_SCHEMA_VERSION } from '../../domain/config/versionConfig';

export type VersionInterceptorAction =
  | { action: 'HARD_UPGRADE_PROMPT'; requiredVersion: string }
  | { action: 'SOFT_DATA_SYNC' }
  | { action: 'NONE' };

export function getClientVersionHeaders(): Record<string, string> {
  return { 'X-Client-Version': APP_VERSION, 'X-Data-Version': DATA_SCHEMA_VERSION };
}

export function handleVersionResponse(
  status: number,
  headers?: Record<string, string | undefined>,
  body?: { requiredVersion?: string }
): VersionInterceptorAction {
  if (status === 426) {
    return { action: 'HARD_UPGRADE_PROMPT', requiredVersion: body?.requiredVersion || APP_VERSION };
  }
  const notice = headers?.['x-data-update-notice'] || headers?.['X-Data-Update-Notice'];
  if (notice) {
    return { action: 'SOFT_DATA_SYNC' };
  }
  return { action: 'NONE' };
}
