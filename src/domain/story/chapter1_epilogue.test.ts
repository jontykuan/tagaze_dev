import { describe, it, expect, beforeEach } from 'vitest';
import { SEEDED_QUEST_ACTS, SEEDED_MAILS } from '../../server/db/gameData';
import { evaluateEventLock } from '../event/eventLock';
import { getVisibleForumBoards, SEEDED_FORUM_POSTS } from '../forum/forum';
import { StorySlice } from '../../mobile/store/slices/storySlice';
import { createUninitializedCharacter } from '../character/character';

describe('Chapter 1 Epilogue: Graveyard of the Fallen & Stir Awakening Choice', () => {
  let storySlice: StorySlice;
  let character: any;
  let loggedEvents: string[] = [];
  let dispatchedMails: string[] = [];

  beforeEach(() => {
    loggedEvents = [];
    dispatchedMails = [];
    storySlice = new StorySlice(
      () => {},
      (msg) => loggedEvents.push(msg)
    );
    character = createUninitializedCharacter('char_test_epi');
  });

  it('should include all Epilogue acts in SEEDED_QUEST_ACTS', () => {
    const actEpi01 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_01');
    expect(actEpi01).toBeDefined();
    expect(actEpi01?.title).toContain('戰死者之墓');

    const actEpi02 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_02');
    expect(actEpi02).toBeDefined();
    expect(actEpi02?.title).toContain('微光墓園的呼喚與暈厥');

    const actCall = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_03a');
    expect(actCall).toBeDefined();
    expect(actCall?.title).toContain('斯提爾的召喚');

    const actReport = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_03b');
    expect(actReport).toBeDefined();
    expect(actReport?.title).toContain('通報公會長');
  });

  it('should verify mail_stir_awakening in SEEDED_MAILS with exact lore text', () => {
    const stirMail = SEEDED_MAILS.find(m => m.id === 'ML00004' || (m as any).slug === 'mail_stir_awakening');
    expect(stirMail).toBeDefined();
    expect(stirMail?.title).toBe('甦醒吧');
    expect(stirMail?.content).toContain('為了斯提爾的榮光。');
  });

  it('should evaluate NOT_IN_PARTY event lock for Sister Mumu in act_ch1_epilogue_01', () => {
    const actEpi01 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_01');
    const mumuLock = actEpi01?.nodes[0].eventLock;
    expect(mumuLock).toBeDefined();

    // In party -> Locked
    const resultInParty = evaluateEventLock(mumuLock, { isInParty: true });
    expect(resultInParty.isLocked).toBe(true);

    // Not in party -> Unlocked
    const resultNotInParty = evaluateEventLock(mumuLock, { isInParty: false });
    expect(resultNotInParty.isLocked).toBe(false);
  });

  it('should evaluate HAVE_ITEM_QTY: item_dawnstar_tears for act_ch1_epilogue_01 node 2', () => {
    const actEpi01 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10030_01');
    const tearsLock = actEpi01?.nodes[1].eventLock;
    expect(tearsLock).toBeDefined();

    // No tears -> Locked
    const lockedRes = evaluateEventLock(tearsLock, { inventory: [] } as any);
    expect(lockedRes.isLocked).toBe(true);

    // Has tears -> Unlocked
    const unlockedRes = evaluateEventLock(tearsLock, {
      inventory: [{ itemId: 'MT21004', quantity: 1 }]
    } as any);
    expect(unlockedRes.isLocked).toBe(false);
  });

  it('should handle Choice 1: stir_answer_call and unlock Stir forum board', () => {
    // Before choice: Stir board hidden
    const initialBoards = getVisibleForumBoards(false);
    expect(initialBoards.some(b => b.id === 'stir')).toBe(false);

    storySlice.handleStoryChoice(
      'stir_answer_call',
      character,
      (mailId) => dispatchedMails.push(mailId)
    );

    // Character gains stirSecretKey
    expect(character.stirSecretKey).toBe(true);
    expect(character.flags?.stir_awakened_key).toBe(true);

    // Dispatches awakening mail
    expect(dispatchedMails).toContain('mail_stir_awakening');

    // Transitions to act_ch1_stir_call
    expect(storySlice.currentStoryActId).toBe('act_10030_03a');

    // After choice: Stir board visible
    const unlockedBoards = getVisibleForumBoards(character.stirSecretKey);
    expect(unlockedBoards.some(b => b.id === 'stir')).toBe(true);

    // Pinned post exists in Stir board
    const stirPost = SEEDED_FORUM_POSTS.find(p => p.board === 'stir');
    expect(stirPost).toBeDefined();
    expect(stirPost?.title).toContain('告祖國同胞書');
  });

  it('should handle Choice 2: stir_report_totoro and transition to act_ch1_stir_report', () => {
    storySlice.handleStoryChoice(
      'stir_report_totoro',
      character,
      (mailId) => dispatchedMails.push(mailId)
    );

    // Character does not gain stirSecretKey
    expect(character.stirSecretKey).toBeFalsy();

    // Dispatches awakening mail
    expect(dispatchedMails).toContain('mail_stir_awakening');

    // Transitions to act_ch1_stir_report
    expect(storySlice.currentStoryActId).toBe('act_10030_03b');
  });

  it('should trigger Epilogue 01 when both Oasis and Forest lines are completed', () => {
    // Complete Oasis line
    storySlice.completedActs = ['act_10010_06'];

    // Complete Forest line
    storySlice.completeAct('act_10020_07', character.id);

    // Should transition to act_ch1_epilogue_01
    expect(storySlice.currentStoryActId).toBe('act_10030_01');
  });
});
