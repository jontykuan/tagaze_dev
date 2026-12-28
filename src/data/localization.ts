export type SupportedLocale = 'zh' | 'en';

export interface LocaleDictionary {
  readonly [key: string]: string;
}

export const LOCALIZATION_DATABASE: Record<SupportedLocale, LocaleDictionary> = {
  zh: {
    // Primary navigation tabs
    'tab.story': '冒險',
    'tab.action': '行動',
    'tab.party': '隊伍',
    'tab.region': '區域',
    'tab.menu': '選單',

    // Menu subtabs
    'subtab.status': '狀態',
    'subtab.equip': '裝備',
    'subtab.item': '道具',
    'subtab.skill': '技能',
    'subtab.bound': '社交',
    'subtab.quest': '任務',
    'subtab.mail': '信件',
    'subtab.setup': '設定',

    // Marks
    'mark.might': '勇武',
    'mark.endurance': '堅韌',
    'mark.mercy': '慈愛',
    'mark.vigilance': '警醒',
    'mark.diligence': '勤勞',
    'mark.harvest': '豐收',
    'mark.greed': '貪婪',
    'mark.temperance': '節制',

    // Common UI
    'ui.expedition_title': '=== 委託探索歷程 ===',
    'ui.voting_prompt': '-- 請隊伍成員進行探索方針投票 --',
    'ui.token_pool_header': '-- 當前探索情勢與標記池 --',
    'ui.member_status_header': '-- 全員狀態 --',
    'ui.log_header': '-- 委託日誌 --',
    'ui.use_supplies': '使用物資',
    'ui.abort_expedition': '中止委託並返回',
    'ui.language_setting': '語系設置',
    'ui.language_zh': '繁體中文',
    'ui.language_en': 'English',
    'ui.resolve_vote': '結算多數決方針',

    // Regions
    'region.ankala_plains.name': '安迦羅平原',
    'region.ankala_sewers.name': '安迦羅暗渠',
    'region.mist_forest.name': '薄霧森林',
    'region.timeyara_desert.name': '提米亞拉沙漠',
    'region.sios_oasis.name': '希歐司綠洲',
    'region.howling_canyon.name': '吼叫峽谷',
    'region.ankala_city.name': '聖都安迦羅',

    // Commission types
    'commissionType.exploration': '探索',
    'commissionType.gathering': '採集',
    'commissionType.subjugation': '討伐',
    'commissionType.transport': '護運',
    'commissionType.rescue': '救援',

    // Towns
    'town.TW01001.name': '聖都安迦羅',
    'town.TW01002.name': '下城區',
    'town.TW01003.name': '希歐司綠洲',
    'town.TW01004.name': '森之城寨祈魯雅',
    'town.TW01005.name': '地下黑市',
  },
  en: {
    // Primary navigation tabs
    'tab.story': 'Story',
    'tab.action': 'Action',
    'tab.party': 'Party',
    'tab.region': 'Region',
    'tab.menu': 'Menu',

    // Menu subtabs
    'subtab.status': 'Status',
    'subtab.equip': 'Equip',
    'subtab.item': 'Item',
    'subtab.skill': 'Skill',
    'subtab.bound': 'Social',
    'subtab.quest': 'Quest',
    'subtab.mail': 'Mail',
    'subtab.setup': 'Setup',

    // Marks
    'mark.might': 'Might',
    'mark.endurance': 'Endurance',
    'mark.mercy': 'Mercy',
    'mark.vigilance': 'Vigilance',
    'mark.diligence': 'Diligence',
    'mark.harvest': 'Harvest',
    'mark.greed': 'Greed',
    'mark.temperance': 'Temperance',

    // Common UI
    'ui.expedition_title': '=== Expedition Journey ===',
    'ui.voting_prompt': '-- Party members vote on policy --',
    'ui.token_pool_header': '-- Current Situation & Mark Pool --',
    'ui.member_status_header': '-- Party Status --',
    'ui.log_header': '-- Expedition Log --',
    'ui.use_supplies': 'Use Supplies',
    'ui.abort_expedition': 'Abort & Return',
    'ui.language_setting': 'Language Setting',
    'ui.language_zh': '繁體中文',
    'ui.language_en': 'English',
    'ui.resolve_vote': 'Resolve Majority Vote',

    // Regions
    'region.ankala_plains.name': 'Ank\'alos Plains',
    'region.ankala_sewers.name': 'Ank\'alos Sewers',
    'region.mist_forest.name': 'Mist Forest',
    'region.timeyara_desert.name': 'Timeyara Desert',
    'region.sios_oasis.name': 'Sios Oasis',
    'region.howling_canyon.name': 'Howling Canyon',
    'region.ankala_city.name': 'Ank\'alos City',

    // Commission types
    'commissionType.exploration': 'Exploration',
    'commissionType.gathering': 'Gathering',
    'commissionType.subjugation': 'Subjugation',
    'commissionType.transport': 'Transport',
    'commissionType.rescue': 'Rescue',

    // Towns
    'town.TW01001.name': 'Ank\'alos City',
    'town.TW01002.name': 'Lower District',
    'town.TW01003.name': 'Sios Oasis',
    'town.TW01004.name': 'Forest Stronghold Qiluya',
    'town.TW01005.name': 'Underground Black Market',
  }
};

export function getTranslation(key: string, locale: SupportedLocale = 'zh'): string {
  const dict = LOCALIZATION_DATABASE[locale] || LOCALIZATION_DATABASE.zh;
  return dict[key] || LOCALIZATION_DATABASE.zh[key] || key;
}
