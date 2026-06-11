import { P2POffer, UserProfile, ActiveTrade, TradeMessage } from '../types';

export const INITIAL_USERS: Record<string, UserProfile> = {
  'user-me': {
    id: 'user-me',
    username: 'HammedO',
    email: 'hammed.olaoye2015@gmail.com',
    kycStatus: 'UNVERIFIED',
    kycDetails: undefined,
    tradeCount: 24,
    completionRate: 100,
    reputationPoints: 18,
    walletBalances: {
      USDT: 1250.00,
      USDC: 500.00,
      BTC: 0.045,
      ETH: 0.85
    },
    preferredFiat: 'USD'
  },
  'user-alice': {
    id: 'user-alice',
    username: 'Alice_OTC',
    email: 'alice@otctrade.com',
    kycStatus: 'VERIFIED',
    kycDetails: {
      fullName: 'Alice Vance',
      documentType: 'Passport',
      documentNumber: 'US8472949',
      submittedAt: '2026-01-10T11:00:00Z',
      selfieVerified: true
    },
    tradeCount: 342,
    completionRate: 99.1,
    reputationPoints: 215,
    walletBalances: {
      USDT: 25000.00,
      USDC: 12000.00,
      BTC: 1.25,
      ETH: 14.5
    },
    preferredFiat: 'USD'
  },
  'user-bob': {
    id: 'user-bob',
    username: 'Bob_Escrow_Trustee',
    email: 'bob@cryptotrust.io',
    kycStatus: 'VERIFIED',
    kycDetails: {
      fullName: 'Robert Miller',
      documentType: 'Drivers License',
      documentNumber: 'DL-9948291',
      submittedAt: '2026-02-14T14:20:00Z',
      selfieVerified: true
    },
    tradeCount: 1205,
    completionRate: 98.4,
    reputationPoints: 940,
    walletBalances: {
      USDT: 50000.00,
      USDC: 85000.00,
      BTC: 4.8,
      ETH: 35.0
    },
    preferredFiat: 'EUR'
  },
  'user-charlie': {
    id: 'user-charlie',
    username: 'CharlieExchange',
    email: 'charlie@expressp2p.net',
    kycStatus: 'VERIFIED',
    kycDetails: {
      fullName: 'Charlie Green',
      documentType: 'National ID',
      documentNumber: 'NID-3342551',
      submittedAt: '2026-03-01T09:15:00Z',
      selfieVerified: true
    },
    tradeCount: 88,
    completionRate: 94.6,
    reputationPoints: 62,
    walletBalances: {
      USDT: 8500.00,
      USDC: 3000.00,
      BTC: 0.12,
      ETH: 1.4
    },
    preferredFiat: 'GBP'
  }
};

export const INITIAL_OFFERS: P2POffer[] = [
  {
    id: 'offer-1',
    creatorId: 'user-alice',
    creatorName: 'Alice_OTC',
    creatorRating: 99.1,
    creatorTradeCount: 342,
    type: 'SELL', // Alice is selling USDT (You buy from Alice)
    cryptoType: 'USDT',
    fiatType: 'USD',
    paymentMethod: 'Wise',
    pricePerUnit: 1.01, // 1 USDT = 1.01 USD
    minAmount: 50,
    maxAmount: 2000,
    availableCrypto: 9500,
    acceptedFiats: ['USD', 'EUR', 'GBP']
  },
  {
    id: 'offer-2',
    creatorId: 'user-bob',
    creatorName: 'Bob_Escrow_Trustee',
    creatorRating: 98.4,
    creatorTradeCount: 1205,
    type: 'SELL', // Bob is selling BTC (You buy BTC from Bob)
    cryptoType: 'BTC',
    fiatType: 'EUR',
    paymentMethod: 'Bank Transfer',
    pricePerUnit: 64250, // 1 BTC = 64250 EUR
    minAmount: 200,
    maxAmount: 15000,
    availableCrypto: 0.45,
    acceptedFiats: ['EUR', 'GBP', 'USD', 'INR']
  },
  {
    id: 'offer-3',
    creatorId: 'user-charlie',
    creatorName: 'CharlieExchange',
    creatorRating: 94.6,
    creatorTradeCount: 88,
    type: 'BUY', // Charlie wants to BUY USDT from you (You sell USDT to Charlie)
    cryptoType: 'USDT',
    fiatType: 'GBP',
    paymentMethod: 'Revolut',
    pricePerUnit: 0.79, // Charlie pays 0.79 GBP per USDT
    minAmount: 100,
    maxAmount: 5000,
    availableCrypto: 5000,
    acceptedFiats: ['GBP', 'EUR']
  },
  {
    id: 'offer-4',
    creatorId: 'user-alice',
    creatorName: 'Alice_OTC',
    creatorRating: 99.1,
    creatorTradeCount: 342,
    type: 'BUY', // Alice wants to BUY ETH from you (You sell ETH to Alice)
    cryptoType: 'ETH',
    fiatType: 'USD',
    paymentMethod: 'PayPal',
    pricePerUnit: 3450, // Alice pays 3450 USD per ETH
    minAmount: 150,
    maxAmount: 3000,
    availableCrypto: 2.5,
    acceptedFiats: ['USD', 'EUR', 'GBP', 'INR']
  },
  {
    id: 'offer-5',
    creatorId: 'user-bob',
    creatorName: 'Bob_Escrow_Trustee',
    creatorRating: 98.4,
    creatorTradeCount: 1205,
    type: 'SELL', // Bob is selling USDC (You buy USDC from Bob)
    cryptoType: 'USDC',
    fiatType: 'USD',
    paymentMethod: 'Cash App',
    pricePerUnit: 1.00,
    minAmount: 10,
    maxAmount: 1500,
    availableCrypto: 4800,
    acceptedFiats: ['USD']
  },
  {
    id: 'offer-6',
    creatorId: 'user-charlie',
    creatorName: 'CharlieExchange',
    creatorRating: 94.6,
    creatorTradeCount: 88,
    type: 'SELL', // Charlie is selling USDT
    cryptoType: 'USDT',
    fiatType: 'NGN',
    paymentMethod: 'Bank Transfer',
    pricePerUnit: 1520, // 1 USDT = 1520 NGN
    minAmount: 20000,
    maxAmount: 1500000,
    availableCrypto: 3200,
    acceptedFiats: ['NGN', 'USD', 'GBP']
  }
];

export const INITIAL_TRADES: ActiveTrade[] = [
  {
    id: 'trade-demo-1',
    offerId: 'offer-1',
    buyerId: 'user-me',
    buyerName: 'HammedO',
    sellerId: 'user-alice',
    sellerName: 'Alice_OTC',
    cryptoType: 'USDT',
    fiatType: 'USD',
    cryptoAmount: 500,
    fiatAmount: 505.00,
    fiatPrice: 1.01,
    paymentMethod: 'Wise',
    paymentDetails: 'Wise Tag: @alice-otc-trades | Email: alice@otctrade.com | Fast processing!',
    status: 'ESCROW_FUNDED', // Escrow funded, awaiting buyer (me) paying USD
    createdAt: '2026-05-23T22:45:00Z',
    escrowWalletAddress: '0x3ec8...9f42 (ERC-20 Multi-Sig Escrow Contract)',
    txHashFunding: '0x7b8f0427a1c4bc99014bdce99cf8e17bca310ab78fbe4312ce059abcf21d99bd'
  },
  {
    id: 'trade-demo-2',
    offerId: 'offer-3',
    buyerId: 'user-charlie',
    buyerName: 'CharlieExchange',
    sellerId: 'user-me',
    sellerName: 'HammedO',
    cryptoType: 'USDT',
    fiatType: 'GBP',
    cryptoAmount: 800,
    fiatAmount: 632.00,
    fiatPrice: 0.79,
    paymentMethod: 'Revolut',
    paymentDetails: 'Revolut username: @hammedo_p2p | Mobile: +44 7700 900077',
    status: 'FIAT_PAID', // Charlie (buyer) marked paid, awaiting seller (me) to release escrow
    createdAt: '2026-05-23T22:15:00Z',
    escrowWalletAddress: '0x3ec8...9f42 (ERC-20 Multi-Sig Escrow Contract)',
    txHashFunding: '0x1c3b5a1b3c990ee4fa007cbdde03c9ac310abaefbcd1209abc190afef21dfed8',
    paymentProofUrl: 'receipt_revolut_632_gbp.png'
  }
];

export const INITIAL_MESSAGES: Record<string, TradeMessage[]> = {
  'trade-demo-1': [
    {
      id: 'msg-1',
      tradeId: 'trade-demo-1',
      senderId: 'system',
      senderName: 'Escrow Bot',
      text: '🤖 Trade initiated successfully. Buyer: HammedO. Seller: Alice_OTC. Cryptographic escrow initialized.',
      timestamp: '2026-05-23T22:45:05Z',
      isSystem: true
    },
    {
      id: 'msg-2',
      tradeId: 'trade-demo-1',
      senderId: 'user-alice',
      senderName: 'Alice_OTC',
      text: 'Hello Hammed! I am locking the 500 USDT in escrow right now. Give me a second.',
      timestamp: '2026-05-23T22:46:12Z'
    },
    {
      id: 'msg-3',
      tradeId: 'trade-demo-1',
      senderId: 'system',
      senderName: 'Escrow Bot',
      text: '🔒 Escrow Locked! Alice_OTC has successfully funded 500 USDT into the smart contract escrow address 0x3ec8...9f42. TxHash: 0x7b8f...99bd. HammedO, please complete your payment of 505.00 USD via Wise and mark "I have paid".',
      timestamp: '2026-05-23T22:47:00Z',
      isSystem: true
    },
    {
      id: 'msg-4',
      tradeId: 'trade-demo-1',
      senderId: 'user-alice',
      senderName: 'Alice_OTC',
      text: 'All set! Please proceed with the payment on Wise using the username @alice-otc-trades. Write "P2P ref 5920" in reference. Let me know once done.',
      timestamp: '2026-05-23T22:47:35Z'
    }
  ],
  'trade-demo-2': [
    {
      id: 'msg-201',
      tradeId: 'trade-demo-2',
      senderId: 'system',
      senderName: 'Escrow Bot',
      text: '🤖 Trade initiated successfully. Buyer: CharlieExchange. Seller: HammedO.',
      timestamp: '2026-05-23T22:15:10Z',
      isSystem: true
    },
    {
      id: 'msg-202',
      tradeId: 'trade-demo-2',
      senderId: 'system',
      senderName: 'Escrow Bot',
      text: '🔒 Escrow Locked! Seller HammedO funded 800 USDT into the secure escrow smart contract. TxHash: 0x1c3b...fed8. CharlieExchange, you may now send 632.00 GBP on Revolut.',
      timestamp: '2026-05-23T22:16:30Z',
      isSystem: true
    },
    {
      id: 'msg-203',
      tradeId: 'trade-demo-2',
      senderId: 'user-charlie',
      senderName: 'CharlieExchange',
      text: 'Hey Hammed, just sent the £632 via Revolut. Checking the payment proof is uploaded too.',
      timestamp: '2026-05-23T22:19:40Z'
    },
    {
      id: 'msg-204',
      tradeId: 'trade-demo-2',
      senderId: 'system',
      senderName: 'Escrow Bot',
      text: '💸 Payment Marked! Buyer CharlieExchange has marked the trade as paid and attached Revolut transaction statement. HammedO, please confirm receipt of £632 in your Revolut account first, then click "Release Escrow" to send crypto to the buyer.',
      timestamp: '2026-05-23T22:20:12Z',
      isSystem: true
    }
  ]
};
