export const MASTER_DATA_ID_REGEX = /^(TW|FC|NP|WP|AR|CS|MT|QT|SK|TL|QL|QA|CM|ML|MO|AT|CR|IN)\d{5}$/;
export const RUNTIME_ENTITY_ID_REGEX = /^(US|CH|IT|UM|PT)(\d{18}|\d{5})$/;

export function isValidMasterDataId(id: string): boolean {
  return MASTER_DATA_ID_REGEX.test(id);
}

export function isValidRuntimeEntityId(id: string): boolean {
  return RUNTIME_ENTITY_ID_REGEX.test(id);
}

export function isValidPrefixNumericId(id: string): boolean {
  return MASTER_DATA_ID_REGEX.test(id) || RUNTIME_ENTITY_ID_REGEX.test(id);
}
