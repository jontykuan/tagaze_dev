import type { FacilityTypeId, TownId, NpcId, QuestActId } from './constants';

export type DistrictKey = 'upper' | 'lower' | 'outskirts' | 'oasis_center' | 'oasis_market' | 'fortress_top' | 'fortress_lower' | string;

export interface NpcServiceDefinition {
  id: string;
  serviceType?: string;
  numericId?: number;
  label: string;
  actionType: 'craft' | 'catalog_armor' | 'catalog_weapon' | 'catalog_items' | 'train_skills' | 'custom';
  requiredAct?: string;
  requiredActId?: QuestActId;
}

export interface NpcDialogueOverride {
  minActId?: QuestActId;
  maxActId?: QuestActId;
  minActKey?: string;
  maxActKey?: string;
  nodeIndex?: number;
  dialogue: string;
}

export interface NpcPresenceRule {
  targetTownId: TownId;
  targetDistrictId: DistrictKey;
  targetFacilityTypeId: FacilityTypeId;
  minActId?: QuestActId;
  maxActId?: QuestActId;
  minActKey?: string;
  maxActKey?: string;
  dialogueOverride?: string;
  isVisible: boolean;
}

export interface MasterNpcSheet {
  id: NpcId;
  stringKey: string;
  name: string;
  roleTitle: string;
  race: string;
  gender: 'male' | 'female' | 'other';
  avatarKey?: string;
  relationshipNote?: string;
  defaultDialogue: string;
  dialogues?: string[];
  dialogueOverrides?: NpcDialogueOverride[];
  services?: NpcServiceDefinition[];
  presenceRules: NpcPresenceRule[];
}

export interface FacilityPrototype {
  typeId: FacilityTypeId;
  stringKey: string;
  name: string;
  defaultDescription: string;
  defaultAllowedActions: ('craft' | 'trade' | 'recruit' | 'train' | 'rest')[];
}

export interface TownFacilityInstance {
  instanceId: string;
  townId: TownId;
  districtId: DistrictKey;
  facilityTypeId: FacilityTypeId;
  customName?: string;
  customDescription?: string;
  requiredActKey?: string;
  requiredActId?: QuestActId;
}

export interface TownMasterSheet {
  id: TownId;
  stringKey: string;
  name: string;
  description: string;
  districts: {
    key: DistrictKey;
    name: string;
    description: string;
  }[];
  facilities: TownFacilityInstance[];
}
