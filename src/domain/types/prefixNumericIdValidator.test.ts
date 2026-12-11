import { describe, it, expect } from 'vitest';
import {
  isValidPrefixNumericId,
  isValidMasterDataId,
  isValidRuntimeEntityId,
  MASTER_DATA_ID_REGEX,
  RUNTIME_ENTITY_ID_REGEX
} from './prefixNumericIdValidator';

describe('Dual-Track Identity Standard (Master Data vs Runtime Entities)', () => {
  it('validates 5-digit master data IDs conforming to CHAR(7)', () => {
    expect(isValidMasterDataId('WP02901')).toBe(true);
    expect(isValidMasterDataId('MT11001')).toBe(true);
    expect(isValidMasterDataId('TW01001')).toBe(true);
    expect(isValidMasterDataId('FC00101')).toBe(true);
    expect(isValidMasterDataId('NP05001')).toBe(true);
    expect(isValidMasterDataId('QA10001')).toBe(true);
    expect(isValidMasterDataId('CR01001')).toBe(true);
    expect(isValidMasterDataId('IN00001')).toBe(true);
    expect(isValidMasterDataId('SK10101')).toBe(true);
    expect(isValidMasterDataId('AT10001')).toBe(true);

    // Rejects invalid formats
    expect(isValidMasterDataId('TW1001')).toBe(false);
    expect(isValidMasterDataId('NP5001')).toBe(false);
    expect(isValidMasterDataId('WP1001')).toBe(false);
    expect(isValidMasterDataId('item_mat_iron')).toBe(false);
    expect(isValidMasterDataId('XX99999')).toBe(false);
    expect(isValidMasterDataId('10001')).toBe(false);
  });

  it('validates runtime entities supporting 18-digit Snowflake IDs and 5-digit development IDs', () => {
    // 18-digit Snowflake standard
    expect(isValidRuntimeEntityId('CH184920491039820194')).toBe(true);
    expect(isValidRuntimeEntityId('US184920491029481984')).toBe(true);
    expect(isValidRuntimeEntityId('IT184920491040182741')).toBe(true);
    expect(isValidRuntimeEntityId('UM184920491051928374')).toBe(true);
    expect(isValidRuntimeEntityId('PT184920491062819304')).toBe(true);

    // 5-digit development compatibility
    expect(isValidRuntimeEntityId('CH10001')).toBe(true);
    expect(isValidRuntimeEntityId('US00001')).toBe(true);

    // Master data IDs are NOT runtime entities
    expect(isValidRuntimeEntityId('WP01001')).toBe(false);
    expect(isValidRuntimeEntityId('NP05001')).toBe(false);
  });

  it('validates all canonical IDs via universal gate isValidPrefixNumericId', () => {
    expect(isValidPrefixNumericId('WP02901')).toBe(true);
    expect(isValidPrefixNumericId('CH00001')).toBe(true);
    expect(isValidPrefixNumericId('CH184920491039820194')).toBe(true);
    expect(isValidPrefixNumericId('US184920491029481984')).toBe(true);
    expect(isValidPrefixNumericId('CR01001')).toBe(true);
    expect(isValidPrefixNumericId('IN00001')).toBe(true);

    expect(isValidPrefixNumericId('TW1001')).toBe(false);
    expect(isValidPrefixNumericId('w_swd_t1_1')).toBe(false);
    expect(isValidPrefixNumericId('10001')).toBe(false);
  });
});
