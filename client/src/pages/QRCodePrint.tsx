import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import QRCode from 'react-qr-code';
import { useReactToPrint } from 'react-to-print';
import { ChevronLeft, Printer } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

interface QRCodeData {
  id: number;
  computerId: string;
}

export default function QRCodePrint() {
  const { toast } = useToast();
  const printRef = useState<HTMLDivElement | null>(null);
  
  // Fetch QR code data
  const { data: qrCodes = [], isLoading, error } = useQuery<QRCodeData[]>({
    queryKey: ['/api/qrcodes'],
  });
  
  // Handle print functionality
  const handlePrint = useReactToPrint({
    content: () => printRef[0],
    documentTitle: 'QR Codes - Computer Inventory System',
    onAfterPrint: () => {
      toast({
        title: 'Impresión exitosa',
        description: 'Los códigos QR se han enviado a la impresora.',
      });
    },
  });
  
  // Show error if failed to load QR codes
  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudieron cargar los códigos QR.',
      });
    }
  }, [error, toast]);
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Códigos QR para Impresión</h1>
          <div className="space-x-3">
            <Link href="/">
              <Button variant="outline" className="flex items-center gap-1">
                <ChevronLeft className="h-4 w-4" />
                Volver
              </Button>
            </Link>
            <Button onClick={handlePrint} className="flex items-center gap-1">
              <Printer className="h-4 w-4" />
              Imprimir Códigos
            </Button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="text-center py-10">
            <p className="text-gray-500">Cargando códigos QR...</p>
          </div>
        ) : (
          <div ref={(el) => printRef[0] = el} className="bg-white p-6 rounded-lg shadow">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Códigos QR - Sistema de Inventario</h2>
              <p className="text-gray-600 mt-1">Total: {qrCodes.length} equipos</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {qrCodes.map((code) => (
                <div key={code.id} className="flex flex-col items-center border border-gray-200 rounded-md p-4">
                  <QRCode 
                    value={code.computerId} 
                    size={120} 
                    level="M" 
                    className="mb-2"
                  />
                  <p className="text-sm font-semibold text-gray-800">{code.computerId}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
