import React, { useState } from 'react';
import { Shield, CheckCircle, Upload, AlertCircle, Camera, Award, RefreshCw, FileText, Lock } from 'lucide-react';
import { UserProfile, KYCStatus } from '../types';
import { motion } from 'motion/react';

interface Props {
  user: UserProfile;
  onVerificationComplete: (updatedUser: UserProfile) => void;
}

export default function IdentityVerification({ user, onVerificationComplete }: Props) {
  const [step, setStep] = useState<number>(user.kycStatus === 'VERIFIED' ? 4 : 1);
  const [docType, setDocType] = useState<'Passport' | 'National ID' | 'Drivers License'>('Passport');
  const [docNumber, setDocNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [fileUploaded, setFileUploaded] = useState(false);
  const [selfieStage, setSelfieStage] = useState<'IDLE' | 'SCANNING' | 'DONE'>('IDLE');
  const [kycProcessing, setKycProcessing] = useState(false);
  const [ocrData, setOcrData] = useState<any>(null);

  const startUpload = () => {
    if (!fullName || !docNumber) {
      alert('Please fill in your full name and document number');
      return;
    }
    setIsUploading(true);
    // Simulate OCR OCR
    setTimeout(() => {
      setIsUploading(false);
      setFileUploaded(true);
      setOcrData({
        scannedName: fullName.toUpperCase(),
        scannedNum: docNumber.toUpperCase(),
        matchRate: 98.4,
        expiryDate: '2031-11-20',
      });
      setStep(2);
    }, 2000);
  };

  const startSelfieScan = () => {
    setSelfieStage('SCANNING');
    setTimeout(() => {
      setSelfieStage('DONE');
      setStep(3);
    }, 3000);
  };

  const submitKycForAnalysis = () => {
    setKycProcessing(true);
    setTimeout(() => {
      setKycProcessing(false);
      const updatedUser: UserProfile = {
        ...user,
        kycStatus: 'VERIFIED',
        kycDetails: {
          fullName,
          documentType: docType,
          documentNumber: docNumber,
          submittedAt: new Date().toISOString(),
          selfieVerified: true,
        },
      };
      onVerificationComplete(updatedUser);
      setStep(4);
    }, 3500);
  };

  const resetKyc = () => {
    setStep(1);
    setDocNumber('');
    setFullName('');
    setFileUploaded(false);
    setSelfieStage('IDLE');
    setOcrData(null);
  };

  return (
    <div id="kyc-container" className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden text-slate-100">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-indigo-600 px-6 py-6 text-white relative">
        <div className="absolute right-6 top-6 opacity-10">
          <Shield size={100} />
        </div>
        <div className="flex items-center gap-3">
          <Shield className="text-emerald-300" size={28} />
          <h2 className="text-xl font-bold font-sans">Identity Verification (KYC)</h2>
        </div>
        <p className="text-sm text-emerald-100 mt-2 max-w-sm">
          To comply with international financial crime regimes, trade limit locks are lifted upon completing this automated check.
        </p>

        {/* Steps Tracker */}
        {step < 4 && (
          <div className="flex items-center gap-2 mt-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex-1 flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-colors duration-300 ${
                    step >= s ? 'bg-white text-emerald-700' : 'bg-white/20 text-white/60'
                  }`}
                >
                  {s}
                </div>
                <div className={`h-1 flex-1 rounded-full ${step > s ? 'bg-white' : 'bg-white/20'}`} />
              </div>
            ))}
            <div className="flex-none text-xs font-semibold font-mono tracking-wider opacity-90">
              STEP {step} OF 3
            </div>
          </div>
        )}
      </div>

      <div className="p-6">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div>
              <h3 className="text-lg font-bold">1. Document Information</h3>
              <p className="text-slate-400 text-xs">Enter exact legal details as shown on your identification document.</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Passport', 'National ID', 'Drivers License'] as const).map((t) => (
                <button
                  key={t}
                  id={`btn-doc-${t.replace(' ', '')}`}
                  type="button"
                  onClick={() => setDocType(t)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    docType === t
                      ? 'border-emerald-500 bg-emerald-950/20 text-emerald-400'
                      : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                  }`}
                >
                  <FileText size={18} />
                  {t}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Legal Full Name</label>
                <input
                  id="kyc-fullname"
                  type="text"
                  placeholder="e.g. HAMMED OLAOYE"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 font-sans tracking-wide"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">{docType} Number</label>
                <input
                  id="kyc-doc-number"
                  type="text"
                  placeholder="e.g. A9388271B"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 font-mono tracking-wide"
                />
              </div>

              {/* Upload simulation */}
              <div className="border-2 border-dashed border-slate-800 rounded-xl p-6 text-center hover:border-emerald-500/50 transition-colors bg-slate-950/20">
                <input
                  id="kyc-file-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={startUpload}
                  disabled={isUploading}
                />
                <label htmlFor="kyc-file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                  <Upload className="text-slate-400 animate-pulse" size={32} />
                  <span className="text-sm font-semibold">Upload scan or photo of {docType}</span>
                  <span className="text-xs text-slate-500">Supports PDF, PNG, JPG up to 10MB</span>
                </label>
              </div>
            </div>

            <button
              id="kyc-submit-doc-info"
              onClick={startUpload}
              disabled={isUploading || !fullName || !docNumber}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-3.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  Running Secure OCR Analysis...
                </>
              ) : (
                'Process Document Details'
              )}
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-bold">2. Biometric Facial Verification</h3>
              <p className="text-slate-400 text-xs mt-1">
                We compare details from your scanned document with a quick biometric video snapshot of your face.
              </p>
            </div>

            <div className="relative w-64 h-64 mx-auto bg-slate-950 rounded-full border-4 border-slate-800 overflow-hidden flex items-center justify-center shadow-lg">
              {selfieStage === 'IDLE' && (
                <div className="flex flex-col items-center gap-2 p-6 text-center">
                  <Camera className="text-indigo-400" size={40} />
                  <span className="text-xs text-slate-400">Position your face inside this circle under normal lighting.</span>
                </div>
              )}

              {selfieStage === 'SCANNING' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-950/20">
                  <div className="w-52 h-52 rounded-full border border-dashed border-emerald-500 animate-spin absolute" />
                  <motion.div
                    animate={{ y: [-60, 60, -60] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                    className="w-48 h-[2px] bg-emerald-500/80 shadow-[0_0_15px_#10b981] absolute"
                  />
                  <span className="text-xs font-mono text-emerald-400 font-bold mt-2 animate-pulse absolute bottom-12">
                    MAPPING LANDMARKS...
                  </span>
                </div>
              )}

              {selfieStage === 'DONE' && (
                <div className="flex flex-col items-center gap-2 text-center text-emerald-400">
                  <CheckCircle size={48} className="text-emerald-500 animate-bounce" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider">Face Authenticated</span>
                  <span className="text-[10px] text-slate-500">Biometric Match Rate: 99.1%</span>
                </div>
              )}
            </div>

            {selfieStage === 'IDLE' ? (
              <button
                id="kyc-start-camera"
                onClick={startSelfieScan}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Camera size={18} />
                Activate Web Camera / Start Check
              </button>
            ) : selfieStage === 'SCANNING' ? (
              <button disabled className="w-full bg-slate-800 text-slate-500 font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2">
                <RefreshCw className="animate-spin" size={18} />
                Scanning biometrics... Keep steady
              </button>
            ) : (
              <button
                id="kyc-biometric-next"
                onClick={() => setStep(3)}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl transition-all cursor-pointer text-center font-sans tracking-wide"
              >
                Continue to Final Verification
              </button>
            )}
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-bold">3. Final Verification Review</h3>
              <p className="text-slate-400 text-xs">Confirm your package details and push to fully automated escrow verification networks.</p>
            </div>

            <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">FULL NAME:</span>
                <span className="text-slate-200 font-semibold">{fullName.toUpperCase()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">DOCUMENT TYPE:</span>
                <span className="text-slate-200 font-semibold">{docType.toUpperCase()}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">DOCUMENT NUMBER:</span>
                <span className="text-teal-400 font-semibold">{docNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-500">BIOMETRICS STAGING:</span>
                <span className="text-emerald-400 font-bold">PASSED (99.1%)</span>
              </div>
              <div className="flex justify-between pb-1">
                <span className="text-slate-500">ESCROW ENROLLMENT:</span>
                <span className="text-slate-200 font-semibold">AUTOMATED SECURE PORT</span>
              </div>
            </div>

            <div className="flex gap-2 text-xs text-amber-400/90 bg-amber-950/20 border border-amber-900/50 p-3 rounded-lg">
              <AlertCircle size={28} className="flex-shrink-0" />
              <span>
                By completing this submission, you authorize the secure multi-signature escrow protocol to associate your verified tag with your on-chain trades. Your data is encrypted end-to-end.
              </span>
            </div>

            <div className="flex gap-3">
              <button
                id="kyc-back-btn"
                onClick={resetKyc}
                className="flex-1 bg-slate-950 hover:bg-slate-805 border border-slate-800 text-slate-300 font-bold py-3.5 px-4 rounded-xl transition-all cursor-pointer text-sm"
              >
                Start Over
              </button>
              <button
                id="kyc-trigger-final"
                onClick={submitKycForAnalysis}
                disabled={kycProcessing}
                className="flex-[2] bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-sm"
              >
                {kycProcessing ? (
                  <>
                    <RefreshCw className="animate-spin" size={16} />
                    Securing KYC Network...
                  </>
                ) : (
                  'Authorize Escrow Tagging'
                )}
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6 space-y-4">
            <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border-2 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <Award size={48} />
            </div>

            <div>
              <h3 className="text-2xl font-bold font-sans text-emerald-400">Verifiably Authenticated</h3>
              <p className="text-slate-400 text-sm mt-1">Identity Tag: KYC-LEVEL-2-SECURE</p>
            </div>

            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl max-w-sm mx-auto text-xs space-y-3">
              <p className="text-slate-300">
                Congratulations, **{user.kycDetails?.fullName || fullName}**. Your account has been securely verified using our on-chain automated Identity service.
              </p>
              <div className="flex flex-wrap gap-2 justify-center pt-2">
                <span className="bg-emerald-950/30 text-emerald-400 border border-emerald-900 px-2 py-1 rounded text-[10px] font-mono">
                  Daily Limit: $100,000 USD
                </span>
                <span className="bg-emerald-950/30 text-emerald-400 border border-emerald-900 px-2 py-1 rounded text-[10px] font-mono">
                  Escrow Fee: 0% (Promo)
                </span>
                <span className="bg-indigo-950/30 text-indigo-400 border border-indigo-900 px-2 py-1 rounded text-[10px] font-mono">
                  Locked Badges: KYC TRUSTED
                </span>
              </div>
            </div>

            <div className="flex gap-2 justify-center max-w-sm mx-auto pt-4">
              <button
                id="kyc-reset"
                onClick={resetKyc}
                className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 mx-auto"
              >
                <Lock size={12} />
                Need to re-submit or simulate other identity?
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
