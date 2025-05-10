import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { useInventory } from '@/contexts/InventoryContext';

export default function ComputerStatusGrid() {
  const { computers } = useInventory();
  
  return (
    <Card>
      <CardHeader className="bg-primary-600 text-white py-3 px-4">
        <CardTitle className="text-lg">Estado de Equipos</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {computers.map((computer) => (
            <div 
              key={computer.id}
              className={`${
                computer.isAvailable 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              } rounded-md p-3 flex flex-col items-center`}
            >
              <span 
                className={`text-sm font-semibold ${
                  computer.isAvailable ? 'text-green-800' : 'text-red-800'
                }`}
              >
                {computer.computerId}
              </span>
              <span 
                className={`text-xs ${
                  computer.isAvailable ? 'text-green-600' : 'text-red-600'
                } mt-1`}
              >
                {computer.isAvailable ? 'Disponible' : 'En Uso'}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
