import { Link } from 'wouter';
import { useInventory } from '@/contexts/InventoryContext';
import { Button } from '@/components/ui/button';
import { Computer, Download } from 'lucide-react';

interface HeaderProps {
  currentDate: string;
}

export default function Header({ currentDate }: HeaderProps) {
  const { exportToCSV, exportToExcel } = useInventory();

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <Computer className="h-8 w-8 text-primary-600" />
            <h1 className="ml-2 text-xl font-semibold text-gray-900">
              Sistema de Inventario de Computadoras
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Current date display */}
            <div className="text-sm text-gray-500">
              <span>{currentDate}</span>
            </div>
            
            {/* Export buttons */}
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={exportToCSV}
                className="flex items-center gap-1"
              >
                <Download className="h-4 w-4" />
                CSV
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={exportToExcel}
                className="flex items-center gap-1"
              >
                <Download className="h-4 w-4" />
                Excel
              </Button>
              <Link href="/print-qrcodes">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex items-center gap-1"
                >
                  QR Codes
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
