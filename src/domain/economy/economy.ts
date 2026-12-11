import type {
  CurrencyWallet,
  DailyMailTracker,
  SilverMail,
  AuctionListing,
  MailSendResult,
  AuctionTradeResult
} from './types';

export const SINGLE_MAIL_SILVER_LIMIT = 10000;
export const DAILY_MAIL_SILVER_LIMIT = 50000;

export function createWallet(
  silver: number = 0,
  reputation: number = 0,
  gold: number = 0
): CurrencyWallet {
  return { silver, reputation, gold };
}

export function sendSilverMail(
  senderWallet: CurrencyWallet,
  receiverWallet: CurrencyWallet,
  tracker: DailyMailTracker,
  amount: number
): MailSendResult {
  if (amount <= 0) {
    throw new Error('Silver mail amount must be greater than zero.');
  }

  if (amount > SINGLE_MAIL_SILVER_LIMIT) {
    throw new Error(`Single mail silver amount cannot exceed ${SINGLE_MAIL_SILVER_LIMIT.toLocaleString()} silver.`);
  }

  if (tracker.totalSilverSentToday + amount > DAILY_MAIL_SILVER_LIMIT) {
    throw new Error(`Daily outgoing silver limit of ${DAILY_MAIL_SILVER_LIMIT.toLocaleString()} silver reached.`);
  }

  if (senderWallet.silver < amount) {
    throw new Error('Insufficient silver in sender wallet.');
  }

  const updatedSenderWallet: CurrencyWallet = {
    ...senderWallet,
    silver: senderWallet.silver - amount
  };

  const updatedTracker: DailyMailTracker = {
    ...tracker,
    totalSilverSentToday: tracker.totalSilverSentToday + amount
  };

  const mail: SilverMail = {
    id: `mail_${Date.now()}`,
    senderId: 'char_sender',
    receiverId: 'char_receiver',
    silverAmount: amount,
    sentAt: new Date().toISOString()
  };

  return {
    senderWallet: updatedSenderWallet,
    tracker: updatedTracker,
    mail
  };
}

export function createAuctionListing(
  sellerId: string,
  title: string,
  buyoutPrice: number
): AuctionListing {
  return {
    id: `auc_${Date.now()}`,
    sellerId,
    title,
    buyoutPrice,
    currentBid: 0,
    status: 'active',
    createdAt: new Date().toISOString()
  };
}

export function placeBid(
  listing: AuctionListing,
  bidderId: string,
  bidAmount: number
): AuctionListing {
  if (listing.status !== 'active') {
    throw new Error('Auction listing is not active.');
  }

  if (bidAmount <= listing.currentBid) {
    throw new Error('Bid amount must be higher than current bid.');
  }

  return {
    ...listing,
    currentBid: bidAmount,
    highestBidderId: bidderId
  };
}

export function executeAuctionTrade(
  listing: AuctionListing,
  buyerWallet: CurrencyWallet,
  sellerWallet: CurrencyWallet
): AuctionTradeResult {
  if (listing.status !== 'active') {
    throw new Error('Auction listing is not active.');
  }

  const price = listing.buyoutPrice;

  if (buyerWallet.silver < price) {
    throw new Error('Buyer has insufficient silver for buyout purchase.');
  }

  const updatedBuyer: CurrencyWallet = {
    ...buyerWallet,
    silver: buyerWallet.silver - price
  };

  const updatedSeller: CurrencyWallet = {
    ...sellerWallet,
    silver: sellerWallet.silver + price
  };

  const updatedListing: AuctionListing = {
    ...listing,
    status: 'sold'
  };

  return {
    buyerWallet: updatedBuyer,
    sellerWallet: updatedSeller,
    listing: updatedListing
  };
}
