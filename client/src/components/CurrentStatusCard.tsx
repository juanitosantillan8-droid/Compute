import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { useInventory } from '@/contexts/InventoryContext';
import { Badge } from '@/components/ui/badge';

export default function CurrentStatusCard() {
  const { stats } = useInventory();
  
  return (
    <Card>
      <CardHeader className="bg-primary-600 text-white py-3 px-4">
        <CardTitle className="text-lg">Estado Actual</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="overflow-hidden rounded-md">
          <div className="flex justify-between items-center px-4 py-3 bg-gray-50">
            <span className="text-sm font-medium text-gray-900">Computadoras Disponibles</span>
            <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">
              {stats.available}
            </Badge>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-white">
            <span className="text-sm font-medium text-gray-900">Computadoras en Uso</span>
            <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">
              {stats.inUse}
            </Badge>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-gray-50">
            <span className="text-sm font-medium text-gray-900">En Reparación</span>
            <Badge variant="outline" className="bg-orange-100 text-orange-800 hover:bg-orange-100">
              {stats.inRepair || 0}
            </Badge>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-white">
            <span className="text-sm font-medium text-gray-900">Fuera de Servicio</span>
            <Badge variant="outline" className="bg-gray-100 text-gray-800 hover:bg-gray-100">
              {stats.outOfService || 0}
            </Badge>
          </div>
          <div className="flex justify-between items-center px-4 py-3 bg-gray-50">
            <span className="text-sm font-medium text-gray-900">Total de Equipos</span>
            <Badge variant="outline" className="bg-blue-100 text-blue-800 hover:bg-blue-100">
              {stats.total}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
