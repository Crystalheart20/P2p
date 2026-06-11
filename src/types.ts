export type CryptoType = 'USDT' | 'USDC' | 'BTC' | 'ETH';

export type FiatType = 'USD' | 'EUR' | 'GBP' | 'NGN' | 'INR';

export type PaymentMethodType = 'Bank Transfer' | 'Revolut' | 'PayPal' | 'Cash App' | 'Wise';

export type TradeStatus =
  | 'ESCROW_FUNDING_PENDING' // Seller hasn't locked crypto yet
  | 'ESCROW_FUNDED'          // Crypto locked in escrow, waiting for Buyer's fiat payment
  | 'FIAT_PAID'              // Buyer paid fiat and uploaded proof, waiting for Seller's confirmation
  | 'RELEASED'               // Crypto released to Buyer's wallet (Successful closing)
  | 'DISPUTED'               // Disputed trade, waiting for Admin intervention
  | 'CANCELLED';             // Refunded or cancelled before funding/payment

export type TradeRole = 'BUYER' | 'SELLER';

export type KYCStatus = 'UNVERIFIED' | 'PENDING_SUBMISSION' | 'PROCESSING' | 'VERIFIED' | 'FAILED';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  kycStatus: KYCStatus;
  kycDetails?: {
    fullName: string;
    documentType: 'Passport' | 'National ID' | 'Drivers License';
    documentNumber: string;
    submittedAt: string;
    selfieVerified: boolean;
  };
  tradeCount: number;
  completionRate: number; // e.g. 98 -> 98%
  reputationPoints: number; // positive review count
  walletBalances: Record<CryptoType, number>;
  preferredFiat?: FiatType;
}

export interface P2POffer {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorRating: number; // completion %
  creatorTradeCount: number;
  type: 'BUY' | 'SELL'; // Buy offer or Sell offer (from perspective of listing creator)
  cryptoType: CryptoType;
  fiatType: FiatType;
  paymentMethod: PaymentMethodType;
  pricePerUnit: number; // how much fiat per 1 crypto
  minAmount: number; // minimum fiat
  maxAmount: number; // maximum fiat
  availableCrypto: number;
  acceptedFiats?: FiatType[];
}

export interface TradeMessage {
  id: string;
  tradeId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  attachmentUrl?: string;
}

export interface ActiveTrade {
  id: string;
  offerId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  cryptoType: CryptoType;
  fiatType: FiatType;
  cryptoAmount: number;
  fiatAmount: number;
  fiatPrice: number; // exchange price
  paymentMethod: PaymentMethodType;
  paymentDetails: string; // Seller's payment info
  status: TradeStatus;
  createdAt: string;
  escrowWalletAddress: string;
  txHashFunding?: string;
  txHashRelease?: string;
  paymentProofUrl?: string;
  disputerId?: string;
  disputeReason?: string;
  disputeCreatedAt?: string;
}
