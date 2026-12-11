const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/u;

export function validateZeroEmoji(text: string): boolean {
  if (!text) return true;
  return !EMOJI_REGEX.test(text);
}

export function assertZeroEmoji(text: string, fieldName = 'text'): void {
  if (!validateZeroEmoji(text)) {
    throw new Error(`FORBIDDEN_EMOJI: Field "${fieldName}" contains forbidden Unicode emoji.`);
  }
}
