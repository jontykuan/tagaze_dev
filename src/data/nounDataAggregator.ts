import { createNounRegistry, type NounRegistry } from '../domain/text/nounRegistry';
import { SEEDED_FACILITIES, SEEDED_NPCS } from './facilitiesAndNpcs';
import { SEEDED_REGIONS } from './regionsAndTowns';
import { SEEDED_ITEMS } from './items';
import { SEEDED_SKILLS } from './skills';
import { SEEDED_CREATURES } from './creatures';
import { SEEDED_COMMISSIONS } from './commissions';
import { PRIMARY_NAVIGATION_TABS, MENU_NAVIGATION_SUB_TABS } from './navigation';

const CANONICAL_ROLES: Record<string, { 'zh-TW': string; en: string }> = {
  vanguard: { 'zh-TW': '前鋒', en: 'Vanguard' },
  guerrilla: { 'zh-TW': '游擊', en: 'Guerrilla' },
  support: { 'zh-TW': '支援', en: 'Support' },
  scout: { 'zh-TW': '偵查', en: 'Scout' },
  work: { 'zh-TW': '作業', en: 'Work' },
};

const CANONICAL_GLOBAL_MODES: Record<string, { 'zh-TW': string; en: string }> = {
  adventure: { 'zh-TW': '冒險', en: 'Adventure' },
  forum: { 'zh-TW': '論壇', en: 'Forum' },
};

const CANONICAL_SYSTEMS: Record<string, { 'zh-TW': string; en: string }> = {
  party_board: { 'zh-TW': '隊伍看板', en: 'Party Board' },
  forum: { 'zh-TW': '論壇', en: 'Forum' },
};

export function createDefaultNounRegistry(): NounRegistry {
  const reg = createNounRegistry();
  SEEDED_NPCS.forEach(n => {
    reg.registerNoun('npc', n.id, { 'zh-TW': n.name, en: n.name });
    if (n.legacyId) reg.registerNoun('npc', n.legacyId, { 'zh-TW': n.name, en: n.name });
  });
  SEEDED_FACILITIES.forEach(f => {
    reg.registerNoun('facility', f.id, { 'zh-TW': f.name, en: f.name });
    f.npcs?.forEach(n => {
      reg.registerNoun('npc', n.id, { 'zh-TW': n.name, en: n.name });
      if ((n as any).legacyId) reg.registerNoun('npc', (n as any).legacyId, { 'zh-TW': n.name, en: n.name });
    });
  });
  SEEDED_REGIONS.forEach(r => {
    reg.registerNoun('town', r.id, { 'zh-TW': r.name, en: r.name });
    reg.registerNoun('region', r.id, { 'zh-TW': r.name, en: r.name });
    r.districts?.forEach(d => reg.registerNoun('district', d.id, { 'zh-TW': d.name, en: d.name }));
  });
  SEEDED_ITEMS.forEach(i => {
    reg.registerNoun('item', i.id, { 'zh-TW': i.name, en: i.name });
    if (i.canonicalId) reg.registerNoun('item', i.canonicalId, { 'zh-TW': i.name, en: i.name });
  });
  reg.registerNoun('npc', 'hiruru', { 'zh-TW': '希魯魯', en: 'Hiruru' });
  reg.registerNoun('item', 'crystal', { 'zh-TW': '時間水晶', en: 'Time Crystal' });
  reg.registerNoun('item', 'time_crystal', { 'zh-TW': '時間水晶', en: 'Time Crystal' });
  reg.registerNoun('item', 'IT00001', { 'zh-TW': '時間水晶', en: 'Time Crystal' });

  SEEDED_SKILLS.forEach(s => reg.registerNoun('skill', s.id, { 'zh-TW': s.name, en: s.name }));
  SEEDED_CREATURES.forEach(c => {
    reg.registerNoun('monster', c.canonicalId, { 'zh-TW': c.name, en: c.name });
    if (c.tokenId) reg.registerNoun('monster', c.tokenId, { 'zh-TW': c.name, en: c.name });
  });
  Object.entries(CANONICAL_ROLES).forEach(([id, names]) => reg.registerNoun('role', id, names));

  PRIMARY_NAVIGATION_TABS.forEach(t => {
    reg.registerNoun('tab', t.key, { 'zh-TW': t.label, en: t.label });
  });
  MENU_NAVIGATION_SUB_TABS.forEach(st => {
    reg.registerNoun('subtab', st.key, { 'zh-TW': st.label, en: st.label });
  });
  SEEDED_COMMISSIONS.forEach(c => {
    reg.registerNoun('commission', c.id, { 'zh-TW': c.title, en: c.title });
  });
  Object.entries(CANONICAL_GLOBAL_MODES).forEach(([id, names]) => reg.registerNoun('global_mode', id, names));
  Object.entries(CANONICAL_SYSTEMS).forEach(([id, names]) => reg.registerNoun('system', id, names));

  return reg;
}

export const defaultNounRegistry: NounRegistry = createDefaultNounRegistry();
