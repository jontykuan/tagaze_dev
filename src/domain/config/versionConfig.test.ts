import { describe, it, expect } from 'vitest';
import {
  APP_VERSION,
  DATA_SCHEMA_VERSION,
  evaluateVersionCompatibility,
  VersionCompatibilityResult
} from './versionConfig';

describe('Version Configuration & Compatibility Evaluator (Ticket 01)', () => {
  it('defines canonical constants for version 0.8.0', () => {
    expect(APP_VERSION).toBe('0.8.0');
    expect(DATA_SCHEMA_VERSION).toBe('20261029.01');
  });

  it('Given missing client version headers, When evaluated, Then returns COMPATIBLE with default versions', () => {
    const res: VersionCompatibilityResult = evaluateVersionCompatibility();
    expect(res.status).toBe('COMPATIBLE');
    expect(res.appVersion).toBe('0.8.0');
    expect(res.dataVersion).toBe('20261029.01');
  });

  it('Given exact matching version headers, When evaluated, Then returns COMPATIBLE', () => {
    const res = evaluateVersionCompatibility('0.8.0', '20261029.01');
    expect(res.status).toBe('COMPATIBLE');
  });

  it('Given matching app version but outdated data version, When evaluated, Then returns SOFT_UPDATE', () => {
    const res = evaluateVersionCompatibility('0.8.0', '20261028.01');
    expect(res.status).toBe('SOFT_UPDATE');
    expect(res.notice).toBe('DATA_OUTDATED');
    expect(res.dataVersion).toBe('20261029.01');
  });

  it('Given major/minor mismatched client app version, When evaluated, Then returns HARD_UPDATE with required version', () => {
    const res = evaluateVersionCompatibility('0.7.0', '20261029.01');
    expect(res.status).toBe('HARD_UPDATE');
    expect(res.requiredVersion).toBe('0.8.0');
  });

  it('Given forward compatible patch version (e.g. 0.8.1), When evaluated, Then returns COMPATIBLE', () => {
    const res = evaluateVersionCompatibility('0.8.1', '20261029.01');
    expect(res.status).toBe('COMPATIBLE');
  });
});
