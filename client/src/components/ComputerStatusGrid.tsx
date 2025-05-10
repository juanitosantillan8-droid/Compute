import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { useInventory } from '@/contexts/InventoryContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { Computer } from '@shared/schema';

export default function ComputerStatusGrid() {
  const { computers } = useInventory();
  const [selectedComputer, setSelectedComputer] = useState<Computer | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  
  // Función para obtener el color de estado según el estado de la computadora
  const getStatusColor = (computer: Computer) => {
    if (computer.status === "reparacion") {
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        text: 'text-orange-800',
        textLight: 'text-orange-600'
      };
    } else if (computer.status === "fuera_servicio") {
      return {
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        text: 'text-gray-800',
        textLight: 'text-gray-600'
      };
    } else {
      // Operativo (normal)
      return {
        bg: computer.isAvailable ? 'bg-green-50' : 'bg-red-50',
        border: computer.isAvailable ? 'border-green-200' : 'border-red-200',
        text: computer.isAvailable ? 'text-green-800' : 'text-red-800',
        textLight: computer.isAvailable ? 'text-green-600' : 'text-red-600'
      };
    }
  };
  
  // Función para obtener el texto de estado según el estado de la computadora
  const getStatusText = (computer: Computer) => {
    if (computer.status === "reparacion") {
      return "En Reparación";
    } else if (computer.status === "fuera_servicio") {
      return "Fuera de Servicio";
    } else {
      return computer.isAvailable ? "Disponible" : "En Uso";
    }
  };
  
  // Cambiar el estado de reparación de una computadora
  const changeRepairStatus = async (status: string) => {
    if (!selectedComputer) return;
    
    try {
      await apiRequest({
        url: `/api/computers/${selectedComputer.computerId}/repair-status`,
        method: 'POST',
        data: { status }
      });
      
      // Invalidar consultas para actualizar UI
      queryClient.invalidateQueries({ queryKey: ['/api/computers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      toast({
        title: "Estado actualizado",
        description: `La computadora ${selectedComputer.computerId} ha sido marcada como ${
          status === "operativo" ? "operativa" : 
          status === "reparacion" ? "en reparación" : 
          "fuera de servicio"
        }`,
      });
      
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la computadora",
        variant: "destructive"
      });
    }
  };
  
  return (
    <Card>
      <CardHeader className="bg-primary-600 text-white py-3 px-4">
        <CardTitle className="text-lg">Estado de Equipos</CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {computers.map((computer) => {
            const colors = getStatusColor(computer);
            
            return (
              <div 
                key={computer.id}
                className={`${colors.bg} ${colors.border} rounded-md p-3 flex flex-col items-center cursor-pointer hover:shadow-md transition-shadow`}
                onClick={() => {
                  setSelectedComputer(computer);
                  setIsDialogOpen(true);
                }}
              >
                <span className={`text-sm font-semibold ${colors.text}`}>
                  {computer.computerId}
                </span>
                <span className={`text-xs ${colors.textLight} mt-1`}>
                  {getStatusText(computer)}
                </span>
              </div>
            );
          })}
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {selectedComputer && (
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Cambiar Estado - {selectedComputer.computerId}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <p className="text-sm text-gray-600">
                  Estado actual: <span className="font-medium">{getStatusText(selectedComputer)}</span>
                </p>
                <div className="flex flex-col space-y-2">
                  <Button 
                    variant="outline" 
                    className="bg-green-50 hover:bg-green-100 border-green-200"
                    onClick={() => changeRepairStatus("operativo")}
                  >
                    Marcar como Operativo
                  </Button>
                  <Button 
                    variant="outline" 
                    className="bg-orange-50 hover:bg-orange-100 border-orange-200"
                    onClick={() => changeRepairStatus("reparacion")}
                  >
                    Marcar como En Reparación
                  </Button>
                  <Button 
                    variant="outline" 
                    className="bg-gray-50 hover:bg-gray-100 border-gray-200"
                    onClick={() => changeRepairStatus("fuera_servicio")}
                  >
                    Marcar como Fuera de Servicio
                  </Button>
                </div>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </CardContent>
    </Card>
  );
}
