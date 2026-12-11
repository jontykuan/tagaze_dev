export interface CurrencyWallet {
  silver: number;
  reputation: number;
  gold: number;
}

export interface DailyMailTracker {
  date: string;
  totalSilverSentToday: number;
}

export interface SilverMail {
  id: string;
  senderId: string;
  receiverId: string;
  silverAmount: number;
  sentAt: string;
}

export interface AuctionListing {
  id: string;
  sellerId: string;
  title: string;
  buyoutPrice: number;
  currentBid: number;
  highestBidderId?: string;
  status: 'active' | 'sold' | 'expired';
  createdAt: string;
}

export interface MailSendResult {
  senderWallet: CurrencyWallet;
  tracker: DailyMailTracker;
  mail: SilverMail;
}

export interface AuctionTradeResult {
  buyerWallet: CurrencyWallet;
  sellerWallet: CurrencyWallet;
  listing: AuctionListing;
}
