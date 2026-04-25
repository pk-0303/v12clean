import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { collection, query, where, getDocs, setDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ServiceType } from './Home';
import { PaymentModal } from '../components/PaymentModal';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

const TIME_SLOTS = [
  "09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM", "03:30 PM", "05:00 PM"
];

const CAR_TYPES = ["Hatchback", "Sedan", "SUV", "Luxury"];

export default function Booking() {
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get('service') || '';
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  
  // Payment State
  const [showPayment, setShowPayment] = useState(false);
  const [bookingPayload, setBookingPayload] = useState<any>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Form State
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [address, setAddress] = useState(profile?.address || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [carModel, setCarModel] = useState('');
  const [carType, setCarType] = useState('Sedan');

  useEffect(() => {
    async function loadServices() {
      try {
        const querySnapshot = await getDocs(collection(db, 'services'));
        const loaded: ServiceType[] = [];
        querySnapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as ServiceType);
        });
        setServices(loaded);
        if (!serviceId && loaded.length > 0) {
          setServiceId(loaded[0].id);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'services');
      } finally {
        setLoading(false);
      }
    }
    loadServices();
  }, [user]);

  const handleInitialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setError('');

    try {
      const selectedService = services.find(s => s.id === serviceId);
      if (!selectedService) throw new Error("Invalid service");

      const payload = {
        userId: user.uid,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        price: selectedService.price,
        date,
        time,
        address,
        carModel,
        carType,
      };
      
      setBookingPayload(payload);

      const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
      
      if (!rzpKey) {
        // Fallback to our custom modal checkout if the developer hasn't configured Razorpay yet
        setShowPayment(true);
        return;
      }

      const res = await loadRazorpay();
      if (!res) {
        setError('Razorpay SDK failed to load. Are you online?');
        setShowPayment(true); // fallback to custom modal
        return;
      }

      const options = {
        key: rzpKey,
        amount: selectedService.price * 100, // amount in paise
        currency: "INR",
        name: "V12Clean Premium",
        description: selectedService.name,
        handler: async function (response: any) {
           await handlePaymentSuccess(payload, response.razorpay_payment_id);
        },
        prefill: {
          name: profile?.name || user.email?.split('@')[0],
          email: user.email,
          contact: phone || profile?.phone || "9999999999"
        },
        theme: {
          color: "#0f766e" // Teal 700
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.on('payment.failed', function (response: any) {
        setError(response.error.description);
      });
      paymentObject.open();

    } catch (err: any) {
      setError(err.message || "Failed to validate booking details.");
    }
  };

  const handlePaymentSuccess = async (payloadOverride?: any, paymentId?: string) => {
    const payload = payloadOverride || bookingPayload;
    if (!user || !payload) return;
    setSaving(true);
    try {
      // Update user profile if they added new details
      if ((!profile?.phone && phone) || (!profile?.address && address)) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            phone: phone || profile?.phone,
            address: address || profile?.address,
          });
        } catch (e) {
          handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}`);
        }
        await refreshProfile();
      }

      // Create booking
      const newBookingRef = doc(collection(db, 'bookings'));
      try {
        await setDoc(newBookingRef, {
          ...payload,
          status: 'Confirmed', // Skips 'Pending' since it's already paid
          paymentStatus: 'Paid',
          razorpayPaymentId: paymentId || 'mock_payment_id',
          createdAt: serverTimestamp()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.CREATE, 'bookings');
      }

      setShowPayment(false);
      setIsSuccess(true);
      
      // Auto redirect after 3.5 seconds
      setTimeout(() => {
        navigate('/dashboard');
      }, 3500);
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Payment succeeded but booking failed to save. Please contact support.");
      setShowPayment(false);
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  if (loading) return <div className="p-8 text-center text-slate-500 min-h-[calc(100vh-140px)]">Loading...</div>;

  if (isSuccess) {
    return (
      <div className="container mx-auto max-w-2xl py-12 px-4 min-h-[calc(100vh-140px)] flex flex-col items-center justify-center">
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ duration: 0.5, ease: "easeOut" }}
           className="text-center"
        >
          <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(45,212,191,0.4)]">
             <CheckCircle2 className="w-12 h-12 text-teal-600" />
          </div>
          <h2 className="text-4xl font-serif italic text-teal-900 mb-4">Booking Confirmed!</h2>
          <p className="text-slate-600 font-light mb-8 max-w-sm mx-auto">Your detail has been scheduled successfully. You will be redirected to your dashboard shortly.</p>
          <Button onClick={() => navigate('/dashboard')} variant="outline" className="px-8 rounded-full border-teal-200 text-teal-800 bg-teal-50/50 hover:bg-teal-100/50">
            Go to Dashboard Now
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl py-12 px-4 min-h-[calc(100vh-140px)]">
      
      {showPayment && bookingPayload && (
        <PaymentModal 
          amount={bookingPayload.price} 
          onComplete={handlePaymentSuccess} 
          onCancel={() => setShowPayment(false)} 
        />
      )}

      <Card className="backdrop-blur-xl bg-white/70 border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
        <CardHeader>
          <CardTitle className="text-3xl font-serif italic text-teal-900 tracking-tight">Schedule Your Detail</CardTitle>
          <p className="text-slate-500 font-light text-sm">Lock in your time slot below. Payment required to confirm.</p>
        </CardHeader>
        <CardContent>
          {error && <div className="mb-6 p-3 text-sm text-red-600 bg-red-50 rounded-md">{error}</div>}
          
          <form id="booking-form" onSubmit={handleInitialSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Service</label>
              <select 
                value={serviceId} 
                onChange={(e) => setServiceId(e.target.value)}
                className="flex h-12 w-full rounded-full border border-slate-200 bg-white px-5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-all font-light shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                required
              >
                <option value="" disabled>Select a service</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name} - ₹{s.price}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Input 
                  type="date" 
                  min={today}
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Time</label>
                <select 
                  value={time} 
                  onChange={(e) => setTime(e.target.value)}
                  className="flex h-12 w-full rounded-full border border-slate-200 bg-white px-5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-all font-light shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                  required
                >
                  <option value="" disabled>Select time slot</option>
                  {TIME_SLOTS.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Address for Service</label>
              <textarea 
                className="flex min-h-[100px] w-full rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-all font-light shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full address (e.g. 123 Main St, Apt 4B)"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input 
                  type="tel" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  placeholder="Will be saved to profile"
                  required 
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Car Model</label>
                <Input 
                  type="text" 
                  value={carModel} 
                  onChange={(e) => setCarModel(e.target.value)} 
                  placeholder="e.g. Honda City"
                  required 
                />
              </div>
              <div className="space-y-2 md:col-span-1 col-span-2">
                <label className="text-sm font-medium">Car Type</label>
                <div className="flex flex-wrap gap-2">
                  {CAR_TYPES.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) => { e.preventDefault(); setCarType(t); }}
                      className={`px-5 py-2.5 rounded-full border text-sm transition-all duration-300 ${carType === t ? 'bg-teal-700 text-white border-teal-700 shadow-md font-medium' : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-slate-200 font-light shadow-sm'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </form>
        </CardContent>
        <CardFooter>
          <Button type="submit" form="booking-form" className="w-full h-14 text-lg" disabled={saving}>
            Proceed to Payment
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
