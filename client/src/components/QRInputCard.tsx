import { useState, useEffect, useRef } from 'react';
import { useInventory } from '@/contexts/InventoryContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { QrCode } from 'lucide-react';
import { startScanner, stopScanner } from '@/lib/qrScanner';

export default function QRInputCard() {
  const { scanQRCode } = useInventory();
  const [qrInput, setQrInput] = useState('');
  const [lastScanTime, setLastScanTime] = useState<string>('');
  const [scannerActive, setScannerActive] = useState(false);
  const qrScannerRef = useRef<HTMLDivElement>(null);
  
  // Handle manual entry
  const handleManualEntry = async () => {
    if (qrInput.trim()) {
      await scanQRCode(qrInput.trim());
      setQrInput('');
      setLastScanTime(new Date().toLocaleTimeString('es-ES'));
    }
  };

  // Handle enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleManualEntry();
    }
  };

  // Toggle QR scanner
  const toggleScanner = () => {
    if (scannerActive) {
      stopScanner();
      setScannerActive(false);
    } else {
      if (qrScannerRef.current) {
        startScanner(qrScannerRef.current, (result) => {
          scanQRCode(result);
          setLastScanTime(new Date().toLocaleTimeString('es-ES'));
        });
        setScannerActive(true);
      }
    }
  };

  // Cleanup scanner on unmount
  useEffect(() => {
    return () => {
      if (scannerActive) {
        stopScanner();
      }
    };
  }, [scannerActive]);

  return (
    <Card>
      <CardHeader className="bg-primary-600 text-white py-3 px-4">
        <CardTitle className="text-lg">Escanear Código QR</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div 
          ref={qrScannerRef}
          className="mb-4 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex flex-col items-center justify-center"
          style={{ minHeight: '120px' }}
        >
          {scannerActive ? (
            <div id="scanner-container" className="w-full h-full"></div>
          ) : (
            <>
              <QrCode className="h-10 w-10 text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 text-center">
                Apunte el lector al código QR o use la cámara de su dispositivo
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2"
                onClick={toggleScanner}
              >
                Activar Cámara
              </Button>
            </>
          )}
        </div>
        
        <div className="flex">
          <Input
            id="qr-input"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Código QR o ID de equipo"
            className="flex-1"
          />
          <Button 
            onClick={handleManualEntry}
            className="ml-2"
          >
            Ingresar
          </Button>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-gray-500">Último escaneado:</span>
          <span className="text-sm font-medium">{lastScanTime || "--:--:--"}</span>
        </div>
      </CardContent>
    </Card>
  );
}
