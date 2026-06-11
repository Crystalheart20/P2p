import React, { useState } from 'react';
import { Shield, ArrowRight, Wallet, Landmark, Lock, Unlock, HelpCircle, FileCheck, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function EscrowVisualizer() {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      id: 1,
      title: '1. Crypto Locked in Escrow',
      description: 'The Seller deposits and secures their crypto assets into a multi-signature Escrow Smart Contract. The assets are locked, and cannot be withdrawn by either party until conditions are met.',
      flowHighlight: 'seller-contract',
      tips: 'Seller initiates this to guarantee they possess the assets they sell.'
    },
    {
      id: 2,
      title: '2. Direct Fiat Payment',
      description: 'The Buyer makes a payment directly to the Seller’s private banking or wire accounts (e.g. Wise, Revolut). Crucially, fiat currency NEVER passes through the app or any crypto smart contracts.',
      flowHighlight: 'buyer-seller-fiat',
      tips: 'Always include the precise reference tag provided in the trade details.'
    },
    {
      id: 3,
      title: '3. Secure Release Action',
      description: 'Once the Seller verifies that the fiat funds have cleared and settled in their bank account, they click release. The smart contract instantly unlocks and signs the crypto to the Buyer’s wallet.',
      flowHighlight: 'contract-buyer',
      tips: 'This action is irreversible. Never release unless you confirm actual bank settlement.'
    },
    {
      id: 4,
      title: '4. Dispute Arbitration',
      description: 'If there’s an issue (e.g. buyer pays but seller doesn’t release), either party can file a dispute. An independent, neutral moderator reviews cryptographic payment proofs and issues a final smart signature.',
      flowHighlight: 'moderator-contract',
      tips: 'Our secure system acts as an impartial escrow agent keeping trades honest.'
    }
  ];

  return (
    <div id="escrow-visualizer" className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Shield className="text-indigo-400" size={24} />
            How Escrow Protection Works
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            Understanding the atomic flows between decentralized escrow contracts, bank transfers, and buyer/seller dynamics.
          </p>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 text-xs self-start">
          {steps.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveStep(s.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
                activeStep === s.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Step {s.id}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Workspace Canvas */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-8 min-h-[300px] flex flex-col justify-between overflow-hidden">
        {/* Background grid markings */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-10" />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">
          
          {/* SELLER NODE */}
          <div className="flex flex-col items-center">
            <div className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center w-36 h-36 relative ${
              activeStep === 1 || activeStep === 2
                ? 'border-indigo-500 bg-indigo-950/20 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                : 'border-slate-800 bg-slate-900 text-slate-400'
            }`}>
              <Wallet size={36} className="mb-2" />
              <span className="text-xs font-bold font-sans">Seller Wallet</span>
              <span className="text-[10px] text-slate-500 mt-1 font-mono">Locks Crypto</span>
              
              {activeStep === 1 && (
                <div className="absolute -top-3 bg-indigo-500 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono animate-bounce">
                  SENDS CRYPTO
                </div>
              )}
            </div>
          </div>

          {/* ESCROW SMART CONTRACT (CENTER) */}
          <div className="flex flex-col items-center">
            <div className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center w-40 h-40 relative ${
              activeStep === 1 || activeStep === 3 || activeStep === 4
                ? 'border-emerald-500 bg-emerald-950/20 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                : 'border-slate-800 bg-slate-900 text-slate-400'
            }`}>
              {activeStep === 3 ? (
                <Unlock size={44} className="mb-2 text-emerald-400 animate-pulse" />
              ) : (
                <Lock size={44} className="mb-2 text-indigo-400" />
              )}
              <span className="text-xs font-bold font-sans text-center">Escrow Smart Contract</span>
              <span className="text-[10px] text-slate-500 mt-1 font-mono">0x3ec8...9f42</span>
              
              {activeStep === 1 && (
                <div className="absolute -bottom-3 bg-emerald-500 text-slate-950 text-[9px] font-bold px-2.5 py-0.5 rounded-full font-mono">
                  ASSETS SECURED🔒
                </div>
              )}
              {activeStep === 3 && (
                <div className="absolute -bottom-3 bg-emerald-500 text-slate-950 text-[9px] font-bold px-2.5 py-0.5 rounded-full font-mono">
                  RELEASING CRYPTO🔓
                </div>
              )}
              {activeStep === 4 && (
                <div className="absolute -top-3 bg-amber-500 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono">
                  DISPUTING TRADE
                </div>
              )}
            </div>
          </div>

          {/* BUYER NODE */}
          <div className="flex flex-col items-center">
            <div className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center w-36 h-36 relative ${
              activeStep === 3
                ? 'border-indigo-500 bg-indigo-950/20 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                : 'border-slate-800 bg-slate-900 text-slate-400'
            }`}>
              <Wallet size={36} className="mb-2" />
              <span className="text-xs font-bold font-sans">Buyer Wallet</span>
              <span className="text-[10px] text-slate-500 mt-1 font-mono">Receives Crypto</span>

              {activeStep === 3 && (
                <div className="absolute -top-3 bg-emerald-500 text-slate-950 text-[9px] font-bold px-2 py-0.5 rounded-full font-mono animate-pulse">
                  WALLET DEPOSITE
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Dynamic Connecting Lines & Flow Directions */}
        <div className="mt-8 pt-6 border-t border-slate-900 flex justify-center text-xs relative z-10">
          {/* Step 1 Flow: Seller to Contract Crypto */}
          {activeStep === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-indigo-400">
              <span className="font-semibold">Seller locks crypto in Multi-Sig Address</span>
              <ArrowRight size={14} className="animate-ping" />
              <span className="bg-slate-900 border border-slate-800 px-2 py-0.5 rounded font-mono text-[10px]">USDT Locked</span>
            </motion.div>
          )}

          {/* Step 2 Flow: Buyer paying Seller directly with Fiat */}
          {activeStep === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-indigo-400">
              <Landmark size={14} className="text-teal-400" />
              <span className="font-semibold text-teal-400">Buyer transfers FIAT direct of bank channels</span>
              <ArrowRight size={14} className="text-teal-400 animate-pulse" />
              <span className="bg-slate-900 border border-teal-950 text-teal-400 px-2 py-0.5 rounded font-mono text-[10px]">Bank/Revolut</span>
            </motion.div>
          )}

          {/* Step 3 Flow: Contract releasing to Buyer */}
          {activeStep === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-emerald-400">
              <span className="font-semibold">Seller confirms fiat arrival</span>
              <ArrowRight size={14} className="animate-ping" />
              <span className="font-bold text-emerald-400">Smart contract releases USDT directly to Buyer</span>
            </motion.div>
          )}

          {/* Step 4 Flow: Moderator reviewing and releasing */}
          {activeStep === 4 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-amber-400">
              <Shield size={14} className="text-amber-400" />
              <span className="font-semibold">Independent arbitration assesses bank receipts</span>
              <ArrowRight size={14} className="animate-pulse" />
              <span className="font-bold">Manual smart contract override signature</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Step Description Card */}
      <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl">
        <h3 className="font-sans font-bold text-base text-slate-100 flex items-center gap-2">
          <CheckCircle2 className="text-emerald-400" size={18} />
          {steps[activeStep - 1].title}
        </h3>
        <p className="text-slate-400 text-sm mt-2 leading-relaxed">
          {steps[activeStep - 1].description}
        </p>
        <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-xs text-slate-500">
          <div className="flex items-center gap-1.5 text-indigo-400 font-medium">
            <HelpCircle size={14} />
            <span>Developer Tip:</span>
            <span className="text-slate-400 font-normal">{steps[activeStep - 1].tips}</span>
          </div>
          <span className="text-[10px] font-mono select-none text-slate-600">P2P_MODULE_SECURE</span>
        </div>
      </div>
    </div>
  );
}
