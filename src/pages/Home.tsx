import { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Sparkles, Droplets, CarFront, CheckCircle2, ChevronRight, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';

export interface ServiceType {
  id: string;
  name: string;
  price: number;
  description: string;
  duration: string;
}

const DEFAULT_SERVICES: ServiceType[] = [
  {
    id: 'test-service-1',
    name: 'Test Service (Rs 1)',
    price: 1,
    description: 'Testing service for Rs 1 checkout flow.',
    duration: '5 mins'
  },
  {
    id: 'basic-wash',
    name: 'Exterior Wash',
    price: 499,
    description: 'Complete exterior foam wash, tire dressing, and glass cleaning.',
    duration: '45 mins'
  },
  {
    id: 'interior-clean',
    name: 'Interior Cleaning',
    price: 799,
    description: 'Deep vacuuming, dashboard polishing, and glass cleaning from inside.',
    duration: '60 mins'
  },
  {
    id: 'full-detail',
    name: 'Full Car Detailing',
    price: 1499,
    description: 'Exterior wash + Interior deep clean + Wax polishing + Odor removal.',
    duration: '120 mins'
  }
];

export default function Home() {
  const [services, setServices] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  useEffect(() => {
    async function loadServices() {
      try {
        const querySnapshot = await getDocs(collection(db, 'services'));
        if (querySnapshot.empty) {
          if (profile?.isAdmin || user?.email === 'pushkarkadu03@gmail.com') {
            const loaded: ServiceType[] = [];
            for (const svc of DEFAULT_SERVICES) {
              const { id, ...serviceData } = svc;
              await setDoc(doc(db, 'services', id), serviceData);
              loaded.push(svc);
            }
            setServices(loaded);
          } else {
            setServices(DEFAULT_SERVICES);
          }
        } else {
          const loaded: ServiceType[] = [];
          
          let hasTestService = false;
          querySnapshot.forEach((docSnap) => {
            if (docSnap.id === 'test-service-1') hasTestService = true;
            loaded.push({ id: docSnap.id, ...docSnap.data() } as ServiceType);
          });
          
          if (!hasTestService) {
             const testService = DEFAULT_SERVICES.find(s => s.id === 'test-service-1');
             if (testService) {
                loaded.unshift(testService);
             }
             if (profile?.isAdmin || user?.email === 'pushkarkadu03@gmail.com') {
                 const { id, ...serviceData } = testService!;
                 try {
                   await setDoc(doc(db, 'services', id), serviceData);
                 } catch (e) {
                   handleFirestoreError(e, OperationType.WRITE, `services/${id}`);
                 }
             }
          }
          
          setServices(loaded);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'services');
      } finally {
        setLoading(false);
      }
    }
    loadServices();
  }, [user, profile]);

  const handleBook = (serviceId: string) => {
    navigate(`/booking?service=${serviceId}`);
  };

  const getIcon = (id: string, className = "h-8 w-8") => {
    if (id === 'basic-wash') return <Droplets className={`text-cyan-500 mb-6 ${className}`} strokeWidth={1.5} />;
    if (id === 'interior-clean') return <Sparkles className={`text-teal-500 mb-6 ${className}`} strokeWidth={1.5} />;
    return <CarFront className={`text-slate-800 mb-6 ${className}`} strokeWidth={1.5} />;
  }

  return (
    <div className="flex flex-col bg-[#FAFAFA]">
      {/* Hero Section */}
      <section className="relative pt-12 pb-24 md:pt-24 lg:pt-32 lg:pb-32 px-4 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-teal-100/50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-cyan-100/40 rounded-full blur-3xl -z-10 -translate-x-1/3 translate-y-1/3" />

        <div className="container mx-auto max-w-6xl flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="flex-1 text-center lg:text-left z-10 pt-16 lg:pt-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm border border-slate-100 mb-8 mt-4 md:mt-0">
                <span className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-current"/>
                  <Star className="w-4 h-4 fill-current"/>
                  <Star className="w-4 h-4 fill-current"/>
                  <Star className="w-4 h-4 fill-current"/>
                  <Star className="w-4 h-4 fill-current"/>
                </span>
                <span className="text-sm font-medium text-slate-600 border-l border-slate-200 pl-2">Loved by 2k+ locals</span>
              </div>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
              className="text-5xl md:text-6xl lg:text-7xl font-light tracking-tight text-slate-900 mb-6 leading-[1.05]"
            >
              The absolute <br className="hidden md:block" />
              <span className="font-serif italic text-teal-700 font-medium">cleanest</span> your car <br className="hidden lg:block"/>
              has ever been.
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              className="text-lg md:text-xl text-slate-500 mb-10 max-w-lg mx-auto lg:mx-0 font-light leading-relaxed"
            >
              Experience a premium, water-conscious showroom detail brought explicitly to your driveway. Tap, book, and enjoy the shine.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start"
            >
              <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg bg-teal-700 hover:bg-teal-800 text-white" onClick={() => navigate(user ? "/booking" : "/login")}>
                Book your wash <ChevronRight className="ml-2 w-5 h-5"/>
              </Button>
              <span className="text-sm text-slate-400">Available locally</span>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="flex-1 relative w-full z-10"
          >
            <div className="relative rounded-[2.5rem] p-3 bg-white/40 border border-white/60 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] backdrop-blur-2xl">
              <img 
                src="https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1200&q=80" 
                alt="Immaculate car cleaning" 
                className="w-full h-[400px] lg:h-[600px] object-cover rounded-[2rem] shadow-inner"
              />
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex items-center gap-4 hidden md:flex">
                <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Focus</p>
                  <p className="font-serif italic text-lg font-medium text-slate-900 leading-none">Micro-detailing</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it works Minimalist */}
      <section className="py-24 bg-white relative">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-slate-900 mb-4">Effortless purity in <span className="font-serif italic text-teal-700">3 steps</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-12 text-center relative z-10">
            <div className="group relative">
              <div className="text-[120px] font-serif font-black text-slate-50 absolute left-1/2 -translate-x-1/2 -top-16 -z-10 transition-transform group-hover:scale-110">1</div>
              <h3 className="text-xl font-medium text-slate-900 mb-3 mt-8">Select & Book</h3>
              <p className="text-slate-500 font-light leading-relaxed">Choose your perfect cleaning package and a time that suits your life.</p>
            </div>
            <div className="group relative">
              <div className="text-[120px] font-serif font-black text-slate-50 absolute left-1/2 -translate-x-1/2 -top-16 -z-10 transition-transform group-hover:scale-110">2</div>
              <h3 className="text-xl font-medium text-slate-900 mb-3 mt-8">We Arrive</h3>
              <p className="text-slate-500 font-light leading-relaxed">Our fully equipped detailers arrive directly at your home or office.</p>
            </div>
            <div className="group relative">
              <div className="text-[120px] font-serif font-black text-slate-50 absolute left-1/2 -translate-x-1/2 -top-16 -z-10 transition-transform group-hover:scale-110">3</div>
              <h3 className="text-xl font-medium text-slate-900 mb-3 mt-8">Drive Happy</h3>
              <p className="text-slate-500 font-light leading-relaxed">Step into a vehicle that feels and smells completely brand new.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-24 md:py-32 px-4 bg-[#FAFAFA] relative overflow-hidden">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[50rem] h-[50rem] bg-slate-100 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-light tracking-tight text-slate-900 mb-6">Our curated <span className="font-serif italic text-teal-700">packages</span></h2>
            <p className="text-slate-500 max-w-xl mx-auto text-lg font-light">Meticulously designed for your vehicle's specific needs.</p>
          </div>

          {loading ? (
            <div className="text-center text-slate-400 animate-pulse font-light">Curating services...</div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {services.map((svc, index) => (
                <motion.div 
                  key={svc.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: "easeOut" }}
                  className="h-full"
                >
                  <Card className="flex flex-col h-full hover:border-teal-100 hover:shadow-[0_20px_40px_-15px_rgba(13,148,136,0.1)] transition-all duration-500 bg-white group overflow-hidden relative">
                    {index === 1 && (
                      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-400 to-cyan-500" />
                    )}
                    <CardHeader className="pt-10 border-b border-slate-50 relative">
                      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
                        {getIcon(svc.id, "w-32 h-32 text-teal-900 -mr-8 -mt-8")}
                      </div>
                      {getIcon(svc.id)}
                      <CardTitle>{svc.name}</CardTitle>
                      <div className="mt-6 flex items-baseline text-5xl font-light text-slate-900 tracking-tighter">
                        <span className="text-2xl text-slate-400 mr-1 font-sans">â¹</span>{svc.price}
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 p-8 pt-8">
                      <p className="text-slate-600 mb-8 leading-relaxed font-light">{svc.description}</p>
                      
                      <div className="w-full h-px bg-slate-100 mb-8" />

                      <div className="space-y-4">
                        <div className="flex items-start text-sm text-slate-600">
                          <CheckCircle2 className="w-5 h-5 text-teal-500 mr-3 flex-shrink-0" strokeWidth={1.5} /> 
                          <span className="font-light">Estimated time: <span className="font-medium text-slate-900">â± {svc.duration}</span></span>
                        </div>
                        <div className="flex items-start text-sm text-slate-600">
                          <CheckCircle2 className="w-5 h-5 text-teal-500 mr-3 flex-shrink-0" strokeWidth={1.5} /> 
                          <span className="font-light">Spot-free water filtration</span>
                        </div>
                        <div className="flex items-start text-sm text-slate-600">
                          <CheckCircle2 className="w-5 h-5 text-teal-500 mr-3 flex-shrink-0" strokeWidth={1.5} /> 
                          <span className="font-light">Premium microfiber towels</span>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="p-8 pt-0">
                      <Button className="w-full h-14 text-base tracking-wide" variant={index === 1 ? 'default' : 'outline'} onClick={() => handleBook(svc.id)}>
                        Book {svc.name}
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
