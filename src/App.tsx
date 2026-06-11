import React, { useState, useEffect } from 'react';
import { 
  INITIAL_USERS, 
  INITIAL_OFFERS, 
  INITIAL_TRADES, 
  INITIAL_MESSAGES 
} from './data/mockData';
import { 
  UserProfile, 
  P2POffer, 
  ActiveTrade, 
  TradeMessage, 
  TradeStatus,
  FiatType
} from './types';
import P2POffers from './components/P2POffers';
import ActiveTradeComponent from './components/ActiveTrade';
import IdentityVerification from './components/IdentityVerification';
import EscrowVisualizer from './components/EscrowVisualizer';
import CreateOfferModal from './components/CreateOfferModal';
import {
  BASE_FIAT_RATES,
  tickRates,
  getPortfolioValuation,
  FIAT_METADATA
} from './utils/exchangeRates';
import { 
  Coins, 
  UserCheck, 
  Wallet, 
  FileCheck, 
  RefreshCw, 
  HelpCircle, 
  Info, 
  ShieldAlert, 
  Clock, 
  Plus, 
  Briefcase,
  History,
  CheckCircle,
  PiggyBank,
  Globe
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'offers' | 'trades' | 'kyc' | 'escrow-works'>('offers');
  
  // App States
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS['user-me']);
  const [offers, setOffers] = useState<P2POffer[]>(INITIAL_OFFERS);
  const [trades, setTrades] = useState<ActiveTrade[]>(INITIAL_TRADES);
  const [messages, setMessages] = useState<Record<string, TradeMessage[]>>(INITIAL_MESSAGES);
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>('trade-demo-1');
  const [isCreateOfferOpen, setIsCreateOfferOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Exchange Rates Simulation
  const [fiatRates, setFiatRates] = useState<Record<FiatType, number>>(BASE_FIAT_RATES);

  // Auto tick the exchange rates every 10 seconds to show dynamic values
  useEffect(() => {
    const timer = setInterval(() => {
      setFiatRates((prev) => {
        const next = tickRates(prev);
        return next;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Show a temporary visual feedback toast for simulations
  const triggerToast = (text: string) => {
    setToastMessage(text);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Switch to KYC tab when triggered from child calculators
  const handleNavigateToKYC = () => {
    setActiveTab('kyc');
    triggerToast('📋 Welcome to KYC Center. Please select document to begin biometric scan.');
  };

  // Handles adding newly created listing
  const handleCreateOffer = (newOffer: P2POffer) => {
    setOffers([newOffer, ...offers]);
    triggerToast(`🚀 Offer published! 1 ${newOffer.cryptoType} listed at ${newOffer.pricePerUnit} ${newOffer.fiatType}.`);
  };

  // Handle when user matches/clicks buy or sell on an existing offer, specifying payment fiat
  const handleInitiateTrade = (offer: P2POffer, fiatAmount: number, chosenFiat: FiatType, chosenRate: number) => {
    const resultingCryptoAmount = Number((fiatAmount / chosenRate).toFixed(6));
    const isUserBuyer = offer.type === 'SELL'; // If offer creator is selling, you are buying
    
    const newTradeId = `trade-${Date.now()}`;
    const buyerRoleId = isUserBuyer ? currentUser.id : offer.creatorId;
    const buyerRoleName = isUserBuyer ? currentUser.username : offer.creatorName;
    const sellerRoleId = isUserBuyer ? offer.creatorId : currentUser.id;
    const sellerRoleName = isUserBuyer ? offer.creatorName : currentUser.username;

    const newTrade: ActiveTrade = {
      id: newTradeId,
      offerId: offer.id,
      buyerId: buyerRoleId,
      buyerName: buyerRoleName,
      sellerId: sellerRoleId,
      sellerName: sellerRoleName,
      cryptoType: offer.cryptoType,
      fiatType: chosenFiat,
      cryptoAmount: resultingCryptoAmount,
      fiatAmount,
      fiatPrice: chosenRate,
      paymentMethod: offer.paymentMethod,
      paymentDetails: isUserBuyer 
        ? `Partner Wire username: @${offer.creatorName.toLowerCase()} | Fast settlement in ${chosenFiat}`
        : `My revolut tag: @${currentUser.username.toLowerCase()} | Reference ${newTradeId.substr(0,6)} | Please wire in ${chosenFiat}`,
      status: 'ESCROW_FUNDING_PENDING',
      createdAt: new Date().toISOString(),
      escrowWalletAddress: '0x3ec8dcb8340d82914bdce99cf8e17bca310ab78f42 (ERC-20 Secure Multi-Sig)'
    };

    // Initialize messages for this trade
    const defaultMessages: TradeMessage[] = [
      {
        id: `msg-sys-${Date.now()}-1`,
        tradeId: newTradeId,
        senderId: 'system',
        senderName: 'Escrow Bot',
        text: `🤖 Welcoming you to P2P trade ${newTradeId}. Buyer: ${buyerRoleName}. Seller: ${sellerRoleName}. Assets locked securely once funded. settlement currency choice: ${chosenFiat}.`,
        timestamp: new Date().toISOString(),
        isSystem: true
      }
    ];

    setTrades([newTrade, ...trades]);
    setMessages({
      ...messages,
      [newTradeId]: defaultMessages
    });
    setSelectedTradeId(newTradeId);
    setActiveTab('trades');
    triggerToast(`💼 Escrow initialized for ${resultingCryptoAmount} ${offer.cryptoType} utilizing ${chosenFiat}!`);
  };

  // Handles chat communication inside trade
  const handleSendMessage = (tradeId: string, text: string) => {
    const newMsg: TradeMessage = {
      id: `msg-${Date.now()}`,
      tradeId,
      senderId: currentUser.id,
      senderName: currentUser.username,
      text,
      timestamp: new Date().toISOString()
    };

    setMessages({
      ...messages,
      [tradeId]: [...(messages[tradeId] || []), newMsg]
    });
  };

  // Modifies status based on step actions
  const handleUpdateTradeStatus = (tradeId: string, status: TradeStatus, extra?: Partial<ActiveTrade>) => {
    const updatedTrades = trades.map((t) => {
      if (t.id === tradeId) {
        const updated = { ...t, status, ...extra };
        
        // If complete, adjust balances to simulate a live blockchain execution
        if (status === 'RELEASED') {
          const isUserBuyer = t.buyerId === currentUser.id;
          
          setCurrentUser((prevUser) => {
            const tempBalances = { ...prevUser.walletBalances };
            if (isUserBuyer) {
              tempBalances[t.cryptoType] = Number((tempBalances[t.cryptoType] + t.cryptoAmount).toFixed(6));
            } else {
              tempBalances[t.cryptoType] = Number((tempBalances[t.cryptoType] - t.cryptoAmount).toFixed(6));
            }
            return {
              ...prevUser,
              tradeCount: prevUser.tradeCount + 1,
              reputationPoints: prevUser.reputationPoints + 1,
              walletBalances: tempBalances
            };
          });
        }
        return updated;
      }
      return t;
    });

    setTrades(updatedTrades);
  };

  // Airdrop free testing resources for testing
  const performFaucetMock = () => {
    setCurrentUser((prev) => ({
      ...prev,
      walletBalances: {
        USDT: prev.walletBalances.USDT + 1000,
        USDC: prev.walletBalances.USDC + 500,
        BTC: Number((prev.walletBalances.BTC + 0.01).toFixed(4)),
        ETH: Number((prev.walletBalances.ETH + 0.5).toFixed(4))
      }
    }));
    triggerToast('🚰 Mock Faucet Applied! +1,000 USDT, +500 USDC, +0.01 BTC, and +0.5 ETH added to mock wallet.');
  };

  const handlePreferredFiatChange = (fiat: FiatType) => {
    setCurrentUser((prev) => ({ ...prev, preferredFiat: fiat }));
    triggerToast(`💰 Preferred trading currency updated to ${fiat}! Balances are now valued in ${fiat}.`);
  };

  const activeTradeCount = trades.filter(t => !['RELEASED', 'CANCELLED'].includes(t.status)).length;
  const activeTradeView = trades.find((t) => t.id === selectedTradeId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      
      {/* Top Banner / Navigation */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          
          {/* App Brand */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-emerald-500 rounded-xl text-slate-950 shadow-md flex items-center justify-center">
              <Coins className="text-white animate-spin" size={20} />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wider uppercase bg-gradient-to-r from-emerald-400 to-indigo-400 bg-clip-text text-transparent">
                P2P Crypto-Fiat Escrow
              </h1>
              <p className="text-[10px] text-slate-500 font-bold font-mono">FINTECH PROTECTED</p>
            </div>
          </div>

          {/* Quick Stats & User Profile Summary with Preferred Fiat & Estimation */}
          <div className="flex flex-wrap items-center gap-4 bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-1.5 text-xs">
            <div className="flex flex-col">
              <span className="font-bold flex items-center gap-1">
                {currentUser.username}
                {currentUser.kycStatus === 'VERIFIED' ? (
                  <span className="bg-emerald-950 p-0.5 rounded text-[8px] font-bold text-emerald-400 flex items-center gap-0.5">
                    <UserCheck size={10} />
                    KYC
                  </span>
                ) : (
                  <span className="bg-amber-950 p-0.5 rounded text-[8px] font-bold text-amber-500">
                    UNVERIFIED
                  </span>
                )}
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                {currentUser.tradeCount} trades • {currentUser.completionRate}% completion
              </span>
            </div>

            <div className="hidden md:block h-6 w-[1px] bg-slate-800" />

            {/* Preferred Fiat selector */}
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 px-2 py-1 rounded-lg">
              <Globe size={11} className="text-indigo-400" />
              <select
                id="preferred-fiat-selector"
                value={currentUser.preferredFiat || 'USD'}
                onChange={(e) => handlePreferredFiatChange(e.target.value as FiatType)}
                className="bg-transparent text-[10px] font-bold text-slate-100 focus:outline-none border-none py-0.5 cursor-pointer font-sans"
                title="Select your preferred currency for trading valuation"
              >
                <option value="USD" className="bg-slate-950 text-slate-100">USD ($)</option>
                <option value="EUR" className="bg-slate-950 text-slate-100">EUR (€)</option>
                <option value="GBP" className="bg-slate-950 text-slate-100">GBP (£)</option>
                <option value="NGN" className="bg-slate-950 text-slate-100">NGN (₦)</option>
                <option value="INR" className="bg-slate-950 text-slate-100">INR (₹)</option>
              </select>
            </div>

            {/* Valuation display */}
            <div className="text-right">
              <span className="text-[8px] text-slate-500 font-bold block uppercase tracking-wider leading-none">WALLET VALUATION</span>
              <span className="text-emerald-400 font-mono font-bold text-xs">
                {FIAT_METADATA[currentUser.preferredFiat || 'USD'].symbol}
                {getPortfolioValuation(currentUser.walletBalances, currentUser.preferredFiat || 'USD', fiatRates).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="hidden sm:block h-6 w-[1px] bg-slate-800" />

            {/* Balances list */}
            <div className="hidden xl:flex items-center gap-2 text-[10px] font-mono">
              <div>
                <span className="text-slate-500 font-bold block">USDT</span>
                <span className="text-emerald-400 font-medium">{currentUser.walletBalances.USDT.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">BTC</span>
                <span className="text-amber-400 font-medium">{currentUser.walletBalances.BTC}</span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">ETH</span>
                <span className="text-indigo-400 font-medium">{currentUser.walletBalances.ETH}</span>
              </div>
            </div>

            {/* Test Faucet Trigger */}
            <button
              id="wallet-faucet-btn"
              onClick={performFaucetMock}
              className="p-1 px-2 border border-slate-700 hover:border-emerald-500/50 bg-slate-950 hover:bg-emerald-950/20 text-slate-400 hover:text-emerald-400 rounded-lg text-[9px] font-bold font-mono transition-colors cursor-pointer"
              title="Add simulated testing cryptos to your profile wallet"
            >
              FAUCET🚰
            </button>
          </div>

        </div>
      </header>

      {/* Primary Dashboard Content container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* Secondary Sub-navigation controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              id="tab-offers-btn"
              onClick={() => setActiveTab('offers')}
              className={`px-4 py-2.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'offers'
                  ? 'bg-indigo-600 text-slate-100 shadow-md'
                  : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Briefcase size={14} />
              Browse Offers
            </button>
            <button
              id="tab-trades-btn"
              onClick={() => setActiveTab('trades')}
              className={`px-4 py-2.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'trades'
                  ? 'bg-indigo-600 text-slate-100 shadow-md'
                  : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <History size={14} />
              My Escrow Trades
              {activeTradeCount > 0 && (
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse">
                  {activeTradeCount}
                </span>
              )}
            </button>
            <button
              id="tab-escrow-works-btn"
              onClick={() => setActiveTab('escrow-works')}
              className={`px-4 py-2.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'escrow-works'
                  ? 'bg-indigo-600 text-slate-100 shadow-md'
                  : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <HelpCircle size={14} />
              How It Works
            </button>
            <button
              id="tab-kyc-btn"
              onClick={() => setActiveTab('kyc')}
              className={`px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'kyc'
                  ? 'bg-indigo-600 text-slate-100 shadow-md'
                  : currentUser.kycStatus === 'VERIFIED'
                    ? 'bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/10 border border-emerald-900'
                    : 'bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <UserCheck size={14} />
              Identity Verification ({currentUser.kycStatus === 'VERIFIED' ? 'Verified' : 'Required'})
            </button>
          </div>

          {/* Create Listing Trigger */}
          {activeTab === 'offers' && (
            <button
              id="open-create-offer-btn"
              onClick={() => setIsCreateOfferOpen(true)}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/20"
            >
              <Plus size={14} />
              Publish P2P Listing
            </button>
          )}
        </div>

        {/* Tab Swappers body */}
        <div className="space-y-6">
          
          {/* BROWSE OFFERS VIEW */}
          {activeTab === 'offers' && (
            <div className="space-y-6">
              
              {/* Promotional alert / explanation context */}
              <div className="bg-gradient-to-r from-indigo-950/40 to-slate-900/40 border border-indigo-900/40 p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed">
                <Info className="text-indigo-400 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="font-bold text-slate-200">Decentralized P2P Trading with Multi-Signature Escrow Escort</p>
                  <p className="text-slate-400 mt-1">
                    Select a vendor below to lock crypto safely into a multi-signature smart contract, make a direct bank wire of fiat cash to the seller, and receive unlocked crypto back instantly on receipt. All trades protected by active dispute review.
                  </p>
                </div>
              </div>

              <P2POffers
                offers={offers}
                user={currentUser}
                onInitiateTrade={handleInitiateTrade}
                onNavigateToKYC={handleNavigateToKYC}
                fiatRates={fiatRates}
              />
            </div>
          )}

          {/* ACTIVE TRADES LIST & WORKSPACE */}
          {activeTab === 'trades' && (
            <div className="space-y-6">
              {/* Mini Trade Listings Drawer on Left side if viewing a specific trade */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                {/* Trades directory column */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3 lg:col-span-1">
                  <h3 className="font-sans font-bold text-xs text-slate-300 uppercase tracking-wider pb-2 border-b border-slate-800 flex items-center gap-1">
                    <History size={12} />
                    Trades Directory
                  </h3>

                  {trades.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 text-xs font-sans">
                      No active or completed trades listed yet. Find an offer from the listing book to begin!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                      {trades.map((t) => {
                        const isSelected = selectedTradeId === t.id;
                        return (
                          <div
                            key={t.id}
                            id={`trades-item-${t.id}`}
                            onClick={() => setSelectedTradeId(t.id)}
                            className={`p-3 rounded-xl border text-xs cursor-pointer transition-all space-y-1.5 ${
                              isSelected
                                ? 'bg-indigo-950/20 border-indigo-500 text-white'
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            <div className="flex justify-between items-center font-semibold text-[10px]">
                              <span>{t.cryptoAmount} {t.cryptoType}</span>
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold ${
                                t.status === 'RELEASED' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                              }`}>
                                {t.status}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-slate-500">
                              <span>With {t.sellerId === currentUser.id ? t.buyerName : t.sellerName}</span>
                              <span className="font-mono">{t.fiatAmount} {t.fiatType}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="h-[1px] bg-slate-800/60 my-2" />

                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-[10px] text-slate-500 leading-relaxed space-y-1 flex items-start gap-1">
                    <ShieldAlert size={16} className="text-slate-400 flex-shrink-0" />
                    <span>
                      Need support? Any active trade has built-in dispute resolution protocols. Open a dispute inside trade actions to invite moderators.
                    </span>
                  </div>
                </div>

                {/* Main active trade dashboard view */}
                <div className="lg:col-span-3">
                  {activeTradeView ? (
                    <ActiveTradeComponent
                      trade={activeTradeView}
                      messages={messages[activeTradeView.id] || []}
                      currentUser={currentUser}
                      allUsers={INITIAL_USERS}
                      onSendMessage={handleSendMessage}
                      onUpdateTradeStatus={handleUpdateTradeStatus}
                    />
                  ) : (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center text-slate-400 space-y-3">
                      <Clock className="mx-auto text-slate-600 animate-pulse" size={40} />
                      <p className="font-sans font-semibold">No Trade Selected</p>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Please choose a transaction from the trades directory list on the left to review logs, transfer fiat or authorize smart escrow signatures.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* HOW ESCROW WORKS ANIMATION */}
          {activeTab === 'escrow-works' && (
            <EscrowVisualizer />
          )}

          {/* IDENTITY SCREENING (KYC) */}
          {activeTab === 'kyc' && (
            <IdentityVerification
              user={currentUser}
              onVerificationComplete={(updated) => {
                setCurrentUser(updated);
                triggerToast('🎉 Level 2 Identity screening successfully verified!');
              }}
            />
          )}

        </div>

      </main>

      {/* Footer copyright */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-left">
            <p className="font-bold text-slate-400">P2P Escrow Exchange System (Simulation)</p>
            <p className="text-[10px] text-slate-600">Secure cryptographic smart contracts binding on-chain settlements.</p>
          </div>
          <div className="flex gap-4 font-mono text-[10px]">
            <span>SYSTEM STATE: SECURED</span>
            <span>•</span>
            <span>ESCROW CONTRACT: 0x3ec8dcb8340d82914bdce99cf8e17bca310ab78f42</span>
          </div>
        </div>
      </footer>

      {/* Floating toast alerts */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 border border-indigo-500/50 p-4 rounded-xl shadow-2xl z-50 animate-bounce max-w-sm flex items-start gap-2 text-xs">
          <div className="w-2 h-2.5 rounded-full bg-emerald-500 mt-1 flex-shrink-0 animate-ping" />
          <span className="text-slate-200">
            {toastMessage}
          </span>
        </div>
      )}

      {/* Open Listing Publishing Modal */}
      <CreateOfferModal
        user={currentUser}
        isOpen={isCreateOfferOpen}
        onClose={() => setIsCreateOfferOpen(false)}
        onCreateOffer={handleCreateOffer}
        fiatRates={fiatRates}
      />

    </div>
  );
}
