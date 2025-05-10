import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { useInventory } from '@/contexts/InventoryContext';
import { Info } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function LastActivityCard() {
  const { latestTransaction } = useInventory();
  
  // Format the timestamp if it exists
  const formattedTime = latestTransaction?.timestamp
    ? format(new Date(latestTransaction.timestamp), 'HH:mm:ss')
    : '';
  
  // Determine action text
  const actionText = latestTransaction?.action === 'check-out' 
    ? 'Retirado' 
    : 'Devuelto';
  
  return (
    <Card>
      <CardHeader className="bg-primary-600 text-white py-3 px-4">
        <CardTitle className="text-lg">Última Actividad</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        {latestTransaction ? (
          <div className="rounded-md bg-blue-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <Info className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-blue-800">
                  Equipo {latestTransaction.computerId}
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>{actionText} a las {formattedTime}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-md bg-gray-50 p-4 text-center">
            <p className="text-sm text-gray-500">No hay actividad reciente</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
