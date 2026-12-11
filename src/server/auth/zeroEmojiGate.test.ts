import { describe, it, expect } from 'vitest';
import { validateZeroEmoji, assertZeroEmoji } from './zeroEmojiGate';

describe('Slice 06: Zero-Emoji Input Gate (Specifier)', () => {
  it('returns true for clean ANSI terminal and markdown text', () => {
    expect(validateZeroEmoji('[NOTICE] Server maintenance scheduled')).toBe(true);
    expect(validateZeroEmoji('**Warning**: Please do not touch anvil.')).toBe(true);
    expect(validateZeroEmoji('')).toBe(true);
  });

  it('returns false for Unicode emoji characters', () => {
    expect(validateZeroEmoji('Hello world with smiley \uD83D\uDE00')).toBe(false);
    expect(validateZeroEmoji('Party time \uD83C\uDF89')).toBe(false);
    expect(validateZeroEmoji('Fire weapon \uD83D\uDD25')).toBe(false);
  });

  it('assertZeroEmoji throws error when emoji is present', () => {
    expect(() => assertZeroEmoji('Bad title \uD83D\uDE00', 'title')).toThrow(
      'FORBIDDEN_EMOJI: Field "title" contains forbidden Unicode emoji.'
    );
    expect(() => assertZeroEmoji('Clean title', 'title')).not.toThrow();
  });
});
