import React, { useState, useEffect } from 'react';
import { P2POffer, CryptoType, FiatType, PaymentMethodType, UserProfile } from '../types';
import { 
  Search, 
  ShieldAlert, 
  BadgePercent, 
  Star, 
  ArrowRightLeft, 
  ThumbsUp, 
  Filter, 
  Wallet, 
  Zap, 
  RefreshCw, 
  Info, 
  HeartHandshake, 
  HelpCircle,
  Globe
} from 'lucide-react';
import { 
  FIAT_METADATA, 
  convertFiat, 
  getConvertedCryptoPrice 
} from '../utils/exchangeRates';

interface Props {
  offers: P2POffer[];
  user: UserProfile;
  onInitiateTrade: (offer: P2POffer, fiatAmount: number, chosenFiat: FiatType, chosenRate: number) => void;
  onNavigateToKYC: () => void;
  fiatRates: Record<FiatType, number>;
}

export default function P2POffers({ offers, user, onInitiateTrade, onNavigateToKYC, fiatRates }: Props) {
  const [tab, setTab] = useState<'BUY' | 'SELL'>('BUY'); // Buyer's intent (BUY crypto, meaning we browse other's SELL offers)
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoType>('USDT');
  const [selectedFiat, setSelectedFiat] = useState<FiatType>('USD');
  const [searchAmount, setSearchAmount] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');

  // Interactive drawer/calculator state for starting a trade from an offer
  const [activeOfferForTrade, setActiveOfferForTrade] = useState<P2POffer | null>(null);
  
  // Settle trade fiat type - can be any of the acceptedFiats on that offer
  const [tradeFiatType, setTradeFiatType] = useState<FiatType>('USD');
  const [tradeFiatAmount, setTradeFiatAmount] = useState<string>('');

  // Settle trade fiat type automatic alignment
  useEffect(() => {
    if (activeOfferForTrade) {
      // By default set payment fiat to either current browse selectedFiat (if accepted) or the listing's base fiatType
      const isBrowseFiatAccepted = activeOfferForTrade.acceptedFiats?.includes(selectedFiat) || activeOfferForTrade.fiatType === selectedFiat;
      const initialSettleFiat = isBrowseFiatAccepted ? selectedFiat : (activeOfferForTrade.acceptedFiats?.[0] || activeOfferForTrade.fiatType);
      
      setTradeFiatType(initialSettleFiat);
      
      // Calculate minimum size converted into initialSettleFiat
      const initialMin = Number(convertFiat(activeOfferForTrade.minAmount, activeOfferForTrade.fiatType, initialSettleFiat, fiatRates).toFixed(0));
      setTradeFiatAmount(initialMin.toString());
    }
  }, [activeOfferForTrade, selectedFiat, fiatRates]);

  // Handle setting appropriate payment fiat
  const handleTradeFiatTypeChange = (fiat: FiatType) => {
    if (!activeOfferForTrade) return;
    setTradeFiatType(fiat);
    // Auto translate limit as placeholder
    const convertedMin = Number(convertFiat(activeOfferForTrade.minAmount, activeOfferForTrade.fiatType, fiat, fiatRates).toFixed(0));
    setTradeFiatAmount(convertedMin.toString());
  };

  // Keep in mind:
  // - If user wants to BUY crypto, they look at offers where listing type === SELL (Alice is selling, Hammed buys)
  // - If user wants to SELL crypto, they look at offers where listing type === BUY (Bob is buying, Hammed sells)
  const filteredOffers = offers.filter((o) => {
    const listTypeMatch = tab === 'BUY' ? o.type === 'SELL' : o.type === 'BUY';
    const cryptoMatch = o.cryptoType === selectedCrypto;
    
    // Fiat matches if selected browse fiat is the base fiatType of listing OR included in list of acceptedFiats
    const fiatMatch = o.fiatType === selectedFiat || (o.acceptedFiats && o.acceptedFiats.includes(selectedFiat));
    
    const paymentMatch = paymentFilter === 'ALL' || o.paymentMethod === paymentFilter;

    let amountMatch = true;
    if (searchAmount) {
      const amt = Number(searchAmount);
      // Look up limits in selected fiat (since user types amount in selected browse fiat desk)
      const cMin = Number(convertFiat(o.minAmount, o.fiatType, selectedFiat, fiatRates));
      const cMax = Number(convertFiat(o.maxAmount, o.fiatType, selectedFiat, fiatRates));
      amountMatch = amt >= cMin && amt <= cMax;
    }

    return listTypeMatch && cryptoMatch && fiatMatch && paymentMatch && amountMatch;
  });

  const handleStartTradeClick = (offer: P2POffer) => {
    setActiveOfferForTrade(offer);
  };

  const executeTradeLaunch = () => {
    if (!activeOfferForTrade) return;
    const amt = Number(tradeFiatAmount);

    const chosenRate = getConvertedCryptoPrice(activeOfferForTrade.pricePerUnit, activeOfferForTrade.fiatType, tradeFiatType, fiatRates);
    const chosenMin = Number(convertFiat(activeOfferForTrade.minAmount, activeOfferForTrade.fiatType, tradeFiatType, fiatRates).toFixed(0));
    const chosenMax = Number(convertFiat(activeOfferForTrade.maxAmount, activeOfferForTrade.fiatType, tradeFiatType, fiatRates).toFixed(0));
    
    if (isNaN(amt) || amt < chosenMin || amt > chosenMax) {
      alert(`Please input a valid amount between ${FIAT_METADATA[tradeFiatType].symbol}${chosenMin} and ${FIAT_METADATA[tradeFiatType].symbol}${chosenMax} in ${tradeFiatType}.`);
      return;
    }

    // Check if user is seller in this resulting trade (they are selling to a listing type BUY).
    // If they are selling, they need to have enough crypto in wallet to lock.
    const resultingRole = activeOfferForTrade.type === 'BUY' ? 'SELLER' : 'BUYER';
    if (resultingRole === 'SELLER') {
      const cryptoNeeded = amt / chosenRate;
      const balance = user.walletBalances[activeOfferForTrade.cryptoType] || 0;
      if (cryptoNeeded > balance) {
        alert(`Insufficient crypto balance. You need ${cryptoNeeded.toFixed(6)} ${activeOfferForTrade.cryptoType} but possess only ${balance} ${activeOfferForTrade.cryptoType}.`);
        return;
      }
    }

    onInitiateTrade(activeOfferForTrade, amt, tradeFiatType, chosenRate);
    setActiveOfferForTrade(null);
  };

  // List of unique payment methods in original offers
  const uniquePayments = Array.from(new Set(offers.map(o => o.paymentMethod)));

  return (
    <div id="p2p-offers-workspace" className="space-y-6">

      {/* Dynamic Live Rates Ticker Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-sans">
            <RefreshCw size={12} className="text-indigo-400 animate-spin" style={{ animationDuration: '8s' }} />
            Dynamic Forex Exchange Feed (1 USD Reference)
          </h3>
          <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30">
            RATE TICKER ACTIVE
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          {(['EUR', 'GBP', 'NGN', 'INR'] as FiatType[]).map((f) => {
            const rateToUSD = fiatRates[f];
            const meta = FIAT_METADATA[f];
            return (
              <div key={f} className="bg-slate-950/40 p-2 border border-slate-850 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span className="text-xs">{meta.flag}</span>
                    <span className="font-bold text-slate-400 font-mono text-[9px]">{f}/USD</span>
                  </span>
                  <span className="text-[7.5px] font-bold text-emerald-500 font-mono uppercase">Live</span>
                </div>
                <div className="font-mono text-slate-100 font-bold text-xs flex justify-between items-baseline">
                  <span>{meta.symbol}{rateToUSD.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}</span>
                  <span className="text-[8px] text-slate-500">1 USD = {meta.symbol}{Number(rateToUSD).toFixed(1)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Dynamic Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          
          {/* Main Intent Tabs */}
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start">
            <button
              id="intent-buy-tab"
              onClick={() => { setTab('BUY'); setActiveOfferForTrade(null); }}
              className={`px-5 py-2.5 rounded-lg font-bold text-xs transition-all cursor-pointer flex items-center gap-2 ${
                tab === 'BUY'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg font-extrabold shadow-emerald-950/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ThumbsUp size={14} />
              Buy Crypto
            </button>
            <button
              id="intent-sell-tab"
              onClick={() => { setTab('SELL'); setActiveOfferForTrade(null); }}
              className={`px-5 py-2.5 rounded-lg font-bold text-xs transition-all cursor-pointer flex items-center gap-2 ${
                tab === 'SELL'
                  ? 'bg-red-500 text-slate-950 shadow-lg font-extrabold shadow-red-950/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowRightLeft size={14} />
              Sell Crypto
            </button>
          </div>

          {/* Asset Pills Selector */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl">
            {(['USDT', 'USDC', 'BTC', 'ETH'] as CryptoType[]).map((c) => (
              <button
                key={c}
                id={`asset-pill-${c}`}
                onClick={() => setSelectedCrypto(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                  selectedCrypto === c
                    ? 'bg-indigo-600 text-slate-100 shadow'
                    : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Browsing Fiat Selection desk */}
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1">
            <span className="text-[10px] font-bold text-slate-500 font-sans uppercase">Browsing Desk:</span>
            <select
              id="offers-fiat-select"
              value={selectedFiat}
              onChange={(e) => setSelectedFiat(e.target.value as FiatType)}
              className="bg-transparent text-xs font-bold text-slate-100 focus:outline-none border-none py-1.5 cursor-pointer font-sans"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="NGN">NGN (₦)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>

        </div>

        {/* Nested Filters Line */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5 pt-4 border-t border-slate-800/80">
          
          {/* Amount Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-3 text-slate-500" size={14} />
            <input
              id="filter-amount"
              type="number"
              placeholder="Filter by your cash value..."
              value={searchAmount}
              onChange={(e) => setSearchAmount(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-12 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-200"
            />
            <span className="absolute right-3.5 top-2.5 text-[10px] font-bold text-indigo-400 font-mono">
              {selectedFiat}
            </span>
          </div>

          {/* Payment Method Selector */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-3 text-slate-500" size={14} />
            <select
              id="filter-payment"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-slate-300 appearance-none cursor-pointer"
            >
              <option value="ALL">All Payment Methods</option>
              {uniquePayments.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Total Matching Badges */}
          <div className="flex items-center gap-2 justify-end text-right font-mono text-[10px] text-slate-500">
            <span>FILTER RESULTS:</span>
            <span className="text-slate-300 font-bold bg-slate-950 py-1 px-2.5 border border-slate-800 rounded-lg">
              {filteredOffers.length} Listings Settle in {selectedFiat}
            </span>
          </div>

        </div>

      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Offers Cards Column */}
        <div className="lg:col-span-2 space-y-4">
          {filteredOffers.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400 space-y-3">
              <ShieldAlert className="mx-auto text-slate-500 animate-pulse" size={36} />
              <p className="font-sans font-semibold">No Matching Offers Listed</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                No active P2P market providers are trading `{selectedCrypto}` utilizing desk `{selectedFiat}` currently. Modify your browsing desk or clear amount filters!
              </p>
            </div>
          ) : (
            filteredOffers.map((offer) => {
              // Convert pricing to selected browsed fiat dynamically
              const displayPrice = getConvertedCryptoPrice(offer.pricePerUnit, offer.fiatType, selectedFiat, fiatRates);
              const displayMin = Number(convertFiat(offer.minAmount, offer.fiatType, selectedFiat, fiatRates).toFixed(0));
              const displayMax = Number(convertFiat(offer.maxAmount, offer.fiatType, selectedFiat, fiatRates).toFixed(0));
              const currencySymbol = FIAT_METADATA[selectedFiat].symbol;

              // Helper message if this represents a dynamic FX translation
              const isFxTranslated = offer.fiatType !== selectedFiat;

              return (
                <div
                  key={offer.id}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-750 transition-all rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4 shadow-md relative group overflow-hidden"
                >
                  {/* Visual accent left line */}
                  <div className={`absolute top-0 bottom-0 left-0 w-1 ${tab === 'BUY' ? 'bg-emerald-500' : 'bg-red-500'}`} />

                  {/* Left Side: Merchant Info */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200 text-sm group-hover:text-white transition-colors">
                        {offer.creatorName}
                      </span>
                      {offer.creatorRating >= 98 ? (
                        <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-950 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                          <Star size={8} className="fill-emerald-400" />
                          PRO MERCHANT
                        </span>
                      ) : (
                        <span className="bg-slate-950 text-slate-400 border border-slate-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-mono">
                      <span className="text-indigo-400 font-bold">{offer.creatorTradeCount} trades</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">{offer.creatorRating}% Completion</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded-lg text-[10px]">
                        <span className="text-slate-500 font-semibold">Gateway:</span>
                        <span className="text-slate-300 font-bold">{offer.paymentMethod}</span>
                      </div>
                      <div className="flex items-center gap-0.5 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded-lg text-[10px]">
                        <Globe size={10} className="text-indigo-400" />
                        <span className="text-slate-400 font-semibold ml-1">Accepts:</span>
                        <span className="text-indigo-300 font-bold font-mono">
                          {offer.acceptedFiats?.join(', ') || offer.fiatType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Center Side: Price & Limits */}
                  <div className="text-left md:text-right space-y-1 md:self-center pr-3">
                    <div className="text-[10px] text-slate-500 font-bold tracking-wider uppercase leading-none">EQUIVALENT RATE</div>
                    <div className="text-lg font-mono font-black text-slate-100 flex items-baseline md:justify-end gap-0.5">
                      {currencySymbol}
                      {displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      <span className="text-[10px] text-indigo-400 ml-1 font-sans font-bold">{selectedFiat}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono leading-none">
                      Limits: {currencySymbol}{displayMin.toLocaleString()} - {currencySymbol}{displayMax.toLocaleString()}
                    </div>
                    {isFxTranslated && (
                      <div className="text-[9px] text-slate-500 font-sans italic leading-none">
                        converted index from base {FIAT_METADATA[offer.fiatType].symbol}{offer.pricePerUnit} {offer.fiatType}
                      </div>
                    )}
                  </div>

                  {/* Right Side: Action Trigger */}
                  <div className="md:self-center flex-shrink-0">
                    <button
                      id={`open-trade-btn-${offer.id}`}
                      onClick={() => handleStartTradeClick(offer)}
                      className={`w-full md:w-auto font-bold px-4 py-2 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow ${
                        tab === 'BUY'
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-emerald-950/20 font-black'
                          : 'bg-red-500 hover:bg-red-600 text-slate-950 shadow-red-950/20 font-black'
                      }`}
                    >
                      <Zap size={12} className="fill-current" />
                      {tab === 'BUY' ? `Buy ${selectedCrypto}` : `Sell ${selectedCrypto}`}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Trade Staging Calculator Panel (Matches Active selection) */}
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h3 className="font-sans font-bold text-sm text-slate-250 border-b border-slate-800 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ArrowRightLeft className="text-indigo-400 animate-pulse" size={16} />
                Trade Settlement Desk
              </span>
              <span className="text-[8px] bg-indigo-950/60 p-1 px-1.5 border border-indigo-900 text-indigo-300 font-mono rounded">
                SECURE GATEWAY
              </span>
            </h3>

            {activeOfferForTrade ? (() => {
              // Read specific calculated rate depending on chosen local settlement currency
              const availablePaymentCurrencies = activeOfferForTrade.acceptedFiats || [activeOfferForTrade.fiatType];
              const activeConversionRate = getConvertedCryptoPrice(activeOfferForTrade.pricePerUnit, activeOfferForTrade.fiatType, tradeFiatType, fiatRates);
              
              const cMin = Number(convertFiat(activeOfferForTrade.minAmount, activeOfferForTrade.fiatType, tradeFiatType, fiatRates).toFixed(0));
              const cMax = Number(convertFiat(activeOfferForTrade.maxAmount, activeOfferForTrade.fiatType, tradeFiatType, fiatRates).toFixed(0));
              const currencyMeta = FIAT_METADATA[tradeFiatType];

              return (
                <div className="space-y-4">
                  
                  {/* Active Offer context */}
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850/60 text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Listed Vendor:</span>
                      <span className="text-slate-300 font-bold">{activeOfferForTrade.creatorName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Unit Price Base:</span>
                      <span className="text-slate-300 font-mono">1 {activeOfferForTrade.cryptoType} = {FIAT_METADATA[activeOfferForTrade.fiatType].symbol}{activeOfferForTrade.pricePerUnit} {activeOfferForTrade.fiatType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Escrow State:</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-0.5 font-mono text-[10px]">
                        LOCK PROTOCOL ACTIVE
                      </span>
                    </div>
                  </div>

                  {/* Settle Fiat Currency Selection (User chooses which currency to pay from the merchant's supported list) */}
                  <div>
                    <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-2">
                      Select Payment Fiat Currency:
                    </label>
                    <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                      {availablePaymentCurrencies.map((f) => {
                        const isChosen = tradeFiatType === f;
                        const rateOfFiat = getConvertedCryptoPrice(activeOfferForTrade.pricePerUnit, activeOfferForTrade.fiatType, f, fiatRates);
                        return (
                          <button
                            key={f}
                            type="button"
                            onClick={() => handleTradeFiatTypeChange(f)}
                            className={`py-2 px-1 rounded-lg text-xs font-bold font-mono transition-all flex flex-col items-center justify-center border cursor-pointer ${
                              isChosen
                                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                                : 'bg-transparent border-transparent text-slate-500 hover:text-slate-300'
                            }`}
                          >
                            <span className="text-sm">{FIAT_METADATA[f]?.flag || '💵'}</span>
                            <span className="mt-1">{f}</span>
                            <span className="text-[8px] text-slate-500 mt-0.5">
                              {FIAT_METADATA[f]?.symbol}{rateOfFiat.toLocaleString('en-US', { maximumFractionDigits: 1 })}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-baseline mb-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          I Want to Pay ({tradeFiatType})
                        </label>
                        <span className="text-[9px] text-slate-500 font-mono">
                          Range: {currencyMeta.symbol}{cMin} - {currencyMeta.symbol}{cMax}
                        </span>
                      </div>
                      <div className="relative">
                        <input
                          id="trade-calc-fiat-input"
                          type="number"
                          min={cMin}
                          max={cMax}
                          value={tradeFiatAmount}
                          onChange={(e) => setTradeFiatAmount(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 font-mono text-sm focus:outline-none focus:border-indigo-500"
                        />
                        <span className="absolute right-3 top-2 text-xs font-bold text-indigo-400 bg-slate-900 border border-slate-800 p-1 px-2.5 rounded-lg">
                          {tradeFiatType}
                        </span>
                      </div>
                    </div>

                    <div className="text-center text-slate-600 font-bold text-xs select-none">⇅</div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        And Receive ({activeOfferForTrade.cryptoType})
                      </label>
                      <div className="relative">
                        <input
                          disabled
                          type="text"
                          value={
                            activeOfferForTrade && Number(tradeFiatAmount) > 0 
                              ? (Number(tradeFiatAmount) / activeConversionRate).toFixed(cryptoTypeDecimals(activeOfferForTrade.cryptoType)) 
                              : '0.000000'
                          }
                          className="w-full bg-slate-950/50 border border-slate-800/50 text-slate-400 rounded-xl px-4 py-2.5 font-mono text-sm font-bold"
                        />
                        <span className="absolute right-3 top-2 text-xs font-bold text-slate-500 bg-slate-900 border border-slate-800 p-1 px-2.5 rounded-lg">
                          {activeOfferForTrade.cryptoType}
                        </span>
                      </div>
                      <p className="text-[9px] text-slate-500 mt-1 italic leading-none text-right">
                        Estimated at converted settle rate: 1 {activeOfferForTrade.cryptoType} = {currencyMeta.symbol}{activeConversionRate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </p>
                    </div>
                  </div>

                  {/* Identity Check Requirement */}
                  {user.kycStatus !== 'VERIFIED' && (
                    <div className="bg-amber-950/20 border border-amber-900/50 rounded-xl p-3 space-y-2">
                      <div className="flex gap-1.5 items-center text-amber-400 text-xs font-bold">
                        <ShieldAlert size={14} />
                        <span>KYC Verification Required</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        To prevent secure lock loops, you must finalize Level 2 KYC status before engaging in this Escrow trade.
                      </p>
                      <button
                        id="calc-nav-kyc-btn"
                        type="button"
                        onClick={onNavigateToKYC}
                        className="text-xs text-amber-400 hover:text-amber-300 font-bold underline cursor-pointer"
                      >
                        Authenticate My Identity Now →
                      </button>
                    </div>
                  )}

                  <button
                    id="calc-initiate-trade"
                    onClick={executeTradeLaunch}
                    disabled={user.kycStatus !== 'VERIFIED'}
                    className={`w-full font-bold py-3 px-4 rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      user.kycStatus === 'VERIFIED'
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 shadow-lg font-black'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Wallet size={16} />
                    Initiate Secured P2P Trade
                  </button>
                </div>
              );
            })() : (
              <div className="py-12 text-center text-slate-500 text-xs leading-relaxed">
                <p>Select any active market offer from the left deck to calculate, select available payment currencies, verify trade bounds, and spin up an Escrow smart cycle.</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}

function cryptoTypeDecimals(c: CryptoType): number {
  if (c === 'BTC') return 6;
  if (c === 'ETH') return 5;
  return 2;
}
