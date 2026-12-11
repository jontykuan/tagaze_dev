import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { docsRoutes } from './docs';
import { OFFICIAL_TUTORIAL_POSTS } from '../../data/forumTutorials';

describe('Slice 01: Forum Tutorial Seeds & API Docs Specification', () => {
  it('should define exactly 3 canonical tutorial posts with correct titles', () => {
    expect(OFFICIAL_TUTORIAL_POSTS.length).toBe(3);
    const titles = OFFICIAL_TUTORIAL_POSTS.map(p => p.title);
    expect(titles).toContain('[教學] 安迦羅冒險者公約與開荒指南');
    expect(titles).toContain('[教學] 裝備與技能說明');
    expect(titles).toContain('[教學] 組隊委託進行需知');

    // Validate rules within the tutorial
    const partyPost = OFFICIAL_TUTORIAL_POSTS.find(p => p.title.includes('組隊委託進行需知'));
    expect(partyPost?.content).toContain('出發快照');
    expect(partyPost?.content).toContain('無鎖');
  });

  it('should expose GET /api/docs with structured REST and MCP endpoints', async () => {
    const server = Fastify();
    await server.register(docsRoutes);
    const res = await server.inject({
      method: 'GET',
      url: '/api/docs'
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.name).toContain('TAGAZE');
    expect(Array.isArray(body.restEndpoints)).toBe(true);
    expect(Array.isArray(body.mcpTools)).toBe(true);
    expect(body.restEndpoints.length).toBeGreaterThan(5);
  });
});
