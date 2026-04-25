import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { CreditCard, Smartphone, CheckCircle2, ShieldCheck, X } from 'lucide-react';

export function PaymentModal({ 
  amount, 
  onComplete, 
  onCancel 
}: { 
  amount: number, 
  onComplete: () => void, 
  onCancel: () => void 
}) {
  const [method, setMethod] = useState<'upi'|'card'>('upi');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [step, setStep] = useState<'form' | 'otp' | 'processing' | 'success'>('form');

  // Form states
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const handleInitialSubmit = () => {
    setError('');
    if (method === 'upi') {
      if (!upiId.includes('@') || upiId.length < 5) {
        setError('Please enter a valid UPI ID');
        return;
      }
      handleProcessPayment();
    } else {
      if (cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Please enter a valid 16-digit card number');
        return;
      }
      if (expiry.length !== 5) {
        setError('Please enter expiry manually (MM/YY)');
        return;
      }
      if (cvc.length < 3) {
        setError('Please enter valid CVC');
        return;
      }
      setStep('otp'); // go to OTP step
    }
  };

  const handleProcessPayment = () => {
    if (method === 'card' && otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }
    setError('');
    setStep('processing');
    setProcessing(true);
    
    // Simulate secure payment gateway transaction delay
    setTimeout(() => {
      setProcessing(false);
      setSuccess(true);
      setStep('success');
      setTimeout(() => {
        onComplete();
      }, 2000);
    }, 3000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[10000] flex items-center justify-center px-4 bg-slate-900/40 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 10, opacity: 0 }}
        className="w-full max-w-md bg-white/70 backdrop-blur-3xl rounded-[2.5rem] border border-white/80 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden relative"
      >
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-200/50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />
        
        <div className="p-8 pb-6 border-b border-white/60 flex justify-between items-center relative z-10">
          <div>
            <h2 className="text-2xl font-serif font-medium text-slate-900">Secure Checkout</h2>
            <p className="text-sm font-light text-slate-500 flex items-center gap-1 mt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> V12Clean Encrypted
            </p>
          </div>
          {step === 'form' && (
            <button onClick={onCancel} className="p-2 bg-white/50 hover:bg-white/80 rounded-full text-slate-500 transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-8 relative z-10">
          <AnimatePresence mode="wait">
            {step === 'success' ? (
              <motion.div 
                key="success"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="py-12 flex flex-col items-center text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", bounce: 0.5 }}
                >
                  <CheckCircle2 className="w-20 h-20 text-teal-500 mb-6 drop-shadow-md" strokeWidth={1.5} />
                </motion.div>
                <h3 className="text-2xl font-serif text-slate-900 mb-2">Payment Successful</h3>
                <p className="text-slate-500 font-light">Your transaction of ₹{amount} is complete.</p>
              </motion.div>
            ) : step === 'processing' ? (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-16 flex flex-col items-center relative"
              >
                {/* Liquid Processing bubbles */}
                <div className="relative w-24 h-24 mb-6 flex justify-center items-center">
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1], rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute w-full h-full rounded-full border-4 border-dashed border-teal-200"
                  />
                  <div className="absolute inset-2 bg-gradient-to-tr from-cyan-400 to-teal-300 rounded-full opacity-20 blur-md animate-pulse" />
                  <motion.div 
                    animate={{ scale: [0.8, 1.1, 0.8] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-12 h-12 bg-white rounded-full shadow-[0_4px_15px_rgba(13,148,136,0.3)] border border-teal-100 flex items-center justify-center text-teal-600 font-bold tracking-tighter"
                  >
                    ₹
                  </motion.div>
                </div>
                <h3 className="text-xl font-medium text-slate-900 mb-1 tracking-tight">Processing Payment</h3>
                <p className="text-sm font-light text-slate-500">Please do not close this window...</p>
              </motion.div>
            ) : step === 'otp' ? (
              <motion.div 
                key="otp"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="py-4"
              >
                <h3 className="text-lg font-medium text-slate-900 mb-4 tracking-tight">Verify via OTP</h3>
                <p className="text-sm text-slate-500 mb-6 font-light">
                  An OTP has been sent to your registered mobile number ending with **** {error ? <span className="text-red-500">{error}</span> : ''}
                </p>
                <Input 
                   type="text" 
                   maxLength={6} 
                   placeholder="Enter 6-digit OTP" 
                   value={otp}
                   onChange={(e) => setOtp(e.target.value)}
                   className="bg-white/80 text-center tracking-[0.5em] text-lg font-medium h-14 mb-8" 
                />
                <Button variant="default" size="lg" className="w-full h-14" onClick={handleProcessPayment}>
                  Verify & Pay
                </Button>
                <button className="w-full mt-4 text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors" onClick={() => setStep('form')}>
                   Go Back
                </button>
              </motion.div>
            ) : (
              <motion.div 
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <div className="flex bg-white/50 backdrop-blur-md p-1.5 rounded-2xl mb-6 border border-white">
                  <button 
                    onClick={() => { setMethod('upi'); setError(''); }}
                    className={`flex-1 py-3 text-sm font-medium rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${method === 'upi' ? 'bg-white shadow-sm text-teal-800' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    <Smartphone className="w-4 h-4" /> UPI Apps
                  </button>
                  <button 
                    onClick={() => { setMethod('card'); setError(''); }}
                    className={`flex-1 py-3 text-sm font-medium rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${method === 'card' ? 'bg-white shadow-sm text-teal-800' : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    <CreditCard className="w-4 h-4" /> Card
                  </button>
                </div>

                {error && <div className="mb-4 text-xs font-medium text-red-500 bg-red-50/50 p-2 rounded-lg border border-red-100">{error}</div>}

                <div className="min-h-[140px]">
                  <AnimatePresence mode="wait">
                    {method === 'upi' ? (
                      <motion.div key="upi" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                        <label className="text-sm font-medium text-slate-700 block mb-2">Enter UPI ID</label>
                        <Input 
                          placeholder="example@oksbi" 
                          className="bg-white/80" 
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                        />
                        <p className="text-xs text-slate-500 mt-3 font-light">A payment request will be sent to your UPI app.</p>
                      </motion.div>
                    ) : (
                      <motion.div key="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
                        <div>
                          <label className="text-sm font-medium text-slate-700 block mb-2">Card Details</label>
                          <Input 
                            placeholder="0000 0000 0000 0000" 
                            className="bg-white/80 font-mono tracking-wider" 
                            value={cardNumber}
                            maxLength={19}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <Input 
                            placeholder="MM/YY" 
                            className="bg-white/80" 
                            maxLength={5}
                            value={expiry}
                            onChange={(e) => {
                              let v = e.target.value.replace(/[^0-9]/g, '');
                              if (v.length >= 2) v = v.slice(0,2) + '/' + v.slice(2);
                              setExpiry(v);
                            }}
                          />
                          <Input 
                            placeholder="CVC" 
                            type="password" 
                            maxLength={3} 
                            className="bg-white/80" 
                            value={cvc}
                            onChange={(e) => setCvc(e.target.value.replace(/[^0-9]/g, ''))}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mt-8">
                  <div className="flex justify-between items-end mb-4 px-2">
                    <span className="text-slate-500 font-light">Total to pay</span>
                    <span className="text-3xl font-light text-slate-900 tracking-tighter">₹{amount}</span>
                  </div>
                  <Button variant="default" size="lg" className="w-full h-14" onClick={handleInitialSubmit}>
                    Pay Securely
                  </Button>
                  <p className="text-center text-xs text-slate-400 mt-4 font-light">
                    Protected by AES-256 bank grade security.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
