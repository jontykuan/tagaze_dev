import { describe, it, expect } from 'vitest';
import {
  createForumPost,
  replyToPost,
  searchForumPosts,
  reportPost
} from './forum';
import { createWallet } from '../economy/economy';

describe('Forum System Domain (Phase 2)', () => {
  it('should create a forum post with custom reply reputation cost and tags', () => {
    const post = createForumPost(
      'char_author',
      '未知的冒險者',
      '開拓隊長',
      '【攻略】寒霜山嶺五大崗位分析',
      '詳細內文分析...',
      'guides',
      ['攻略', '寒霜山嶺'],
      5 // Custom reply reputation cost: 5 points
    );

    expect(post.title).toBe('【攻略】寒霜山嶺五大崗位分析');
    expect(post.replyReputationCost).toBe(5);
    expect(post.reportCount).toBe(0);
    expect(post.isWarningFlagged).toBe(false);
  });

  it('should deduct customized reputation points from replier wallet when replying to a thread', () => {
    const post = createForumPost(
      'char_author',
      '未知的冒險者',
      '隊長',
      '測試主題',
      '內文',
      'task_discussions',
      [],
      3 // Requires 3 reputation points to reply
    );

    let replierWallet = createWallet(1000, 10, 0); // 10 Reputation points

    const result = replyToPost(post, 'char_replier', '藍月', '好心得感謝分享！', replierWallet);

    expect(result.updatedReplierWallet.reputation).toBe(7); // 10 - 3 = 7
    expect(result.updatedPost.replyCount).toBe(1);
    expect(result.reply.content).toBe('好心得感謝分享！');
  });

  it('should fail reply if replier has insufficient reputation points for custom cost', () => {
    const post = createForumPost(
      'char_author',
      '未知的冒險者',
      '隊長',
      '高階討論帖',
      '內文',
      'guides',
      [],
      10 // Requires 10 reputation points to reply
    );

    let replierWallet = createWallet(1000, 2, 0); // Only 2 Reputation points

    expect(() =>
      replyToPost(post, 'char_replier', '新冒險者', '想請教問題...', replierWallet)
    ).toThrowError(/聲望點數不足/);
  });

  it('should parse search syntax (global: and tag:) for forum board search', () => {
    const posts = [
      createForumPost('1', 'A', '標題', '寒霜山嶺攻略', '內文', 'guides', ['攻略']),
      createForumPost('2', 'B', '標題', '拍賣高純度赤雪草', '內文', 'trade_posts', ['交易']),
      createForumPost('3', 'C', '標題', '安迦羅情報發布', '內文', 'guild_announcements', ['公告'])
    ];

    // Board-internal search (only searches current board "guides")
    const internalResults = searchForumPosts(posts, 'guides', '赤雪草');
    expect(internalResults).toHaveLength(0); // Not in 'guides' board

    // Global search using "global:赤雪草" syntax
    const globalResults = searchForumPosts(posts, 'guides', 'global:赤雪草');
    expect(globalResults).toHaveLength(1);
    expect(globalResults[0].title).toContain('拍賣高純度赤雪草');

    // Tag search using "tag:公告" syntax
    const tagResults = searchForumPosts(posts, 'guides', 'tag:公告');
    expect(tagResults).toHaveLength(1);
    expect(tagResults[0].title).toContain('安迦羅情報發布');
  });

  it('should flag post with warning notice upon receiving 3+ reports', () => {
    let post = createForumPost('1', 'A', '標題', '爭議文章', '內文', 'task_discussions', []);

    post = reportPost(post, 'reporter_1');
    expect(post.isWarningFlagged).toBe(false);

    post = reportPost(post, 'reporter_2');
    expect(post.isWarningFlagged).toBe(false);

    post = reportPost(post, 'reporter_3'); // 3rd report triggers warning notice
    expect(post.isWarningFlagged).toBe(true);
    expect(post.warningNoticeText).toBe('內容受檢舉，由公會職員審閱中。');
  });
});
