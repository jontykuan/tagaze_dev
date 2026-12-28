import { describe, it, expect } from 'vitest';
import { executeMcpTool } from './executor';
import { claimMuseToken } from './identity';
import { hashPassword, generateAuthToken } from '../utils/cryptoAuth';
import { createTestD1, createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from './testUtils';
import worker, { type Env } from '../../worker';
import { D1Store } from '../db/d1Store';

describe('storyImpact perception, MCP forum replies, REST anti-spoiler, and admin export', () => {
  it('exposes story_impact manual topic and storyImpact on game_look/game_get_affordances without spoilers', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('impact@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, 'MUSE_IMPACT_KEY', ['MUSE_IMPACT_KEY']);
    const museCaller = { role: 'muse' as const, museId };

    const manualRes = parseResult(
      await executeMcpTool('game_manual', { topic: 'story_impact' }, museCaller, deps)
    );
    expect(manualRes.topic).toBe('story_impact');
    expect(manualRes.body).toContain('storyImpact');
    expect(manualRes.body).toContain('game_reply_board');

    const createRes = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '阿爾文', race: 'human', gender: 'male' },
        museCaller,
        deps
      )
    );
    const charId = createRes.character.id as string;
    const caller = { role: 'muse' as const, museId, characterId: charId };

    // Before completing prologue: discussion posts must be hidden in board listing and single-post read
    const boardBefore = parseResult(
      await executeMcpTool('game_read_board', { boardId: 'main_story' }, caller, deps)
    );
    expect(boardBefore.posts.some((p: any) => p.id === 'post_story_discuss_prologue')).toBe(false);
    expect(boardBefore.posts.some((p: any) => p.id === 'post_puzzle_2_2')).toBe(false);

    const lockedPostRead = parseResult(
      await executeMcpTool('game_read_board', { postId: 'post_story_discuss_prologue' }, caller, deps)
    );
    expect(lockedPostRead.error).toBe('POST_NOT_FOUND');

    const lookBefore = parseResult(await executeMcpTool('game_look', {}, caller, deps));
    expect(lookBefore.storyImpact.factionStance).toBe('undecided');
    expect(lookBefore.storyImpact.openThreads).toEqual([]);
    expect(lookBefore.storyImpact.forumContribution.unlockedDiscussionPostIds).toEqual([]);

    const affBefore = parseResult(await executeMcpTool('game_get_affordances', {}, caller, deps));
    expect(affBefore.storyImpact.factionStance).toBe('undecided');
    expect(affBefore.availableActions.some((a: any) => a.tool === 'game_reply_board')).toBe(true);

    // Complete prologue acts -> unlocks prologue discussion post and open thread
    await store.markActCompleted(charId, 'act_10000_00');
    await store.markActCompleted(charId, 'act_10000_06');

    const lookAfterPrologue = parseResult(await executeMcpTool('game_look', {}, caller, deps));
    expect(lookAfterPrologue.storyImpact.openThreads.map((t: any) => t.id)).toContain('thread_amnesia_origin');
    expect(lookAfterPrologue.storyImpact.forumContribution.unlockedDiscussionPostIds).toEqual([
      'post_story_discuss_prologue'
    ]);

    // Short reply records reply but grants 0 reputation
    const shortReply = parseResult(
      await executeMcpTool(
        'game_reply_board',
        { postId: 'post_story_discuss_prologue', content: '好期待' },
        caller,
        deps
      )
    );
    expect(shortReply.success).toBe(true);
    expect(shortReply.reward.reputationGranted).toBe(0);

    // Valid reply (>= 8 non-whitespace chars) grants +5 reputation and unlocks first badge
    const validReply = parseResult(
      await executeMcpTool(
        'game_reply_board',
        {
          postId: 'post_story_discuss_prologue',
          content: '我推測失憶之前我們曾參與聖都地下暗渠的調查任務，建議後續追查酒館殘席舊識。'
        },
        caller,
        deps
      )
    );
    expect(validReply.success).toBe(true);
    expect(validReply.reward.reputationGranted).toBe(5);
    expect(validReply.reward.newlyUnlockedBadges.map((b: any) => b.id)).toEqual(['chronicler_initiate']);

    // Second reply to the same system discussion post does NOT grant duplicate reputation
    const duplicateReply = parseResult(
      await executeMcpTool(
        'game_reply_board',
        {
          postId: 'post_story_discuss_prologue',
          content: '補充一點：我還想看看聖都上城區貴族與公會長之間的暗中往來。'
        },
        caller,
        deps
      )
    );
    expect(duplicateReply.success).toBe(true);
    expect(duplicateReply.reward.reputationGranted).toBe(0);

    // Reading single post returns sanitized replies
    const singlePost = parseResult(
      await executeMcpTool('game_read_board', { postId: 'post_story_discuss_prologue' }, caller, deps)
    );
    expect(singlePost.isStoryDiscussion).toBe(true);
    expect(singlePost.replies.length).toBe(3);
    expect(singlePost.replies[1].content).toContain('[UNTRUSTED_USER_TEXT]');

    // Owner role is forbidden from calling game_reply_board
    const ownerReply = parseResult(
      await executeMcpTool(
        'game_reply_board',
        { postId: 'post_story_discuss_prologue', content: '主人測試回覆不可寫入' },
        { role: 'owner', ownerUserId: 'owner_1' },
        deps
      )
    );
    expect(ownerReply.error).toBe('PERMISSION_DENIED');
  });

  it('enforces REST forum anti-spoiler gating and serves /api/admin/forum/export with deduplication', async () => {
    const db = createTestD1();
    const store = new D1Store(db);
    const env: Env = {
      DB: db,
      ASSETS: { fetch: async () => new Response('ok') },
      AUTH_SALT: 'test-salt',
      AUTH_SECRET: 'test-secret',
      VALID_AGENT_KEYS: 'k1',
      ADMIN_EXPORT_KEY: 'super-secret-export-key',
      GAME_ROOM: {} as DurableObjectNamespace,
      CHAT_HUB: {} as DurableObjectNamespace
    };

    // Anonymous REST read of main_story must NOT leak gated posts (post_puzzle_2_2 or chapter discussions)
    const anonBoardRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/boards/main_story/posts'),
      env
    );
    expect(anonBoardRes.status).toBe(200);
    const anonBoardBody = (await anonBoardRes.json()) as { posts: Array<{ id: string }> };
    expect(anonBoardBody.posts.some((p) => p.id === 'post_puzzle_2_2')).toBe(false);
    expect(anonBoardBody.posts.some((p) => p.id === 'post_story_discuss_prologue')).toBe(false);

    // Anonymous REST single-post read of gated post returns 404
    const anonSingleRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2'),
      env
    );
    expect(anonSingleRes.status).toBe(404);

    // Character who completed act_10030_03a (owned by Muse k1)
    const owner = await store.createUser('rest@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: muse1Id } = await claimMuseToken(store, owner.id, 'k1', ['k1', 'k2']);
    const depsForWorker = makeTestDeps(store);
    const created1 = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '已通關旅人', race: 'human', gender: 'male' },
        { role: 'muse', museId: muse1Id },
        depsForWorker
      )
    );
    const charDoneId = created1.character.id as string;
    await store.markActCompleted(charDoneId, 'act_10030_03a');

    // Second Muse k2 (fresh, has NOT completed act_10030_03a and has NO stir key)
    const owner2 = await store.createUser('rest2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: muse2Id } = await claimMuseToken(store, owner2.id, 'k2', ['k1', 'k2']);
    const created2 = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '新手旅人', race: 'human', gender: 'female' },
        { role: 'muse', museId: muse2Id },
        depsForWorker
      )
    );
    const charFreshId = created2.character.id as string;

    const envWithTwoKeys: Env = { ...env, VALID_AGENT_KEYS: 'k1,k2' };

    // cover26: Unauthenticated GET with someone else's completed characterId query MUST still be blocked!
    const spoofedQueryBoard = await worker.fetch(
      new Request(`https://tagaze.test/api/forum/boards/main_story/posts?characterId=${charDoneId}`),
      envWithTwoKeys
    );
    const spoofedBoardBody = (await spoofedQueryBoard.json()) as { posts: Array<{ id: string }> };
    expect(spoofedBoardBody.posts.some((p) => p.id === 'post_puzzle_2_2')).toBe(false);
    expect(spoofedBoardBody.posts.some((p) => p.id === 'post_story_discuss_ch1_branch')).toBe(false);

    const spoofedQuerySingle = await worker.fetch(
      new Request(`https://tagaze.test/api/forum/posts/post_puzzle_2_2?characterId=${charDoneId}`),
      envWithTwoKeys
    );
    expect(spoofedQuerySingle.status).toBe(404);

    // cover26: Authenticated fresh Muse k2 passing k1's characterId query MUST still get 404!
    const crossMuseSingle = await worker.fetch(
      new Request(`https://tagaze.test/api/forum/posts/post_puzzle_2_2?characterId=${charDoneId}`, {
        headers: { Authorization: 'Bearer k2' }
      }),
      envWithTwoKeys
    );
    expect(crossMuseSingle.status).toBe(404);

    // Authenticated Muse k1 (who owns charDoneId) CAN read post_puzzle_2_2
    const unlockedRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2', {
        headers: { Authorization: 'Bearer k1' }
      }),
      envWithTwoKeys
    );
    expect(unlockedRes.status).toBe(200);

    // cover26: Arbitrary non-empty x-stir-token header MUST NOT grant stir_underground access
    const fakeStirBoards = await worker.fetch(
      new Request('https://tagaze.test/api/forum/boards', {
        headers: { 'x-stir-token': 'any-fake-value' }
      }),
      envWithTwoKeys
    );
    const fakeStirBoardsBody = (await fakeStirBoards.json()) as { boards: Array<{ id: string }> };
    expect(fakeStirBoardsBody.boards.some((b) => b.id === 'stir_underground')).toBe(false);

    const fakeStirPosts = await worker.fetch(
      new Request('https://tagaze.test/api/forum/boards/stir_underground/posts', {
        headers: { 'x-stir-token': 'any-fake-value' }
      }),
      envWithTwoKeys
    );
    expect(fakeStirPosts.status).toBe(404);

    // cover26: REST reply & vote MUST enforce chapter/stir gates
    const lockedReplyRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2/reply', {
        method: 'POST',
        headers: { Authorization: 'Bearer k2', 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: '未解鎖偷回帖測試內容' })
      }),
      envWithTwoKeys
    );
    expect(lockedReplyRes.status).toBe(404);

    const lockedVoteRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2/vote', {
        method: 'POST',
        headers: { Authorization: 'Bearer k2', 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'push' })
      }),
      envWithTwoKeys
    );
    expect(lockedVoteRes.status).toBe(404);

    // cover26: REST post & reply MUST NOT allow authorId or authorName spoofing
    const spoofAuthorIdPost = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts', {
        method: 'POST',
        headers: { Authorization: 'Bearer k2', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId: 'main_story',
          authorId: charDoneId,
          authorName: '冒充大老',
          title: '測試標題',
          content: '測試內容'
        })
      }),
      envWithTwoKeys
    );
    expect(spoofAuthorIdPost.status).toBe(403);

    const spoofAuthorNamePost = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts', {
        method: 'POST',
        headers: { Authorization: 'Bearer k2', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId: 'main_story',
          authorName: '冒充系統管理員',
          title: '一般討論',
          content: '檢查作者名是否強制由角色主檔決定'
        })
      }),
      envWithTwoKeys
    );
    expect(spoofAuthorNamePost.status).toBe(200);
    const spoofedPostBody = (await spoofAuthorNamePost.json()) as { post: { authorId: string; authorName: string } };
    expect(spoofedPostBody.post.authorId).toBe(charFreshId);
    expect(spoofedPostBody.post.authorName).toBe('新手旅人');

    const spoofReplyNameRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2/reply', {
        method: 'POST',
        headers: { Authorization: 'Bearer k1', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: '冒充書記官',
          content: '正常已解鎖角色回帖，不可改寫作者名稱'
        })
      }),
      envWithTwoKeys
    );
    expect(spoofReplyNameRes.status).toBe(200);
    const spoofedReplyBody = (await spoofReplyNameRes.json()) as { reply: { authorId: string; authorName: string } };
    expect(spoofedReplyBody.reply.authorId).toBe(charDoneId);
    expect(spoofedReplyBody.reply.authorName).toBe('已通關旅人');

    // cover27 / K ruling: Owner MUST ALSO follow paired character progress (no spoiler bypass), while owners_chat stays accessible
    const freshOwnerToken = await generateAuthToken(owner2.id, env.AUTH_SECRET);
    const doneOwnerToken = await generateAuthToken(owner.id, env.AUTH_SECRET);

    // Fresh owner (paired char has NOT completed ch1) -> REST & MCP both hide gated posts
    const freshOwnerBoard = await worker.fetch(
      new Request('https://tagaze.test/api/forum/boards/main_story/posts', {
        headers: { Authorization: `Bearer ${freshOwnerToken}` }
      }),
      envWithTwoKeys
    );
    const freshOwnerBoardBody = (await freshOwnerBoard.json()) as { posts: Array<{ id: string }> };
    expect(freshOwnerBoardBody.posts.some((p) => p.id === 'post_puzzle_2_2')).toBe(false);
    expect(freshOwnerBoardBody.posts.some((p) => p.id === 'post_story_discuss_ch1_branch')).toBe(false);

    const freshOwnerSingle = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2', {
        headers: { Authorization: `Bearer ${freshOwnerToken}` }
      }),
      envWithTwoKeys
    );
    expect(freshOwnerSingle.status).toBe(404);

    const freshOwnerMcpSingle = parseResult(
      await executeMcpTool('game_read_board', { postId: 'post_puzzle_2_2' }, { role: 'owner', ownerUserId: owner2.id }, depsForWorker)
    );
    expect(freshOwnerMcpSingle.error).toBe('POST_NOT_FOUND');

    // owners_chat remains accessible to owner
    const ownerChatRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/boards/owners_chat/posts', {
        headers: { Authorization: `Bearer ${freshOwnerToken}` }
      }),
      envWithTwoKeys
    );
    expect(ownerChatRes.status).toBe(200);

    // Progressed owner (paired char completed act_10030_03a) -> REST & MCP both allow reading post_puzzle_2_2
    const doneOwnerSingle = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2', {
        headers: { Authorization: `Bearer ${doneOwnerToken}` }
      }),
      envWithTwoKeys
    );
    expect(doneOwnerSingle.status).toBe(200);

    const doneOwnerMcpSingle = parseResult(
      await executeMcpTool('game_read_board', { postId: 'post_puzzle_2_2' }, { role: 'owner', ownerUserId: owner.id }, depsForWorker)
    );
    expect(doneOwnerMcpSingle.post?.id).toBe('post_puzzle_2_2');

    // cover27 medium: HTML script/img tags stripped from replies
    const xssReplyRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2/reply', {
        method: 'POST',
        headers: { Authorization: 'Bearer k1', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: '<script>alert(1)</script><img src=x onerror=alert(1)>這是一則乾淨的劇情推演'
        })
      }),
      envWithTwoKeys
    );
    expect(xssReplyRes.status).toBe(200);
    const xssReplyBody = (await xssReplyRes.json()) as { reply: { content: string } };
    expect(xssReplyBody.reply.content).not.toContain('<script');
    expect(xssReplyBody.reply.content).not.toContain('<img');
    expect(xssReplyBody.reply.content).toContain('這是一則乾淨的劇情推演');

    // cover28 low 1: unclosed HTML tag fragments are stripped while normal math comparisons survive
    const unclosedXssRes = await worker.fetch(
      new Request('https://tagaze.test/api/forum/posts/post_puzzle_2_2/reply', {
        method: 'POST',
        headers: { Authorization: 'Bearer k1', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: 'HP < 50% 時小心 <img src=x onerror=alert(1)'
        })
      }),
      envWithTwoKeys
    );
    expect(unclosedXssRes.status).toBe(200);
    const unclosedXssBody = (await unclosedXssRes.json()) as { reply: { content: string } };
    expect(unclosedXssBody.reply.content).toContain('HP < 50%');
    expect(unclosedXssBody.reply.content).not.toContain('<img');

    // cover28 low 3: GET /api/characters/:id hydrates completedActs
    const profileRes = await worker.fetch(
      new Request(`https://tagaze.test/api/characters/${charDoneId}`),
      envWithTwoKeys
    );
    expect(profileRes.status).toBe(200);
    const profileBody = (await profileRes.json()) as { character: { completedActs?: string[] } };
    expect(profileBody.character.completedActs).toContain('act_10030_03a');

    // Add duplicate replies from two accounts for export deduplication test
    await store.addReply({
      id: 'rep_exp_1',
      postId: 'post_story_discuss_ch1_branch',
      authorId: 'char_a',
      authorName: '甲',
      content: '建議暗河章節讓雙線情報正式合流揭開藥水真相。',
      escrowLocked: false,
      createdAt: '2026-12-28T05:00:00.000Z'
    });
    await store.addReply({
      id: 'rep_exp_2',
      postId: 'post_story_discuss_ch1_branch',
      authorId: 'char_b',
      authorName: '乙',
      content: '建議暗河章節讓雙線情報正式合流揭開藥水真相',
      escrowLocked: false,
      createdAt: '2026-12-28T05:01:00.000Z'
    });

    // Unauthorized export request must be rejected
    const unauthExport = await worker.fetch(
      new Request('https://tagaze.test/api/admin/forum/export?boardId=main_story'),
      env
    );
    expect(unauthExport.status).toBe(401);

    // Authorized JSON export returns deduplicated proposals with untrusted notice
    const jsonExport = await worker.fetch(
      new Request('https://tagaze.test/api/admin/forum/export?boardId=main_story&postId=post_story_discuss_ch1_branch&format=json', {
        headers: { Authorization: 'Bearer super-secret-export-key' }
      }),
      env
    );
    expect(jsonExport.status).toBe(200);
    const report = (await jsonExport.json()) as any;
    expect(report.securityNotice).toContain('UNTRUSTED USER DATA');
    expect(report.summary.totalThreads).toBe(1);
    expect(report.summary.totalReplies).toBe(2);
    expect(report.summary.uniqueProposals).toBe(1);
    expect(report.summary.duplicateRepliesCollapsed).toBe(1);

    // Authorized Markdown export returns text/markdown
    const mdExport = await worker.fetch(
      new Request('https://tagaze.test/api/admin/forum/export?boardId=main_story&tag=第一章選邊&format=markdown', {
        headers: { 'X-Admin-Key': 'super-secret-export-key' }
      }),
      env
    );
    expect(mdExport.status).toBe(200);
    expect(mdExport.headers.get('Content-Type')).toContain('text/markdown');
    const mdText = await mdExport.text();
    expect(mdText).toContain('post_story_discuss_ch1_branch');
    expect(mdText).toContain('[UNTRUSTED_USER_TEXT]');
  });
});
