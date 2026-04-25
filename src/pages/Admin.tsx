import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { collection, query, getDocs, doc, updateDoc } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { motion } from 'motion/react';
import { Check, X, ShieldAlert, BadgeCheck } from 'lucide-react';

interface BookingType {
  id: string;
  userId: string;
  serviceName: string;
  price: number;
  date: string;
  time: string;
  address: string;
  carModel: string;
  carType: string;
  status: string;
  paymentStatus?: string;
}

export default function Admin() {
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const q = query(collection(db, 'bookings'));
      const querySnapshot = await getDocs(q);
      const loaded: BookingType[] = [];
      querySnapshot.forEach((docSnap) => {
        loaded.push({ id: docSnap.id, ...docSnap.data() } as BookingType);
      });
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setBookings(loaded);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    try {
      setActionLoading(bookingId);
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: newStatus
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `bookings/${bookingId}`);
      }
      await fetchBookings();
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-amber-400/20 text-amber-700 border border-amber-400/30';
      case 'Confirmed': return 'bg-teal-400/20 text-teal-800 border border-teal-400/30 shadow-[0_0_15px_rgba(45,212,191,0.3)]';
      case 'Completed': return 'bg-emerald-400/20 text-emerald-800 border border-emerald-400/30';
      case 'Cancelled': return 'bg-red-400/20 text-red-800 border border-red-400/30';
      default: return 'bg-slate-400/20 text-slate-800';
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[calc(100vh-140px)]">
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="w-16 h-16 rounded-full bg-teal-400/40 blur-xl absolute"
      />
      <div className="relative z-10 text-teal-800 font-medium">Syncing Data...</div>
    </div>
  );

  const pendingCount = bookings.filter(b => b.status === 'Pending').length;
  const completedCount = bookings.filter(b => b.status === 'Completed').length;
  const totalRevenue = bookings.filter(b => b.status === 'Completed').reduce((acc, curr) => acc + curr.price, 0);

  return (
    <div className="container mx-auto max-w-6xl py-12 px-4 min-h-[calc(100vh-140px)] relative z-10 font-sans">
      
      <div className="mb-12 text-center md:text-left">
        <h1 className="text-4xl lg:text-5xl font-serif italic text-teal-900 tracking-tight mb-2 opacity-90">Control Center</h1>
        <p className="text-teal-800/60 font-light">Manage and route incoming wash requests</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <motion.div whileHover={{ y: -5 }}>
          <Card className="backdrop-blur-[40px] bg-white/40 border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
            <CardContent className="p-8">
              <div className="w-12 h-12 bg-amber-100/50 rounded-2xl flex items-center justify-center mb-4 border border-amber-200/50">
                <ShieldAlert className="text-amber-600 w-6 h-6" />
              </div>
              <div className="text-sm font-medium text-slate-500 mb-1">Awaiting Action</div>
              <div className="text-4xl font-light text-slate-800">{pendingCount}</div>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div whileHover={{ y: -5 }}>
          <Card className="backdrop-blur-[40px] bg-white/40 border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
            <CardContent className="p-8">
              <div className="w-12 h-12 bg-emerald-100/50 rounded-2xl flex items-center justify-center mb-4 border border-emerald-200/50">
                <BadgeCheck className="text-emerald-600 w-6 h-6" />
              </div>
              <div className="text-sm font-medium text-slate-500 mb-1">Washes Completed</div>
              <div className="text-4xl font-light text-slate-800">{completedCount}</div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }}>
          <Card className="backdrop-blur-[40px] bg-gradient-to-br from-teal-500/80 to-cyan-600/80 border border-teal-300/30 shadow-[0_8px_32px_rgba(13,148,136,0.3)]">
            <CardContent className="p-8 text-white">
              <div className="text-sm font-medium text-teal-100 mb-6">Total Revenue</div>
              <div className="text-5xl font-light tracking-tighter">â¹{totalRevenue}</div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Card className="backdrop-blur-[20px] bg-white/30 border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden rounded-[2.5rem]">
        <CardHeader className="bg-white/40 border-b border-white/30 p-8">
          <CardTitle className="font-serif italic text-3xl opacity-90">Live Schedule</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 uppercase bg-black/5">
              <tr>
                <th className="px-8 py-5 font-semibold tracking-wider">Date & Time</th>
                <th className="px-8 py-5 font-semibold tracking-wider">Customer ID</th>
                <th className="px-8 py-5 font-semibold tracking-wider">Service</th>
                <th className="px-8 py-5 font-semibold tracking-wider">Vehicle</th>
                <th className="px-8 py-5 font-semibold tracking-wider">Status</th>
                <th className="px-8 py-5 font-semibold tracking-wider">Payment</th>
                <th className="px-8 py-5 font-semibold tracking-wider text-right">Liquidity Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/20">
              {bookings.map((booking, i) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={booking.id} 
                  className="hover:bg-white/40 transition-colors duration-300"
                >
                  <td className="px-8 py-6 whitespace-nowrap">
                    <div className="font-medium text-slate-800 text-base">{booking.date}</div>
                    <div className="text-slate-500 font-light">{booking.time}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="truncate w-24 text-slate-400 font-mono text-xs" title={booking.userId}>{booking.userId}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-medium text-slate-800">{booking.serviceName}</div>
                    <div className="text-teal-700 font-semibold">â¹{booking.price}</div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="font-medium">{booking.carModel}</div>
                    <div className="text-slate-500 font-light text-xs">({booking.carType})</div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 text-xs font-medium rounded-full inline-flex backdrop-blur-md ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                     {booking.paymentStatus === 'Paid' ? (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-teal-100/50 text-teal-800 border border-teal-200 shadow-sm flex items-center justify-center gap-1 w-fit">
                          <Check className="w-3 h-3" /> Paid
                        </span>
                     ) : (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100/50 text-slate-600 border border-slate-200">
                          Unpaid
                        </span>
                     )}
                  </td>
                  <td className="px-8 py-6 text-right space-x-2 whitespace-nowrap">
                    {booking.status === 'Pending' && (
                      <>
                        <Button 
                          variant="glass" 
                          size="sm" 
                          onClick={() => handleUpdateStatus(booking.id, 'Confirmed')}
                          disabled={actionLoading === booking.id}
                          className="bg-teal-500/10 text-teal-700 border-teal-500/20 hover:bg-teal-500/20"
                        >
                          {actionLoading === booking.id ? '...' : <Check className="w-4 h-4 mr-1"/>} Accept
                        </Button>
                        <Button 
                          variant="glass" 
                          size="sm" 
                          onClick={() => handleUpdateStatus(booking.id, 'Cancelled')}
                          disabled={actionLoading === booking.id}
                          className="bg-red-500/10 text-red-700 border-red-500/20 hover:bg-red-500/20 px-3"
                        >
                          <X className="w-4 h-4"/>
                        </Button>
                      </>
                    )}
                    {booking.status === 'Confirmed' && (
                      <Button 
                        variant="default" 
                        size="sm" 
                        onClick={() => handleUpdateStatus(booking.id, 'Completed')}
                        disabled={actionLoading === booking.id}
                      >
                        Mark Completed
                      </Button>
                    )}
                    {booking.status === 'Completed' && (
                      <span className="text-emerald-600/50 text-sm font-medium italic">Fulfilled</span>
                    )}
                    {booking.status === 'Cancelled' && (
                      <span className="text-red-500/50 text-sm font-medium italic">Void</span>
                    )}
                  </td>
                </motion.tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-slate-500 font-light">No active jobs in the queue.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
