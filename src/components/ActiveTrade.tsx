import React, { useState, useEffect, useRef } from 'react';
import { ActiveTrade, TradeMessage, UserProfile, TradeStatus, CryptoType } from '../types';
import { Shield, Sparkles, AlertTriangle, Send, Check, Paperclip, Clock, Lock, Unlock, ArrowUpRight, HelpCircle, UserCheck, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { FIAT_METADATA } from '../utils/exchangeRates';

interface Props {
  trade: ActiveTrade;
  messages: TradeMessage[];
  currentUser: UserProfile;
  allUsers: Record<string, UserProfile>;
  onSendMessage: (tradeId: string, text: string) => void;
  onUpdateTradeStatus: (tradeId: string, status: TradeStatus, extra?: Partial<ActiveTrade>) => void;
}

export default function ActiveTradeComponent({
  trade,
  messages,
  currentUser,
  allUsers,
  onSendMessage,
  onUpdateTradeStatus
}: Props) {
  const [chatInput, setChatInput] = useState('');
  // Force simulate view from buyer or seller perspective
  const [activeRole, setActiveRole] = useState<'BUYER' | 'SELLER'>(
    trade.buyerId === currentUser.id ? 'BUYER' : 'SELLER'
  );

  const [paymentRef, setPaymentRef] = useState('');
  const [fundingInProgress, setFundingInProgress] = useState(false);
  const [releaseInProgress, setReleaseInProgress] = useState(false);
  const [disputeText, setDisputeText] = useState('');
  const [isDisputeDrawerOpen, setIsDisputeDrawerOpen] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const buyerUser = allUsers[trade.buyerId] || { username: trade.buyerName, completionRate: 98 };
  const sellerUser = allUsers[trade.sellerId] || { username: trade.sellerName, completionRate: 99 };

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    onSendMessage(trade.id, chatInput);
    setChatInput('');
  };

  const sendQuickMessage = (text: string) => {
    onSendMessage(trade.id, text);
  };

  // Simulate Funding the Smart Contract Escrow (Seller Action)
  const executeFunding = () => {
    setFundingInProgress(true);
    // Add system message
    setTimeout(() => {
      onSendMessage(trade.id, `🔒 SYSTEM: Escrow Funded! Seller locked ${trade.cryptoAmount} ${trade.cryptoType} into multi-sig smart escrow. Awaiting buyer payment.`);
    }, 1000);

    setTimeout(() => {
      setFundingInProgress(false);
      onUpdateTradeStatus(trade.id, 'ESCROW_FUNDED', {
        txHashFunding: `0xb35a${Math.random().toString(16).substr(2, 32)}fd94`,
        escrowWalletAddress: '0x3ec8dcb8340d82914bdce99cf8e17bca310ab78f42'
      });
    }, 2500);
  };

  // Simulate Payment marked as sent (Buyer Action)
  const executeMarkPaid = () => {
    if (!paymentRef.trim()) {
      alert('Please enter a Transaction Reference or Wire ID for verification reference.');
      return;
    }

    onUpdateTradeStatus(trade.id, 'FIAT_PAID', {
      paymentProofUrl: 'receipt_settled_P2P.png',
      paymentDetails: `Reference: ${paymentRef} | Wise/Wire execution confirmed.`
    });

    setTimeout(() => {
      onSendMessage(trade.id, `💸 SYSTEM: Buyer marked payment complete! Ref: ${paymentRef}. Proof attachment receipt_settled_P2P.png added. Awaiting seller confirmation and release.`);
    }, 1000);
  };

  // Simulate Releasing crypto (Seller Action)
  const executeRelease = () => {
    const confirmation = window.confirm(
      `⚠️ CRITICAL CONFIRMATION ⚠️\n\nAre you absolutely sure you want to release the Escrow?\n\nBy clicking OK, ${trade.cryptoAmount} ${trade.cryptoType} will be permanently transferred to ${buyerUser.username}. This action CANNOT be reversed or disputed.`
    );
    if (!confirmation) return;

    setReleaseInProgress(true);

    setTimeout(() => {
      onSendMessage(trade.id, `🔓 SYSTEM: Escrow released from Smart Contract! ${trade.cryptoAmount} ${trade.cryptoType} sent to Buyer: ${buyerUser.username}. Trade marked as COMPLETED.`);
    }, 1000);

    setTimeout(() => {
      setReleaseInProgress(false);
      onUpdateTradeStatus(trade.id, 'RELEASED', {
        txHashRelease: `0x7a4e${Math.random().toString(16).substr(2, 32)}94cf`
      });
    }, 2550);
  };

  // Trigger Dispute Setup
  const executeDispute = () => {
    if (!disputeText.trim()) {
      alert('Please provide a reason to trigger formal Escrow dispute.');
      return;
    }

    onUpdateTradeStatus(trade.id, 'DISPUTED', {
      disputerId: currentUser.id,
      disputeReason: disputeText
    });

    onSendMessage(trade.id, `⚠️ DISPUTE INITIATED by ${activeRole === 'BUYER' ? buyerUser.username : sellerUser.username}. Reason: "${disputeText}". Escrow locked. AI Arbitrator & Moderator invited to mediate.`);
    setIsDisputeDrawerOpen(false);
    setDisputeText('');
  };

  // Resolve Dispute Simulation
  const executeDisputeResolution = (resolveTo: 'BUYER' | 'SELLER') => {
    const targetUser = resolveTo === 'BUYER' ? buyerUser.username : sellerUser.username;
    
    onSendMessage(trade.id, `⚖️ ARBITRATION RESOLUTION: Independent secure moderator reviewed transaction statements. Dispute resolved in favor of ${targetUser}. Executing contract release parameters.`);

    setTimeout(() => {
      onUpdateTradeStatus(trade.id, resolveTo === 'BUYER' ? 'RELEASED' : 'CANCELLED', {
        txHashRelease: `0x7c99${Math.random().toString(16).substr(2, 32)}66aa`
      });
    }, 2000);
  };

  const getStatusColor = (status: TradeStatus) => {
    switch (status) {
      case 'ESCROW_FUNDING_PENDING': return 'bg-amber-500/10 border-amber-500/30 text-amber-500';
      case 'ESCROW_FUNDED': return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'FIAT_PAID': return 'bg-purple-500/10 border-purple-500/30 text-purple-400';
      case 'RELEASED': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      case 'DISPUTED': return 'bg-red-500/10 border-red-500/30 text-red-500 font-bold animate-pulse';
      case 'CANCELLED': return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
      default: return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    }
  };

  const getStatusText = (status: TradeStatus) => {
    switch (status) {
      case 'ESCROW_FUNDING_PENDING': return 'Escrow Funding Pending';
      case 'ESCROW_FUNDED': return 'Crypto Locked in Escrow';
      case 'FIAT_PAID': return 'Fiat Marked Paid';
      case 'RELEASED': return 'Succeeded & Released';
      case 'DISPUTED': return 'Under Formal Dispute';
      case 'CANCELLED': return 'Cancelled / Refunded';
    }
  };

  return (
    <div id={`trade-workspace-${trade.id}`} className="grid grid-cols-1 lg:grid-cols-5 gap-6 max-w-6xl mx-auto items-start">
      
      {/* LEFT COLUMN: Trade Progress, Payment card and Actions (Span 3) */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Core Info card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/85 pb-4">
            <div>
              <span className="text-[10px] font-bold text-slate-500 font-mono tracking-wider font-sans">TRADE OVERVIEW</span>
              <h2 className="text-lg font-bold font-sans text-slate-100 flex items-center gap-2 mt-0.5">
                {trade.cryptoAmount} {trade.cryptoType} for {FIAT_METADATA[trade.fiatType]?.symbol || '$'}{trade.fiatAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {trade.fiatType}
              </h2>
            </div>
            
            <span className={`px-3 py-1.5 border rounded-xl text-xs font-semibold font-mono ${getStatusColor(trade.status)}`}>
              {getStatusText(trade.status)}
            </span>
          </div>

          {/* Perspective simulation switcher */}
          <div className="bg-slate-950 rounded-xl p-3 border border-indigo-900/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-indigo-400 font-sans tracking-wide flex items-center gap-1">
                <Sparkles size={11} className="animate-spin" />
                SIMULATION ROLE SELECTOR
              </span>
              <button
                id="role-switch-toggle"
                onClick={() => setActiveRole(activeRole === 'BUYER' ? 'SELLER' : 'BUYER')}
                className="bg-indigo-600 hover:bg-indigo-500 text-slate-100 text-[10px] font-bold px-2 py-1 rounded"
              >
                Switch Role perspective
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              You are viewing this trade from the eyes of the **{activeRole}** ({activeRole === 'BUYER' ? buyerUser.username : sellerUser.username}). Flip perspectives to simulate testing the whole multi-sig sequence!
            </p>
          </div>

          {/* Active Flow Pipeline (Steppers) */}
          <div className="flex items-center justify-between text-center text-xs relative pt-4 font-sans max-w-md mx-auto">
            {/* Background line connecting nodes */}
            <div className="absolute top-[32px] left-[10%] right-[10%] h-[2px] bg-slate-800 z-0" />

            <div className="flex flex-col items-center gap-1.5 z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono transition-all ${
                ['ESCROW_FUNDING_PENDING'].includes(trade.status) 
                  ? 'bg-amber-500 text-slate-950 font-black' 
                  : trade.status === 'CANCELLED' 
                    ? 'bg-slate-700 text-slate-400' 
                    : 'bg-emerald-500 text-slate-950'
              }`}>
                {trade.status === 'ESCROW_FUNDING_PENDING' ? '1' : <Check size={14} />}
              </div>
              <span className="font-semibold text-[10px] text-slate-400 uppercase">Lock Crypto</span>
            </div>

            <div className="flex flex-col items-center gap-1.5 z-10 animate-pulse">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono transition-all ${
                trade.status === 'ESCROW_FUNDED' 
                  ? 'bg-blue-500 text-slate-950 font-black' 
                  : ['FIAT_PAID', 'RELEASED'].includes(trade.status) 
                    ? 'bg-emerald-500 text-slate-950' 
                    : 'bg-slate-800 text-slate-500'
              }`}>
                {['FIAT_PAID', 'RELEASED'].includes(trade.status) ? <Check size={14} /> : '2'}
              </div>
              <span className="font-semibold text-[10px] text-slate-400 uppercase">Pay Fiat</span>
            </div>

            <div className="flex flex-col items-center gap-1.5 z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono transition-all ${
                trade.status === 'FIAT_PAID' 
                  ? 'bg-purple-500 text-slate-950 font-black' 
                  : trade.status === 'RELEASED' 
                    ? 'bg-emerald-500 text-slate-950' 
                    : 'bg-slate-800 text-slate-500'
              }`}>
                {trade.status === 'RELEASED' ? <Check size={14} /> : '3'}
              </div>
              <span className="font-semibold text-[10px] text-slate-400 uppercase">Release Lock</span>
            </div>
          </div>

        </div>

        {/* Action Panel based on state & active view perspective */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
          <h3 className="font-bold text-sm text-slate-200 uppercase tracking-widest border-b border-slate-800 pb-2">
            Action Desk — {activeRole}
          </h3>

          {/* ESCROW_FUNDING_PENDING ACTIONS */}
          {trade.status === 'ESCROW_FUNDING_PENDING' && (
            <div className="space-y-4">
              {activeRole === 'SELLER' ? (
                <div className="space-y-4">
                  <div className="bg-amber-950/20 border border-amber-900/60 rounded-xl p-4 flex gap-3 text-xs text-amber-400 leading-relaxed">
                    <Lock size={20} className="flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Awaiting Escrow Deposit</p>
                      <p className="mt-1">
                        You are the seller! To protect the buyer, you must lock **{trade.cryptoAmount} {trade.cryptoType}** in our multi-signature Escrow validation contract. Buyer will only see wire details after contract deposits.
                      </p>
                    </div>
                  </div>

                  <button
                    id="action-fund-escrow"
                    onClick={executeFunding}
                    disabled={fundingInProgress}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm shadow-md"
                  >
                    {fundingInProgress ? (
                      <>
                        <Clock className="animate-spin" size={16} />
                        Broadcasting Lock Contract to Blockchain...
                      </>
                    ) : (
                      `Lock ${trade.cryptoAmount} ${trade.cryptoType} in Escrow`
                    )}
                  </button>
                </div>
              ) : (
                <div className="bg-slate-950 p-6 rounded-xl border border-slate-850 text-center space-y-2">
                  <Clock size={32} className="mx-auto text-slate-500 animate-pulse" />
                  <h4 className="font-bold text-slate-300 text-sm">Waiting for Escrow funding</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Seller **{sellerUser.username}** needs to lock {trade.cryptoAmount} {trade.cryptoType} in the Escrow contract. We will notify you here the microsecond the contract locks.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ESCROW_FUNDED ACTIONS */}
          {trade.status === 'ESCROW_FUNDED' && (
            <div className="space-y-4">
              {activeRole === 'BUYER' ? (
                <div className="space-y-4">
                  <div className="bg-emerald-950/20 border border-emerald-900/50 rounded-xl p-3.5 flex gap-2.5 text-xs text-emerald-400">
                    <Shield size={18} className="flex-shrink-0" />
                    <span>
                      **Protocol Lock Confirmed!** {trade.cryptoAmount} {trade.cryptoType} is verified secured in our secure smart contract. Proceed to pay fiat safely!
                    </span>
                  </div>

                  {/* Wire info instructions */}
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-3 text-xs">
                    <p className="text-slate-400 font-sans tracking-wide uppercase text-[10px] font-bold">Payments wire coordinates ({trade.paymentMethod}):</p>
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-slate-200 font-mono leading-relaxed select-all">
                      {trade.paymentDetails || 'Payment instruction details pending seller release info.'}
                    </div>
                    <p className="text-slate-500 text-[10px]">
                      🚨 IMPORTANT: Transfer exactly **{trade.fiatAmount} {trade.fiatType}**. Write trade reference `{trade.id.substr(0,8)}` in wire comment.
                    </p>
                  </div>

                  {/* Input payment ref and mark complete */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your payment reference (Trans. Reference / Account name)</label>
                      <input
                        id="trade-payment-ref"
                        type="text"
                        placeholder="e.g. Wise Transaction ID: 8947291-WI"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>

                    <button
                      id="action-mark-paid"
                      onClick={executeMarkPaid}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl transition-all cursor-pointer text-sm"
                    >
                      Confirm Fiat Disbursed (Mark Paid)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950 p-6 rounded-xl border border-slate-850 text-center space-y-2">
                  <Clock size={32} className="mx-auto text-slate-500 animate-pulse" />
                  <h4 className="font-bold text-slate-300 text-sm">Awaiting Buyer Wire</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    You have successfully secured the crypto in escrow. Buyer **{buyerUser.username}** has been given your payment coordinates and has been advised to transfer **{trade.fiatAmount} {trade.fiatType}** via {trade.paymentMethod}.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* FIAT_PAID ACTIONS */}
          {trade.status === 'FIAT_PAID' && (
            <div className="space-y-4">
              {activeRole === 'SELLER' ? (
                <div className="space-y-4">
                  <div className="bg-purple-950/20 border border-purple-900/50 rounded-xl p-3.5 flex gap-2 text-xs text-purple-400">
                    <UserCheck size={18} className="flex-shrink-0" />
                    <span>
                      Buyer has marked trade as **PAID!** Double check your banking settlement now.
                    </span>
                  </div>

                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Transferred Sum:</span>
                      <span className="text-emerald-400 font-bold font-mono">{trade.fiatAmount} {trade.fiatType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Reference provided:</span>
                      <span className="text-slate-200 font-semibold font-mono">{trade.paymentDetails}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Receipt Attachment:</span>
                      <span className="text-indigo-400 font-semibold underline cursor-pointer">receipt_settled_P2P.png</span>
                    </div>
                  </div>

                  <div className="bg-amber-950/20 border border-amber-900/50 rounded-xl p-3 flex gap-2 text-[10px] leading-relaxed text-amber-500">
                    <AlertTriangle size={24} className="flex-shrink-0" />
                    <span>
                      **DO NOT RELEASE** unless you can see cleared funds in your wire account. Wise details sometimes take up to 30 mins to settle. Once released, the transaction cannot be retrieved.
                    </span>
                  </div>

                  <button
                    id="action-release-escrow"
                    onClick={executeRelease}
                    disabled={releaseInProgress}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-3.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm shadow animate-pulse"
                  >
                    {releaseInProgress ? (
                      <>
                        <Unlock className="animate-spin" size={16} />
                        Signing Release Smart Contract...
                      </>
                    ) : (
                      'Release Crypto to Buyer Wallet'
                    )}
                  </button>
                </div>
              ) : (
                <div className="bg-slate-950 p-6 rounded-xl border border-slate-850 text-center space-y-2">
                  <Clock size={32} className="mx-auto text-indigo-400 animate-bounce" />
                  <h4 className="font-bold text-indigo-300 text-sm">Crypto Escrow Verifications ongoing</h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                    You have successfully uploaded the settlement receipt. Seller **{sellerUser.username}** is verifying receipt of funds. The moment settlement clears, they will release the {trade.cryptoAmount} {trade.cryptoType}.
                  </p>
                  <p className="text-[10px] text-slate-500 pt-2 font-mono">
                    Escrow ID: {trade.id.toUpperCase()} (0x3ec8...9f42 secured)
                  </p>
                </div>
              )}
            </div>
          )}

          {/* RELEASED (COMPLETED) */}
          {trade.status === 'RELEASED' && (
            <div className="bg-slate-950/50 border border-slate-850 p-6 rounded-xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500">
                <Check size={24} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-emerald-400">Escrow Cycle Completed</h4>
                <p className="text-slate-400 text-xs mt-1">
                  Crypto has been released to Buyer's wallet {trade.txHashRelease ? '(On chain receipt secured)' : ''}
                </p>
              </div>

              {trade.txHashRelease && (
                <div className="bg-slate-950 p-2 text-[10px] border border-slate-900 rounded font-mono text-slate-500 text-left truncate flex justify-between gap-2 overflow-hidden">
                  <span>TXID:</span>
                  <span className="text-slate-400 cursor-pointer">{trade.txHashRelease}</span>
                </div>
              )}

              <div className="text-[11px] text-slate-500">
                Nice trading! Reputation score updated successfully (+1 Positive reviews and completion metric optimized).
              </div>
            </div>
          )}

          {/* DISPUTED ACTIONS */}
          {trade.status === 'DISPUTED' && (
            <div className="space-y-4 font-sans text-xs">
              <div className="bg-red-950/20 border border-red-900/60 rounded-xl p-4 text-red-400 space-y-2">
                <p className="font-bold flex items-center gap-1">
                  <AlertCircle size={16} />
                  Formal Dispute Active
                </p>
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Negotiation has stalled. Our decentralized Escrow protocol has placed locks on all corresponding wallet channels. A professional moderator has been assigned to mediate.
                </p>
              </div>

              {/* simulated actions */}
              <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-2">
                <p className="font-semibold text-slate-400 text-[10px]">P2P DEFI PROTOCOL DISPUTE RESOLVER (demo override):</p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    id="dispute-resolve-buyer"
                    onClick={() => executeDisputeResolution('BUYER')}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2 rounded text-[10px]"
                  >
                    Release to Buyer
                  </button>
                  <button
                    id="dispute-resolve-seller"
                    onClick={() => executeDisputeResolution('SELLER')}
                    className="bg-red-500 hover:bg-red-600 text-slate-950 font-bold py-2 rounded text-[10px]"
                  >
                    Refund Seller
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CANCELLED */}
          {trade.status === 'CANCELLED' && (
            <div className="bg-slate-950/60 border border-slate-850 p-6 rounded-xl text-center text-slate-400 space-y-2">
              <AlertTriangle size={32} className="mx-auto text-slate-500" />
              <h4 className="font-bold text-slate-300 text-sm">Listing Expired / Terminated</h4>
              <p className="text-xs text-slate-500">
                This transaction was cancelled by escrow consent, or automated limits lock-outs.
              </p>
            </div>
          )}

          {/* DISPUTE TRIGGER BUTTON */}
          {['ESCROW_FUNDED', 'FIAT_PAID'].includes(trade.status) && !isDisputeDrawerOpen && (
            <button
              id="open-dispute-trigger"
              onClick={() => setIsDisputeDrawerOpen(true)}
              className="w-full text-slate-500 hover:text-red-400 transition-colors text-xs text-center font-bold font-mono uppercase bg-transparent py-1 cursor-pointer"
            >
              ⚠️ Open Escrow Dispute / Need Moderator
            </button>
          )}

          {/* Dispute Drawer expand */}
          {isDisputeDrawerOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3 bg-slate-950 p-4 border border-slate-850 rounded-xl">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Provide details explaining dispute:</label>
              <textarea
                id="dispute-textarea"
                rows={3}
                placeholder="Buyer marked paid but hasn't received wire / seller refuses to communicate..."
                value={disputeText}
                onChange={(e) => setDisputeText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-red-500 font-sans"
              />
              <div className="flex gap-2">
                <button
                  id="dispute-cancel"
                  onClick={() => setIsDisputeDrawerOpen(false)}
                  className="flex-1 text-slate-400 hover:text-slate-200 text-xs py-2 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="dispute-submit"
                  onClick={executeDispute}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded text-xs cursor-pointer"
                >
                  File Dispute
                </button>
              </div>
            </motion.div>
          )}

        </div>

      </div>

      {/* RIGHT COLUMN: Built-in Live Chat Workspace (Span 2) */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[525px] overflow-hidden shadow-lg relative">
        {/* Chat header info */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <h4 className="font-bold text-xs text-slate-200">Secure Trade Chat</h4>
              <p className="text-[10px] text-slate-500">Impenetrably Encrypted channel</p>
            </div>
          </div>
          <span className="text-[10px] font-mono bg-slate-900 px-2 py-0.5 border border-slate-800 rounded text-slate-400 font-bold uppercase">
            {trade.cryptoType}_ESCROW
          </span>
        </div>

        {/* Messages List Scroller */}
        <div id={`chat-history-${trade.id}`} className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
          
          <div className="text-center pb-2 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
            🛡️ Escrow System Active 🛡️
          </div>

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col max-w-[85%] ${
                m.isSystem
                  ? 'mx-auto w-full max-w-full text-center bg-slate-950/60 border border-slate-850/60 p-3 rounded-xl'
                  : m.senderId === currentUser.id
                    ? 'ml-auto items-end space-y-1'
                    : 'mr-auto items-start space-y-1'
              }`}
            >
              {m.isSystem ? (
                <div className="text-slate-400 font-mono text-[11px] leading-relaxed select-none">
                  {m.text}
                </div>
              ) : (
                <>
                  <span className="text-[10px] text-slate-500 font-bold font-mono tracking-wide">{m.senderName}</span>
                  <div className={`p-3 rounded-2xl text-slate-200 leading-relaxed font-normal ${
                    m.senderId === currentUser.id
                      ? 'bg-indigo-600 rounded-tr-none text-right'
                      : 'bg-slate-950 border border-slate-850 rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                  <span className="text-[9px] text-slate-600 font-mono">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </>
              )}
            </div>
          ))}

          <div ref={chatBottomRef} />
        </div>

        {/* Quick helper tag buttons to speed up trade flow */}
        <div className="bg-slate-950/30 p-2 border-t border-slate-800/60 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none text-[10px]">
          <button
            id="quick-msg-1"
            onClick={() => sendQuickMessage('Hi! I have initiated payments reference right now on Wise.')}
            className="bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-300 font-semibold px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            I Paid
          </button>
          <button
            id="quick-msg-2"
            onClick={() => sendQuickMessage('Please release the escrow, funds have officially arrived in my dashboard.')}
            className="bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-300 font-semibold px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Please Release
          </button>
          <button
            id="quick-msg-3"
            onClick={() => sendQuickMessage('Can you provide alternative settlement details if Wise has limits?')}
            className="bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-300 font-semibold px-2 py-1 rounded-lg transition-colors cursor-pointer"
          >
            Payment Query
          </button>
        </div>

        {/* Message Input area */}
        <form onSubmit={handleSendMessage} className="bg-slate-950 p-3 border-t border-slate-850 flex items-center gap-2">
          <input
            id="chat-message-input"
            type="text"
            placeholder="Type confidential P2P message..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 font-sans text-slate-200"
          />
          <button
            id="send-chat-message-btn"
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 transition-colors p-2 rounded-xl text-white cursor-pointer"
          >
            <Send size={14} />
          </button>
        </form>

      </div>

    </div>
  );
}
