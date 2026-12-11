import { db } from './inMemoryDb';

export interface TransferItemPayload {
  itemId: string;
  quantity: number;
}

export interface TransactionResult {
  success: boolean;
  error?: string;
  transferredSilver?: number;
  escrowLockedSilver?: number;
}

export class TransactionManager {
  private static mutexes: Map<string, Promise<void>> = new Map();

  /**
   * Acquires an async mutex lock on a resource ID (e.g. character ID or post ID).
   */
  private static async acquireLock(resourceId: string): Promise<() => void> {
    while (this.mutexes.has(resourceId)) {
      await this.mutexes.get(resourceId);
    }

    let resolveMutex: () => void;
    const mutexPromise = new Promise<void>((resolve) => {
      resolveMutex = resolve;
    });

    this.mutexes.set(resourceId, mutexPromise);

    return () => {
      this.mutexes.delete(resourceId);
      resolveMutex!();
    };
  }

  /**
   * Atomically transfers silver and/or items between two characters.
   * Prevents double-spending by acquiring dual locks on both parties.
   */
  public static async transferSilverAndItems(
    fromCharId: string,
    toCharId: string,
    silverAmount: number,
    items: TransferItemPayload[] = []
  ): Promise<TransactionResult> {
    if (silverAmount < 0) {
      return { success: false, error: '轉移金額不可為負數' };
    }

    // Sort resource IDs to avoid deadlock
    const [firstId, secondId] = [fromCharId, toCharId].sort();
    const releaseFirst = await this.acquireLock(firstId);
    const releaseSecond = await this.acquireLock(secondId);

    try {
      const fromChar = db.characters.get(fromCharId);
      const toChar = db.characters.get(toCharId);

      if (!fromChar) return { success: false, error: `發送方角色不存在 (ID: ${fromCharId})` };
      if (!toChar) return { success: false, error: `接收方角色不存在 (ID: ${toCharId})` };

      if (fromChar.silver < silverAmount) {
        return { success: false, error: `餘額不足：當前銀幣 ${fromChar.silver}，需要 ${silverAmount}` };
      }

      // Check item ownership if any
      for (const item of items) {
        const charInv = db.inventory.get(fromCharId) || [];
        const invItem = charInv.find((i) => i.itemId === item.itemId);
        if (!invItem || invItem.quantity < item.quantity) {
          return { success: false, error: `道具不足：未持有足夠的 ${item.itemId}` };
        }
      }

      // Execute atomic balance deduction & credit
      fromChar.silver -= silverAmount;
      toChar.silver += silverAmount;

      // Transfer items
      for (const item of items) {
        const fromInv = db.inventory.get(fromCharId) || [];
        const toInv = db.inventory.get(toCharId) || [];

        const sourceItem = fromInv.find((i) => i.itemId === item.itemId)!;
        sourceItem.quantity -= item.quantity;
        if (sourceItem.quantity <= 0) {
          db.inventory.set(fromCharId, fromInv.filter((i) => i.id !== sourceItem.id));
        }

        const destItem = toInv.find((i) => i.itemId === item.itemId);
        if (destItem) {
          destItem.quantity += item.quantity;
        } else {
          toInv.push({
            id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            characterId: toCharId,
            itemId: item.itemId,
            quantity: item.quantity,
            isEquipped: false
          });
          db.inventory.set(toCharId, toInv);
        }
      }

      return { success: true, transferredSilver: silverAmount };
    } finally {
      releaseSecond();
      releaseFirst();
    }
  }

  /**
   * Locks silver in escrow when placing an auction bid.
   */
  public static async lockEscrowBid(
    characterId: string,
    postId: string,
    bidAmount: number
  ): Promise<TransactionResult> {
    if (bidAmount <= 0) {
      return { success: false, error: '出價金額必須大於 0' };
    }

    const release = await this.acquireLock(characterId);
    try {
      const char = db.characters.get(characterId);
      if (!char) return { success: false, error: '角色不存在' };

      if (char.silver < bidAmount) {
        return { success: false, error: `銀幣不足，無法圈存 (當前: ${char.silver}, 出價: ${bidAmount})` };
      }

      char.silver -= bidAmount;
      return { success: true, escrowLockedSilver: bidAmount };
    } finally {
      release();
    }
  }

  /**
   * Instantly refunds escrowed silver when outbid by another player.
   */
  public static async refundEscrowBid(
    characterId: string,
    refundAmount: number
  ): Promise<TransactionResult> {
    if (refundAmount <= 0) {
      return { success: false, error: '退款金額必須大於 0' };
    }

    const release = await this.acquireLock(characterId);
    try {
      const char = db.characters.get(characterId);
      if (!char) return { success: false, error: '角色不存在' };

      char.silver += refundAmount;
      return { success: true, transferredSilver: refundAmount };
    } finally {
      release();
    }
  }

  /**
   * Claims mail attachment atomically (prevents concurrent double-claims).
   */
  public static async claimMailRewardAtomic(
    characterId: string,
    userMailId: string
  ): Promise<TransactionResult> {
    const release = await this.acquireLock(`mail_${userMailId}`);
    try {
      const charMails = db.mails.get(characterId) || [];
      const mailRecord = charMails.find((m) => m.id === userMailId);

      if (!mailRecord) {
        return { success: false, error: '郵件不存在' };
      }

      if (mailRecord.isClaimed) {
        return { success: false, error: '該郵件獎勵已領取過 (重複領取已被攔截)' };
      }

      const char = db.characters.get(characterId);
      if (!char) return { success: false, error: '角色不存在' };

      // Mark claimed FIRST inside the atomic lock
      mailRecord.isClaimed = true;
      mailRecord.claimedAt = new Date().toISOString();

      // Credit silver reward
      if (mailRecord.rewardSilver > 0) {
        char.silver += mailRecord.rewardSilver;
      }

      return { success: true, transferredSilver: mailRecord.rewardSilver };
    } finally {
      release();
    }
  }
}
