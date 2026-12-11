import { describe, it, expect } from 'vitest';
import { SEEDED_SKILLS, findMasterSkill, MasterSkill } from './skills';
import { MASTER_ATTACHMENTS, CanonicalAttachmentId } from './attachments';
import { SEEDED_CREATURES } from './creatures';

const FORBIDDEN_WORDS = [
  '以太', '回路', '諧振', '力場', '生化', '經絡', '重症', '高峰期',
  '軍械箱', '行軍', '前線陣地', '戰術部署', '作戰單元', '部隊',
  '伴生礦', '礦體結構', '作業產能', '檢傷分類', '拆解機關', '深剖殘骸',
  '撒灰障目', '破障開道', '穿刺刺擊'
];

// Unicode emoji regex range
const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;

describe('Master Skills Database & Invariants Audit', () => {
  it('enforces 100% canonical SKxxxxx IDs and zero legacyId across all 127 skills', () => {
    expect(SEEDED_SKILLS.length).toBe(127);
    const skRegex = /^SK\d{5}$/;

    for (const skill of SEEDED_SKILLS) {
      expect(skRegex.test(skill.id), `Skill id "${skill.id}" must match ^SK\\d{5}$`).toBe(true);
      expect((skill as any).legacyId, `Skill "${skill.id}" must not have legacyId`).toBeUndefined();
    }
  });

  it('enforces Zero-Emoji protocol across all skill names and descriptions', () => {
    for (const skill of SEEDED_SKILLS) {
      expect(EMOJI_REGEX.test(skill.name), `Skill ${skill.id} name "${skill.name}" contains emoji`).toBe(false);
      expect(EMOJI_REGEX.test(skill.description), `Skill ${skill.id} description contains emoji`).toBe(false);
    }
  });

  it('enforces Zero-Forbidden-Words protocol (Rule 2.8 & Humanizer)', () => {
    for (const skill of SEEDED_SKILLS) {
      for (const forbidden of FORBIDDEN_WORDS) {
        expect(
          skill.name.includes(forbidden),
          `Skill ${skill.id} name "${skill.name}" contains forbidden word "${forbidden}"`
        ).toBe(false);
        expect(
          skill.description.includes(forbidden),
          `Skill ${skill.id} description contains forbidden word "${forbidden}"`
        ).toBe(false);
      }
    }
  });

  it('verifies naming constraints: single action or single classic modifier, no double verb compounds', () => {
    const earthWall = findMasterSkill('SK60105');
    expect(earthWall?.name).toBe('土牆術');

    const scaffold = findMasterSkill('SK50108');
    expect(scaffold?.name).toBe('防禦工事');

    const smoke = findMasterSkill('SK40204');
    expect(smoke?.name).toBe('噴沙');

    const holyLight = findMasterSkill('SK30202');
    expect(holyLight?.name).toBe('光明術');

    const pathClear = findMasterSkill('SK50104');
    expect(pathClear?.name).toBe('排除障礙');

    const repair = findMasterSkill('SK50103');
    expect(repair?.name).toBe('簡易修理');

    const smash = findMasterSkill('SK70301');
    expect(smash?.name).toBe('粉碎打擊');

    const poisonSpray = findMasterSkill('SK80107');
    expect(poisonSpray?.name).toBe('噴毒');
  });

  it('covers all 33 canonical attachments across skill effects', () => {
    const coveredAttachments = new Set<CanonicalAttachmentId>();

    for (const skill of SEEDED_SKILLS) {
      if (!skill.effects) continue;
      for (const effect of skill.effects) {
        if (effect.type === 'apply_attachment') {
          coveredAttachments.add(effect.attachmentId);
        } else if (effect.type === 'cleanse_attachment') {
          if (effect.attachmentIds) {
            for (const id of effect.attachmentIds) {
              coveredAttachments.add(id);
            }
          }
        }
      }
    }

    for (const masterAtt of MASTER_ATTACHMENTS) {
      expect(
        coveredAttachments.has(masterAtt.id as any) || (masterAtt.slug && coveredAttachments.has(masterAtt.slug as any)),
        `Attachment [${masterAtt.id}] ${masterAtt.name} should be covered by at least one skill`
      ).toBe(true);
    }
  });

  it('covers all 4 tactical micro-steps and zero combat or search in allowedActions', () => {
    const actionsFound = new Set<string>();
    for (const skill of SEEDED_SKILLS) {
      if (skill.allowedActions) {
        for (const act of skill.allowedActions) {
          expect((act as string) === 'combat' || (act as string) === 'search', `Skill ${skill.id} contains obsolete action ${act}`).toBe(false);
          actionsFound.add(act);
        }
      }
    }

    expect(actionsFound.has('support')).toBe(true);
    expect(actionsFound.has('scout')).toBe(true);
    expect(actionsFound.has('counter')).toBe(true);
    expect(actionsFound.has('work')).toBe(true);
  });

  it('covers token disposal across mechanism, environment, carcass, and resource', () => {
    const disposedCategories = new Set<string>();
    for (const skill of SEEDED_SKILLS) {
      if (!skill.effects) continue;
      for (const eff of skill.effects) {
        if (eff.type === 'dispose_token') {
          for (const cat of eff.targetCategories) {
            disposedCategories.add(cat);
          }
        }
      }
    }

    expect(disposedCategories.has('mechanism')).toBe(true);
    expect(disposedCategories.has('environment')).toBe(true);
    expect(disposedCategories.has('carcass')).toBe(true);
    expect(disposedCategories.has('resource')).toBe(true);
  });

  it('provides universal cleanse mode (random_negative) for early tiers', () => {
    const universalCleanseSkills = SEEDED_SKILLS.filter(s =>
      s.effects?.some(e => e.type === 'cleanse_attachment' && e.cleanseMode === 'random_negative')
    );
    expect(universalCleanseSkills.length).toBeGreaterThanOrEqual(4);
  });

  it('resolves all creature skillProfiles through findMasterSkill', () => {
    for (const creature of SEEDED_CREATURES) {
      for (const skillId of creature.skillProfiles) {
        const skill = findMasterSkill(skillId);
        expect(
          skill,
          `Creature "${creature.name}" (${creature.id}) skill "${skillId}" must resolve in findMasterSkill`
        ).toBeDefined();
      }
    }
  });

  it('direct lookup by canonical SK ID via map', () => {
    const slash = findMasterSkill('SK10102');
    expect(slash).toBeDefined();
    expect(slash?.name).toBe('斬擊');
    expect(slash?.id).toBe('SK10102');

    const skillInArray = SEEDED_SKILLS.find(s => s.id === 'SK10102');
    expect(skillInArray).toBeDefined();
    expect(skillInArray?.id).toBe('SK10102');
  });
});
