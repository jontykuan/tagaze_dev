export const APP_VERSION = '0.8.0';
export const DATA_SCHEMA_VERSION = '20261029.01';

export type VersionStatus = 'COMPATIBLE' | 'SOFT_UPDATE' | 'HARD_UPDATE';

export interface VersionCompatibilityResult {
  status: VersionStatus;
  appVersion?: string;
  dataVersion?: string;
  requiredVersion?: string;
  notice?: string;
}

export function evaluateVersionCompatibility(
  clientAppVersion?: string,
  clientDataVersion?: string
): VersionCompatibilityResult {
  if (!clientAppVersion) {
    return { status: 'COMPATIBLE', appVersion: APP_VERSION, dataVersion: DATA_SCHEMA_VERSION };
  }
  const [cMaj, cMin] = clientAppVersion.split('.').map(Number);
  const [sMaj, sMin] = APP_VERSION.split('.').map(Number);
  if (cMaj !== sMaj || cMin !== sMin) {
    return { status: 'HARD_UPDATE', requiredVersion: APP_VERSION };
  }
  if (clientDataVersion && clientDataVersion !== DATA_SCHEMA_VERSION) {
    return { status: 'SOFT_UPDATE', notice: 'DATA_OUTDATED', dataVersion: DATA_SCHEMA_VERSION };
  }
  return { status: 'COMPATIBLE', appVersion: APP_VERSION, dataVersion: DATA_SCHEMA_VERSION };
}
