import { describe, it, expect } from 'vitest';
import { SEEDED_FRIENDS } from './friends';

describe('Story Companions Seed Master Data', () => {
  it('should include the 4 canonical story companions with friendType COMPANION', () => {
    const companions = SEEDED_FRIENDS.filter(f => f.friendType === 'COMPANION');
    expect(companions.length).toBe(4);

    const [bobo, andam, pafuladi, adela] = companions;
    expect(bobo.id).toBe('CH000000000000000101');
    expect(bobo.name).toBe('波波米勒');
    expect(bobo.race).toBe('侏儒');
    expect(bobo.status).toBe('active');

    expect(andam.id).toBe('CH000000000000000102');
    expect(andam.name).toBe('安達姆');
    expect(andam.race).toBe('高原人');

    expect(pafuladi.id).toBe('CH000000000000000103');
    expect(pafuladi.name).toBe('帕孚拉底');
    expect(pafuladi.race).toBe('化獸人');

    expect(adela.id).toBe('CH000000000000000104');
    expect(adela.name).toBe('亞德菈');
    expect(adela.race).toBe('純血人類');
  });
});
