import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { collection, query, where, getDocs, doc, updateDoc, orderBy } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface BookingType {
  id: string;
  serviceName: string;
  price: number;
  date: string;
  time: string;
  address: string;
  carModel: string;
  carType: string;
  status: string;
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [bookings, setBookings] = useState<BookingType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'bookings'),
        where('userId', '==', user.uid),
        // order by descending createdat is ideal, but requires composite index usually if combined with where.
        // We'll just fetch and sort client side for simplicity
      );
      const querySnapshot = await getDocs(q);
      const loaded: BookingType[] = [];
      querySnapshot.forEach((docSnap) => {
        loaded.push({ id: docSnap.id, ...docSnap.data() } as BookingType);
      });
      
      // Sort by date descending approx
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
  }, [user]);

  const handleCancel = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      setLoading(true);
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: 'Cancelled'
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `bookings/${bookingId}`);
      }
      await fetchBookings();
    } catch (err) {
      console.error(err);
      alert("Failed to cancel booking");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Confirmed': return 'bg-teal-50 text-teal-700 border border-teal-100';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4 min-h-[calc(100vh-140px)]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">My Dashboard</h1>
        <p className="text-slate-500">Welcome back, {profile?.name || user?.email}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Profile Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600">
              <div>
                <span className="font-medium text-slate-900 block">Email</span>
                {profile?.email}
              </div>
              <div>
                <span className="font-medium text-slate-900 block">Phone</span>
                {profile?.phone || 'Not provided'}
              </div>
              <div>
                <span className="font-medium text-slate-900 block">Default Address</span>
                {profile?.address || 'Not provided'}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-semibold text-slate-900">Your Bookings</h2>
          
          {loading ? (
            <div className="text-slate-500">Loading...</div>
          ) : bookings.length === 0 ? (
            <Card className="border-0 shadow-lg bg-teal-50/50">
              <CardContent className="p-8 text-center text-slate-500">
                You have no bookings yet.
              </CardContent>
            </Card>
          ) : (
            bookings.map(booking => (
              <Card key={booking.id} className="overflow-hidden border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white/80">
                <div className="flex flex-col sm:flex-row border-b border-slate-100 bg-slate-50/50">
                  <div className="p-4 sm:p-6 flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{booking.serviceName}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 space-y-1">
                      <p><strong>Date & Time:</strong> {booking.date} at {booking.time}</p>
                      <p><strong>Vehicle:</strong> {booking.carModel} ({booking.carType})</p>
                      <p><strong>Address:</strong> {booking.address}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 sm:p-6 sm:w-48 flex flex-col justify-center border-t sm:border-t-0 sm:border-l border-slate-100">
                    <div className="text-sm text-slate-500 mb-1 sm:text-center">Total Amount</div>
                    <div className="font-bold text-xl sm:text-center mb-4">â¹{booking.price}</div>
                    
                    {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
                      <Button variant="outline" size="sm" onClick={() => handleCancel(booking.id)}>
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
