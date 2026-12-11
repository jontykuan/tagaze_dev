import { MasterItem } from '../../data/items';

export interface ResolvedDefense {
  def: number;
  mdef: number;
}

export function resolveDefenseFromSpectrum(item: MasterItem): ResolvedDefense {
  if (item.baseValue !== undefined && item.defenseSpectrum) {
    const dRate = (item.defenseSpectrum.D || 0) / 100;
    const mdRate = (item.defenseSpectrum.MD || 0) / 100;
    return {
      def: Math.floor(item.baseValue * dRate),
      mdef: Math.floor(item.baseValue * mdRate)
    };
  }
  return {
    def: item.baseDef || 0,
    mdef: item.baseMDef || 0
  };
}
