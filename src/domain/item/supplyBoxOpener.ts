export interface SupplyBoxDrop {
  itemId: string;
  quantity: number;
}

export interface SupplyBoxOpenResult {
  success: boolean;
  consumedBoxId: string;
  grantedItems: SupplyBoxDrop[];
}

const STARTER_BOX_DROPS: SupplyBoxDrop[] = [
  { itemId: 'CS11001', quantity: 2 },
  { itemId: 'CS11003', quantity: 1 },
  { itemId: 'CS11004', quantity: 2 }
];

export function openStarterSupplyBox(boxItemId: string): SupplyBoxOpenResult {
  const isStarterBox = boxItemId === 'CS90001' || boxItemId === 'CS91001';
  if (!isStarterBox) return { success: false, consumedBoxId: boxItemId, grantedItems: [] };
  return { success: true, consumedBoxId: boxItemId, grantedItems: STARTER_BOX_DROPS };
}
