export interface DefeatedHostile {
  id: string;
  name: string;
  speciesId: string;
  corpseLootTableId: string;
}

export interface CorpseResourceToken {
  id: string;
  name: string;
  harvested: boolean;
  corpseLootTableId: string;
}

export class CorpseTokenSpawner {
  public static spawnCorpse(hostile: DefeatedHostile): CorpseResourceToken {
    return {
      id: `corpse_${hostile.id}`,
      name: `${hostile.name}殘骸`,
      harvested: false,
      corpseLootTableId: hostile.corpseLootTableId
    };
  }
}
