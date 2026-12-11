import { SupportedLocale, getTranslation } from './localization';

export interface NavigationTabItem<T extends string = string> {
  readonly key: T;
  readonly label: string;
}

export const PRIMARY_NAVIGATION_TABS: readonly NavigationTabItem[] = [
  { key: 'story', label: '冒險' },
  { key: 'action', label: '行動' },
  { key: 'party', label: '隊伍' },
  { key: 'region', label: '區域' },
  { key: 'menu', label: '選單' },
];

export const MENU_NAVIGATION_SUB_TABS: readonly NavigationTabItem[] = [
  { key: 'status', label: '狀態' },
  { key: 'equip', label: '裝備' },
  { key: 'item', label: '道具' },
  { key: 'skill', label: '技能' },
  { key: 'bound', label: '社交' },
  { key: 'quest', label: '任務' },
  { key: 'mail', label: '信件' },
  { key: 'setup', label: '設定' },
];

export function getPrimaryNavigationTabs(locale: SupportedLocale = 'zh'): readonly NavigationTabItem[] {
  return [
    { key: 'story', label: getTranslation('tab.story', locale) },
    { key: 'action', label: getTranslation('tab.action', locale) },
    { key: 'party', label: getTranslation('tab.party', locale) },
    { key: 'region', label: getTranslation('tab.region', locale) },
    { key: 'menu', label: getTranslation('tab.menu', locale) },
  ];
}

export function getMenuNavigationSubTabs(locale: SupportedLocale = 'zh'): readonly NavigationTabItem[] {
  return [
    { key: 'status', label: getTranslation('subtab.status', locale) },
    { key: 'equip', label: getTranslation('subtab.equip', locale) },
    { key: 'item', label: getTranslation('subtab.item', locale) },
    { key: 'skill', label: getTranslation('subtab.skill', locale) },
    { key: 'bound', label: getTranslation('subtab.bound', locale) },
    { key: 'quest', label: getTranslation('subtab.quest', locale) },
    { key: 'mail', label: getTranslation('subtab.mail', locale) },
    { key: 'setup', label: getTranslation('subtab.setup', locale) },
  ];
}

export const CANONICAL_MARK_LABELS: Record<string, string> = {
  might: '勇武',
  endurance: '堅韌',
  mercy: '慈愛',
  vigilance: '警醒',
  aware: '警醒',
  diligence: '勤勞',
  labor: '勤勞',
  harvest: '豐收',
  foison: '豐收',
  greed: '貪婪',
  temperance: '節制'
};

export function getCanonicalMarkLabels(locale: SupportedLocale = 'zh'): Record<string, string> {
  return {
    might: getTranslation('mark.might', locale),
    endurance: getTranslation('mark.endurance', locale),
    mercy: getTranslation('mark.mercy', locale),
    vigilance: getTranslation('mark.vigilance', locale),
    aware: getTranslation('mark.vigilance', locale),
    diligence: getTranslation('mark.diligence', locale),
    labor: getTranslation('mark.diligence', locale),
    harvest: getTranslation('mark.harvest', locale),
    foison: getTranslation('mark.harvest', locale),
    greed: getTranslation('mark.greed', locale),
    temperance: getTranslation('mark.temperance', locale)
  };
}
