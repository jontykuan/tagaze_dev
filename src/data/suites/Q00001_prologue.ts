import { QuestSuite } from './types';

export const Q00001_PROLOGUE_SUITE: QuestSuite = {
  id: 'Q00001',
  title: '序章：微光中的甦醒',
  category: 'MAIN',
  summary: '在聖都下城醫務所醒來，失去記憶的冒險者逐步熟悉城鎮並組隊出發。',
  scenes: [
    {
      id: 'infirmary_wake',
      title: '微光醫務所',
      lines: [
        { speaker: '希魯魯', text: '「哎呀呀，你終於醒過來了呀？」' },
        { speaker: '巴尼', text: '「多多羅在酒館急召！」', choices: [{ label: '前往酒館', jumpToScene: 'tavern_meet' }] }
      ]
    },
    { id: 'tavern_meet', title: '公會大廳', lines: [{ speaker: '多多羅', text: '「歡迎來到公會。」' }] }
  ],
  commissions: ['C00001'],
  companionAvatars: [{ id: 'N00102', baseNpcId: 'N00101', name: '希魯魯', skillset: ['S00001', 'S00002'] }]
};
