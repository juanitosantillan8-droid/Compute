import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import QRInputCard from '@/components/QRInputCard';
import CurrentStatusCard from '@/components/CurrentStatusCard';
import LastActivityCard from '@/components/LastActivityCard';
import HistoryCard from '@/components/HistoryCard';
import ComputerStatusGrid from '@/components/ComputerStatusGrid';
import Footer from '@/components/Footer';
import { useInventory } from '@/contexts/InventoryContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { isLoading } = useInventory();
  const [currentDate, setCurrentDate] = useState<string>('');

  // Update current date display
  useEffect(() => {
    const updateDate = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      };
      setCurrentDate(now.toLocaleDateString('es-ES', options));
    };
    
    updateDate();
    const interval = setInterval(updateDate, 60000); // Update every minute
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <Header currentDate={currentDate} />
      
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {isLoading ? (
              <LoadingSkeleton />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left column */}
                <div className="lg:col-span-1 space-y-6">
                  <QRInputCard />
                  <CurrentStatusCard />
                  <LastActivityCard />
                </div>
                
                {/* Right column */}
                <div className="lg:col-span-2">
                  <HistoryCard />
                  <div className="mt-6">
                    <ComputerStatusGrid />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left column skeleton */}
      <div className="lg:col-span-1 space-y-6">
        <Skeleton className="h-[250px] w-full rounded-lg" />
        <Skeleton className="h-[150px] w-full rounded-lg" />
        <Skeleton className="h-[150px] w-full rounded-lg" />
      </div>
      
      {/* Right column skeleton */}
      <div className="lg:col-span-2">
        <Skeleton className="h-[400px] w-full rounded-lg" />
        <div className="mt-6">
          <Skeleton className="h-[200px] w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
