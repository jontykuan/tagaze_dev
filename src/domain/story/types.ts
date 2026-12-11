export type ScriptActionType =
  | 'desert_expedition'
  | 'train_skills'
  | 'forest_expedition'
  | 'name_input'
  | 'cognitive_test'
  | 'world_choice'
  | 'learn_skill'
  | 'party_setup'
  | 'trigger_qte'
  | 'level_up_guide'
  | 'forum_guide'
  | 'shop_auction_guide'
  | 'shiruru_mail';

export interface ScriptChoiceOption {
  label: string;
  value: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  leftAvatar?: string;
  rightAvatar?: string;
  emotionLeft?: string;
  emotionRight?: string;
  isSpoken: boolean;
  requiredNpc?: string; // Facility/NPC name required to be clicked in Action tab
  action?: ScriptActionType;
  choices?: ScriptChoiceOption[];
}

export interface ActScript {
  actId: string;
  title: string;
  nodes: DialogueNode[];
}

export interface StoryEngineState {
  actScript: ActScript;
  currentIndex: number;
  currentNode: DialogueNode;
  isCompleted: boolean;
}

export interface StoryAdapter {
  fetchActScript(actId: string): Promise<ActScript>;
}
