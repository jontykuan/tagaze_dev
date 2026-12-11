import { SEEDED_QUEST_ACTS } from '../src/data/storyActs';
import { SEEDED_COMMISSIONS } from '../src/data/commissions';
import { SEEDED_NPCS, SEEDED_FACILITIES } from '../src/data/facilitiesAndNpcs';
import { SEEDED_COMBAT_PROTOTYPES } from '../src/data/combatPrototypes';
import { SEEDED_FRIENDS } from '../src/data/friends';

interface NpcMeta {
  id: string;
  name: string;
  aliases: string[];
  canonicalRole: string;
}

const NPC_REGISTRY: NpcMeta[] = [
  { id: 'NP50010', name: '希魯魯', aliases: ['希魯魯', '醫師', 'hiruru'], canonicalRole: '城郊醫師' },
  { id: 'NP50020', name: '貝加', aliases: ['貝加', '護理長', 'beja'], canonicalRole: '醫護所護理長' },
  { id: 'NP50030', name: '巴尼', aliases: ['巴尼', 'barney'], canonicalRole: '公會物資調度' },
  { id: 'NP50040', name: '多多羅', aliases: ['多多羅', '公會長', '會長', 'totoro'], canonicalRole: '冒險者公會長' },
  { id: 'NP50050', name: '佛卡', aliases: ['佛卡', 'foca'], canonicalRole: '鍛造大師' },
  { id: 'NP50060', name: '樂美', aliases: ['樂美', '總教官', 'lemei'], canonicalRole: '訓練場總教官' },
  { id: 'NP50070', name: '泰納', aliases: ['泰納', '泰納婆婆', 'teyna'], canonicalRole: '道具店主' },
  { id: 'NP50080', name: '凱德拉', aliases: ['凱德拉', '盲眼魔法師', 'kaidra'], canonicalRole: '盲眼魔法師' },
  { id: 'NP50090', name: '佐咪', aliases: ['佐咪', 'zomi'], canonicalRole: '武器商人' },
  { id: 'NP50100', name: '沙奈', aliases: ['沙奈', '沙奈‧巴巴利', '大小姐', 'sanai'], canonicalRole: '商會千金' },
  { id: 'NP50110', name: '加加萊', aliases: ['加加萊', 'gagarai'], canonicalRole: '防具商人' },
  { id: 'NP50120', name: '柯門塔', aliases: ['柯門塔', '克門答', '大姐頭', 'comenta', 'kementa'], canonicalRole: '皮皮幫首領' },
  { id: 'NP50130', name: '穆姆', aliases: ['穆姆', '穆姆修女', 'mumu'], canonicalRole: '神職導師' },
  { id: 'NP50140', name: '傑米恩', aliases: ['傑米恩', '執事', 'germien'], canonicalRole: '專屬執事' },
  { id: 'NP50150', name: '昆比', aliases: ['昆比', '扒手', 'quinby'], canonicalRole: '街頭扒手' },
  { id: 'NP50200', name: '侍祭', aliases: ['侍祭', 'attendant'], canonicalRole: '聖所侍祭' },
  { id: 'NP50210', name: '老斥侯', aliases: ['老斥侯', 'veteran_scout'], canonicalRole: '酒館老斥侯' },
  { id: 'NP50220', name: '工頭', aliases: ['工頭', 'foreman'], canonicalRole: '鍛造鋪工頭' },
  { id: 'NP50230', name: '看護', aliases: ['看護', 'caregiver'], canonicalRole: '醫護所看護' },
  { id: 'CH10010', name: '波波米勒', aliases: ['波波米勒', '波波', 'bobo'], canonicalRole: '代打前鋒 (游擊)' },
  { id: 'CH10020', name: '安達姆', aliases: ['安達姆', '狂劍', 'andam'], canonicalRole: '狂劍游擊手' },
  { id: 'CH10030', name: '帕孚拉底', aliases: ['帕孚拉底', '兔猻', 'pafuladi'], canonicalRole: '戰地救護' },
  { id: 'CH10040', name: '亞德菈', aliases: ['亞德菈', '射手', 'adela'], canonicalRole: '精準後衛射手' },
  { id: 'CH10050', name: '蓋勒烏札', aliases: ['蓋勒烏札', 'gailerwuzha'], canonicalRole: '斷後失蹤前鋒' }
];

// Helper: Find NPC mentions in text
function findMentionedNpcs(text: string): string[] {
  const found = new Set<string>();
  for (const npc of NPC_REGISTRY) {
    for (const alias of npc.aliases) {
      if (text.includes(alias)) {
        found.add(npc.name);
        break;
      }
    }
  }
  return [...found];
}

// 1. Character-Quest Correlations
interface CharQuestScore {
  characterName: string;
  characterId: string;
  questId: string;
  questTitle: string;
  questType: 'mainline_act' | 'commission';
  weight: number;
  reasons: string[];
}

const charQuestScores: CharQuestScore[] = [];

// Scan Story Acts
for (const act of SEEDED_QUEST_ACTS) {
  const actText = act.title + ' ' + (act.description || '') + ' ' + act.nodes.map(n => (n.speakerName || '') + ' ' + n.text).join(' ');
  const titleMentions = findMentionedNpcs(act.title);

  for (const npc of NPC_REGISTRY) {
    let weight = 0;
    const reasons: string[] = [];

    // Title mention = very high relevance
    if (titleMentions.includes(npc.name)) {
      weight += 6;
      reasons.push('Act標題聚焦');
    }

    // Node speaker
    const speakNodes = act.nodes.filter(n => n.speakerName?.includes(npc.name));
    if (speakNodes.length > 0) {
      weight += speakNodes.length * 3;
      reasons.push(`發言節點x${speakNodes.length}`);
    }

    // Dialogue text mentions
    const textMatches = (actText.match(new RegExp(npc.name, 'g')) || []).length;
    if (textMatches > 0) {
      weight += Math.min(textMatches * 1, 10);
      reasons.push(`劇本提及x${textMatches}`);
    }

    if (weight > 0) {
      charQuestScores.push({
        characterName: npc.name,
        characterId: npc.id,
        questId: act.id,
        questTitle: act.title,
        questType: 'mainline_act',
        weight,
        reasons
      });
    }
  }
}

// Scan Commissions
for (const comm of SEEDED_COMMISSIONS) {
  const commText = comm.title + ' ' + comm.description;
  const reqNpcs = comm.storyInjection?.requiredNpcIds || [];

  for (const npc of NPC_REGISTRY) {
    let weight = 0;
    const reasons: string[] = [];

    // Required NPC
    const isRequired = reqNpcs.some(id => id.includes(npc.id) || id.includes(npc.id.replace('NP', '').replace('0', '')) || npc.aliases.some(a => id.includes(a)));
    if (isRequired) {
      weight += 12;
      reasons.push('委託必備隨行');
    }

    // Title mention
    if (comm.title.includes(npc.name)) {
      weight += 6;
      reasons.push('委託標題聚焦');
    }

    // Description mention
    if (comm.description.includes(npc.name)) {
      weight += 3;
      reasons.push('委託內文提及');
    }

    if (weight > 0) {
      charQuestScores.push({
        characterName: npc.name,
        characterId: npc.id,
        questId: comm.id,
        questTitle: comm.title,
        questType: 'commission',
        weight,
        reasons
      });
    }
  }
}

// 2. Character-Character Correlations
interface CharCharScore {
  charA: string;
  charB: string;
  weight: number;
  coActCount: number;
  coCommCount: number;
  reasons: string[];
}

const charCharMap = new Map<string, { weight: number; coActs: Set<string>; coComms: Set<string>; reasons: Set<string> }>();

function getPairKey(a: string, b: string): string {
  return a < b ? `${a} <-> ${b}` : `${b} <-> ${a}`;
}

// Hardcoded Baseline Invariants (Master Data Kinship/Affiliation/Party)
const BASELINE_RELATIONS = [
  { a: '加加萊', b: '希魯魯', base: 15, note: '血緣兄妹' },
  { a: '加加萊', b: '佐咪', base: 15, note: '夫妻 (裝備店)' },
  { a: '沙奈', b: '傑米恩', base: 14, note: '主僕 (專屬執事)' },
  { a: '柯門塔', b: '昆比', base: 14, note: '皮皮幫 (首領與扒手)' },
  { a: '佛卡', b: '柯門塔', base: 14, note: '昔日攻略組同伴 (百鍛突破與油淬紙條)' },
  { a: '波波米勒', b: '安達姆', base: 12, note: '原冒險小隊' },
  { a: '波波米勒', b: '帕孚拉底', base: 12, note: '原冒險小隊' },
  { a: '波波米勒', b: '亞德菈', base: 12, note: '原冒險小隊' },
  { a: '波波米勒', b: '蓋勒烏札', base: 12, note: '原冒險小隊 (斷後失蹤)' },
  { a: '安達姆', b: '帕孚拉底', base: 12, note: '原冒險小隊' },
  { a: '安達姆', b: '亞德菈', base: 12, note: '原冒險小隊' },
  { a: '安達姆', b: '蓋勒烏札', base: 12, note: '原冒險小隊' },
  { a: '帕孚拉底', b: '亞德菈', base: 12, note: '原冒險小隊' },
  { a: '帕孚拉底', b: '蓋勒烏札', base: 12, note: '原冒險小隊' },
  { a: '亞德菈', b: '蓋勒烏札', base: 12, note: '原冒險小隊' },
  { a: '希魯魯', b: '貝加', base: 10, note: '醫護所同僚' },
  { a: '巴尼', b: '多多羅', base: 10, note: '公會酒館同僚' },
  { a: '樂美', b: '凱德拉', base: 8, note: '訓練場導師' }
];

for (const rel of BASELINE_RELATIONS) {
  const key = getPairKey(rel.a, rel.b);
  charCharMap.set(key, {
    weight: rel.base,
    coActs: new Set(),
    coComms: new Set(),
    reasons: new Set([rel.note])
  });
}

// Traverse Acts for Co-occurrences
for (const act of SEEDED_QUEST_ACTS) {
  const actText = act.title + ' ' + (act.description || '') + ' ' + act.nodes.map(n => (n.speakerName || '') + ' ' + n.text).join(' ');
  const participants = NPC_REGISTRY.filter(npc => actText.includes(npc.name)).map(npc => npc.name);

  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      const a = participants[i];
      const b = participants[j];
      const key = getPairKey(a, b);
      if (!charCharMap.has(key)) {
        charCharMap.set(key, { weight: 0, coActs: new Set(), coComms: new Set(), reasons: new Set() });
      }
      const entry = charCharMap.get(key)!;
      entry.coActs.add(act.id);
      entry.weight += 3;
      entry.reasons.add(`同幕演出 (${act.title.slice(0, 10)})`);
    }
  }
}

// Traverse Commissions for Co-occurrences
for (const comm of SEEDED_COMMISSIONS) {
  const commText = comm.title + ' ' + comm.description;
  const reqNpcs = comm.storyInjection?.requiredNpcIds || [];
  const participants = NPC_REGISTRY.filter(npc =>
    commText.includes(npc.name) ||
    reqNpcs.some(id => id.includes(npc.id) || npc.aliases.some(a => id.includes(a)))
  ).map(npc => npc.name);

  for (let i = 0; i < participants.length; i++) {
    for (let j = i + 1; j < participants.length; j++) {
      const a = participants[i];
      const b = participants[j];
      const key = getPairKey(a, b);
      if (!charCharMap.has(key)) {
        charCharMap.set(key, { weight: 0, coActs: new Set(), coComms: new Set(), reasons: new Set() });
      }
      const entry = charCharMap.get(key)!;
      entry.coComms.add(comm.id);
      entry.weight += 5;
      entry.reasons.add(`委託協同 (${comm.title.slice(0, 10)})`);
    }
  }
}

// Output Top Rankings
console.log('=== TOP CHARACTER-CHARACTER WEIGHTS ===');
const sortedCharPairs = [...charCharMap.entries()]
  .map(([pair, data]) => ({ pair, weight: data.weight, coActs: data.coActs.size, coComms: data.coComms.size, reasons: [...data.reasons].slice(0, 4) }))
  .sort((a, b) => b.weight - a.weight);

console.log(JSON.stringify(sortedCharPairs.slice(0, 25), null, 2));

console.log('=== TOP CHARACTER-QUEST WEIGHTS ===');
const sortedCharQuests = [...charQuestScores]
  .sort((a, b) => b.weight - a.weight);

console.log(JSON.stringify(sortedCharQuests.slice(0, 25), null, 2));
