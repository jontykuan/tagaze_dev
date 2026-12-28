/**
 * System and Narrative Mails Master Seed Data
 */
export interface MasterMail {
  id: string;
  canonicalId?: string;
  slug?: string;
  title: string;
  subject: string;
  sender: string;
  recipient: string;
  content: string;
  category: 'SYSTEM' | 'NORMAL';
  attachedItemId?: string;
  rewardSilver: number;
  rewardItemIds: string[];
}

export const SEEDED_MAILS: MasterMail[] = [
  {
    id: 'ML00001',
    canonicalId: 'ML00001',
    slug: 'mail_welcome_01',
    title: '[公會] 新人冒險者啟程資助',
    subject: '[公會] 新人冒險者啟程資助',
    sender: '公會事務局',
    recipient: '冒險者',
    content: '歡迎來到聖都安迦羅。隨信附上新人資助金 500 銀幣與 1 個新人資助補給箱。',
    category: 'SYSTEM',
    attachedItemId: 'CS90001',
    rewardSilver: 500,
    rewardItemIds: ['CS90001']
  },
  {
    id: 'ML00002',
    canonicalId: 'ML00002',
    slug: 'mail_sanai_invitation',
    title: '巴巴利邀請函',
    subject: '巴巴利邀請函',
    sender: '沙奈‧巴巴利',
    recipient: '冒險者',
    content: '聽聞你在下水道身手俐落，巴巴利家有一樁私事相商，請至上城區 [貴族宅邸] 一敘。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  },
  {
    id: 'ML00003',
    canonicalId: 'ML00003',
    slug: 'mail_guild_congrats',
    title: '[公會] 祝賀回歸',
    subject: '[公會] 祝賀回歸',
    sender: '冒險者公會',
    recipient: '冒險者',
    content: '祝武運昌隆。',
    category: 'NORMAL',
    rewardSilver: 500,
    rewardItemIds: []
  },
  {
    id: 'ML00004',
    canonicalId: 'ML00004',
    slug: 'mail_stir_awakening',
    title: '甦醒吧',
    subject: '甦醒吧',
    sender: '未知寄件者',
    recipient: '失憶的冒險者',
    content: '你的失憶並非意外，而是安迦羅王國的陰謀。若想找回真相，響應召喚——為了斯提爾的榮光。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  },
  {
    id: 'ML00005',
    canonicalId: 'ML00005',
    slug: 'mail_qiluya_sos',
    title: '祈魯雅求救信',
    subject: '祈魯雅求救信',
    sender: '祈魯雅信使庫爾特（偽託長老名義）',
    recipient: '多多羅',
    content: '多多羅會長：奔流河谷水位驟降、林中魔物躁動，年輕一輩再也無法袖手旁觀。恕我借長老之名發信求援，請聖都公會派人支援祈魯雅外圍。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  },
  {
    id: 'ML00006',
    canonicalId: 'ML00006',
    slug: 'mail_kementa_note',
    title: '克門答的紙條',
    subject: '克門答的紙條',
    sender: '克門答',
    recipient: '佛卡',
    content: '佛卡：敲到第七十層還用冷水淬火，難怪鐵胚會裂開。改用溫油慢淬，別再敲出一堆廢鐵吵人了。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  },
  {
    id: 'ML00007',
    canonicalId: 'ML00007',
    slug: 'mail_herbalist_note',
    title: '藥草師便箋',
    subject: '藥草師便箋',
    sender: '藥草師',
    recipient: '凱德拉',
    content: '凱德拉：我已平安抵達沙漠遺跡入口。城鎮地底與古祭壇的魔能流速很不對勁，你自己多留心。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  },
  {
    id: 'ML00008',
    canonicalId: 'ML00008',
    slug: 'mail_ankala_guild_letter',
    title: '公會信函',
    subject: '公會信函',
    sender: '多多羅',
    recipient: '哈奇商隊',
    content: '哈奇：持此信者為公會委派之調查小隊，請協助調撥綠洲水源與駝獸物資。',
    category: 'SYSTEM',
    rewardSilver: 0,
    rewardItemIds: []
  }
];

export function findMasterMail(idOrSlug: string): MasterMail | undefined {
  return SEEDED_MAILS.find(m => m.id === idOrSlug || m.canonicalId === idOrSlug || m.slug === idOrSlug);
}
