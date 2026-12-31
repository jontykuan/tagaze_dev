export type TokenCategory = 'environment' | 'entity' | 'settlement';

export type SettlementTokenType =
  | 'vigilance'   // 警醒 (搜索：揭露白板、卸除先攻、行軍探路)
  | 'endurance'   // 忍耐 (戰鬥：抵擋/承受先攻傷害)
  | 'might'       // 強勢 (戰鬥：擊敗敵對標記)
  | 'mercy'       // 慈愛 (支援：Buff、驅散、HP/MP恢復)
  | 'diligence'   // 勤勞 (移動作業：針對環境標記執行 execute 破障開路)
  | 'harvest'     // 豐收 (任務作業：深度開採資源與魔物殘骸戰利品)
  | 'greed'       // 貪婪 (被動衍生：隨已獲物資總量1:1累積，事故誘因)
  | 'temperance'; // 節制 (轉化作業：打包偽裝降險，特定委託驗收指標)

export type EnvironmentTokenType =
  | 'whiteboard'          // 未揭露白板 (資源或敵人)
  | 'env_positive'        // 正面環境效果
  | 'env_negative'        // 負面環境效果 (如暴風雪、毒霧)
  | 'debuff_transient'    // 瞬態消耗型負面狀態 (單輪觸發即消耗移除)
  | 'debuff_persistent';  // 持續滯留型負面狀態 (持續滯留直到被驅散)

export type DebuffAilment = 'poison' | 'stun' | 'burn' | 'weak';
export type PersistentAilment = 'lethal_toxic' | 'petrify' | 'fear' | 'curse';

export type EntityTokenType =
  | 'enemy_initiative' // 帶先攻的敵人
  | 'enemy_normal'     // 一般敵人 (無先攻)
  | 'enemy_defeated'   // 已擊敗敵人
  | 'revealed_resource'; // 已揭露資源

export interface BaseToken {
  id: string;
  category: TokenCategory;
  name: string;
  value?: number;
  metadata?: Record<string, unknown>;
}

export interface EnvironmentToken extends BaseToken {
  category: 'environment';
  subType: EnvironmentTokenType;
  ailment?: DebuffAilment | PersistentAilment;
  potency?: number;
  intensity?: number;
}

export interface TerrainProfile {
  id: string;
  name: string;
  negativeHazardRate: number; // 0.0 ~ 1.0 probability
  preferredAilment?: DebuffAilment | PersistentAilment;
  hazardDescription: string;
}

export interface EntityToken extends BaseToken {
  category: 'entity';
  subType: EntityTokenType;
  hp?: number;
  damage?: number;
  maxHp?: number;
  attackPower?: number;
  def?: number;
  mdef?: number;
  resourceType?: string;
  isRare?: boolean;
  monsterCanonicalId?: string;
  speciesId?: string;
  resourceItemId?: string;
}

export interface SettlementToken extends BaseToken {
  category: 'settlement';
  subType: SettlementTokenType;
  count: number;
}

export type PoolToken = EnvironmentToken | EntityToken | SettlementToken;

export interface TokenCounts {
  environment: number;
  entity: number;
  settlement: Record<SettlementTokenType, number>;
  enemiesRemaining: number;
  negativeEnvRemaining: number;
  transientDebuffs: number;
  persistentDebuffs: number;
}
