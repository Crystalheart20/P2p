import React, { useState } from 'react';
import { X, HelpCircle, Save, Plus, Wallet, ShieldCheck } from 'lucide-react';
import { CryptoType, FiatType, PaymentMethodType, P2POffer, UserProfile } from '../types';
import { FIAT_METADATA } from '../utils/exchangeRates';

interface Props {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onCreateOffer: (offer: P2POffer) => void;
  fiatRates: Record<FiatType, number>;
}

export default function CreateOfferModal({ user, isOpen, onClose, onCreateOffer, fiatRates }: Props) {
  const [offerType, setOfferType] = useState<'BUY' | 'SELL'>('SELL');
  const [cryptoType, setCryptoType] = useState<CryptoType>('USDT');
  const [fiatType, setFiatType] = useState<FiatType>('USD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('Bank Transfer');
  const [pricePerUnit, setPricePerUnit] = useState<number>(1.01);
  const [minAmount, setMinAmount] = useState<number>(50);
  const [maxAmount, setMaxAmount] = useState<number>(1000);
  const [totalCrypto, setTotalCrypto] = useState<number>(1000);
  const [acceptedFiats, setAcceptedFiats] = useState<FiatType[]>(['USD']);

  if (!isOpen) return null;

  // Estimate market price or custom presets using dynamic fiat rates
  const updateDefaultPrices = (cryptoList: CryptoType, fiatList: FiatType) => {
    let base = 1.0;
    if (cryptoList === 'BTC') base = 68000;
    else if (cryptoList === 'ETH') base = 3500;
    else if (cryptoList === 'USDT' || cryptoList === 'USDC') base = 1.0;

    const rateMap = fiatRates || {
      USD: 1.0,
      EUR: 0.92,
      GBP: 0.79,
      NGN: 1510,
      INR: 83.5
    };

    const finalRate = base * rateMap[fiatList];
    setPricePerUnit(Number(finalRate.toFixed(cryptoList === 'BTC' || cryptoList === 'ETH' ? 2 : 4)));
  };

  const handleCryptoChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as CryptoType;
    setCryptoType(val);
    updateDefaultPrices(val, fiatType);
  };

  const handleFiatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as FiatType;
    setFiatType(val);
    updateDefaultPrices(cryptoType, val);
    
    // Primary reference fiat must always be checked
    setAcceptedFiats((prev) => {
      if (prev.includes(val)) return prev;
      return [...prev, val];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (minAmount >= maxAmount) {
      alert('Minimum range cannot exceed or match maximum range.');
      return;
    }

    if (offerType === 'SELL' && totalCrypto > (user.walletBalances[cryptoType] || 0)) {
      alert(`Insufficient ${cryptoType} balance in your wallet. You have ${user.walletBalances[cryptoType]} but are trying to sell ${totalCrypto}. Please adjust total available to match your balance.`);
      return;
    }

    const newOffer: P2POffer = {
      id: `offer-${Date.now()}`,
      creatorId: user.id,
      creatorName: user.username,
      creatorRating: user.completionRate,
      creatorTradeCount: user.tradeCount,
      type: offerType,
      cryptoType,
      fiatType,
      paymentMethod,
      pricePerUnit,
      minAmount,
      maxAmount,
      availableCrypto: totalCrypto,
      acceptedFiats: acceptedFiats.length > 0 ? acceptedFiats : [fiatType]
    };

    onCreateOffer(newOffer);
    onClose();
  };

  return (
    <div id="create-offer-overlay" className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div id="create-offer-content" className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 to-slate-900 px-6 py-4 flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Plus className="text-indigo-400" size={20} />
            <h3 className="font-bold text-lg font-sans">Create P2P Escrow Listing</h3>
          </div>
          <button id="close-modal-btn" onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Toggle Type */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Listing Direction</label>
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
              <button
                id="type-sell-toggle"
                type="button"
                onClick={() => setOfferType('SELL')}
                className={`py-2 px-4 rounded-lg font-semibold text-xs cursor-pointer transition-all ${
                  offerType === 'SELL'
                    ? 'bg-red-500/10 border border-red-500/40 text-red-400 font-bold'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                I want to SELL Crypto (Receive Fiat)
              </button>
              <button
                id="type-buy-toggle"
                type="button"
                onClick={() => setOfferType('BUY')}
                className={`py-2 px-4 rounded-lg font-semibold text-xs cursor-pointer transition-all ${
                  offerType === 'BUY'
                    ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-bold'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                I want to BUY Crypto (Pay Fiat)
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              {offerType === 'SELL' 
                ? 'Your designated crypto will be safely locked in our multi-sig Escrow contract when buyers initiate matches.'
                : 'You will deposit fiat matching the order directly to sellers and receive released crypto back.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Crypto Asset Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Crypto Asset</label>
              <select
                id="select-crypto"
                value={cryptoType}
                onChange={handleCryptoChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="USDT">USDT (Tether)</option>
                <option value="USDC">USDC (USD Coin)</option>
                <option value="BTC">BTC (Bitcoin)</option>
                <option value="ETH">ETH (Ethereum)</option>
              </select>
              {offerType === 'SELL' && (
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">
                  <Wallet size={10} />
                  <span>Your Wallet: {user.walletBalances[cryptoType]} {cryptoType}</span>
                </div>
              )}
            </div>

            {/* Fiat Currency Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Fiat Currency</label>
              <select
                id="select-fiat"
                value={fiatType}
                onChange={handleFiatChange}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="USD">USD (US Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="GBP">GBP (British Pound)</option>
                <option value="NGN">NGN (Nigerian Naira)</option>
                <option value="INR">INR (Indian Rupee)</option>
              </select>
            </div>
          </div>

          {/* Multiple Fiat Currencies Accepted */}
          <div className="bg-slate-950/40 p-4 border border-slate-800/85 rounded-xl space-y-3">
            <label className="block text-xs font-bold text-indigo-300 uppercase tracking-wider">
              {offerType === 'SELL' ? 'Acceptable Settlement Currencies' : 'Offered Payment Currencies'}
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(['USD', 'EUR', 'GBP', 'NGN', 'INR'] as FiatType[]).map((f) => {
                const isSelected = acceptedFiats.includes(f);
                const isPrimary = fiatType === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      if (isPrimary) return; // Primary referenced pricing fiat is required
                      setAcceptedFiats((prev) =>
                        prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]
                      );
                    }}
                    className={`p-2 rounded-xl text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer border ${
                      isSelected
                        ? isPrimary
                          ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300 shadow shadow-indigo-500/10'
                          : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                        : 'bg-transparent border-slate-850 text-slate-500 hover:text-slate-450 hover:border-slate-800'
                    }`}
                  >
                    <span className="text-sm" role="img" aria-label={f}>
                      {FIAT_METADATA[f]?.flag || '💵'}
                    </span>
                    <span className="font-mono mt-1 text-[10px]">{f}</span>
                    {isPrimary ? (
                      <span className="text-[7px] text-indigo-400 font-sans uppercase font-black">Base</span>
                    ) : isSelected ? (
                      <span className="text-[7px] text-emerald-500 font-sans uppercase font-bold">Enabled</span>
                    ) : (
                      <span className="text-[7px] text-slate-600 font-sans uppercase">Disabled</span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
              Specify which local fiat systems you will interact with. Counterparties can choose any of your configured currencies, calculating unit values dynamically against live FX tick rates.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Payment Method Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Payment Method</label>
              <select
                id="select-payment"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="Bank Transfer">Bank Transfer (Bank Wire)</option>
                <option value="Wise">Wise</option>
                <option value="Revolut">Revolut</option>
                <option value="PayPal">PayPal</option>
                <option value="Wise">Wise</option>
                <option value="Cash App">Cash App</option>
              </select>
            </div>

            {/* Price Per Unit */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Conversion Rate (per 1 {cryptoType})
              </label>
              <div className="relative">
                <input
                  id="offer-price"
                  type="number"
                  step="0.0001"
                  min="0.0001"
                  value={pricePerUnit}
                  onChange={(e) => setPricePerUnit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-12 py-2 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-bold">{fiatType}</span>
              </div>
            </div>
          </div>

          {/* Range Limits */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trade Limits (In Fiat {fiatType})</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-500">Min:</span>
                <input
                  id="offer-min-limit"
                  type="number"
                  min="1"
                  value={minAmount}
                  onChange={(e) => setMinAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-500">Max:</span>
                <input
                  id="offer-max-limit"
                  type="number"
                  min="1"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Available Quantity */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Trading Supply Size ({cryptoType})
            </label>
            <div className="relative">
              <input
                id="offer-crypto-volume"
                type="number"
                step="0.0001"
                min="0.0001"
                value={totalCrypto}
                onChange={(e) => setTotalCrypto(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 font-mono"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-bold">{cryptoType}</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Minimum capacity fits the bounds of your pricing setup. Total crypto listed equates to around {(totalCrypto * pricePerUnit).toLocaleString('en-US', { style: 'currency', currency: fiatType })} fiat volume.
            </p>
          </div>

          {/* Verification Badge Statement */}
          {user.kycStatus !== 'VERIFIED' && (
            <div className="bg-amber-950/20 border border-amber-900/40 p-3 rounded-xl flex items-start gap-2 text-[11px] text-amber-400/90 leading-relaxed">
              <span className="font-bold flex-shrink-0 bg-amber-500/10 px-1 rounded">WARN</span>
              <span>
                To start trading on your newly published offers, your profile will require completing identity screening (KYC Lvl 2). It protects you as an Escrow anchor.
              </span>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
          <button
            id="cancel-offer-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="create-offer-submit-btn"
            onClick={handleSubmit}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 px-5 rounded-xl text-sm cursor-pointer flex items-center gap-1.5 shadow-lg shadow-indigo-950/50"
          >
            <Plus size={16} />
            Publish Listing
          </button>
        </div>

      </div>
    </div>
  );
}
