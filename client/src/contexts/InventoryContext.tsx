import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface Computer {
  id: number;
  computerId: string;
  isAvailable: boolean;
  status: string;
}

interface Transaction {
  id: number;
  computerId: string;
  timestamp: string;
  action: string;
  status: string;
}

interface Stats {
  available: number;
  inUse: number;
  inRepair: number;
  outOfService: number;
  total: number;
}

interface InventoryContextProps {
  computers: Computer[];
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  stats: Stats;
  isLoading: boolean;
  latestTransaction: Transaction | null;
  scanQRCode: (computerId: string) => Promise<void>;
  exportToCSV: () => Promise<void>;
  exportToExcel: () => Promise<void>;
  filterByDate: (date: string | null) => void;
  activeFilter: string | null;
}

const InventoryContext = createContext<InventoryContextProps | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);

  // Fetch computers
  const { data: computers = [], isLoading: isLoadingComputers } = useQuery<Computer[]>({
    queryKey: ['/api/computers'],
    refetchInterval: 5000
  });

  // Fetch transactions
  const { data: transactions = [], isLoading: isLoadingTransactions } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions', activeFilter],
    queryFn: async ({ queryKey }) => {
      const dateFilter = queryKey[1];
      const url = dateFilter 
        ? `/api/transactions?date=${dateFilter}` 
        : '/api/transactions';
      
      return fetch(url, { credentials: 'include' })
        .then(response => {
          if (!response.ok) throw new Error('Failed to fetch transactions');
          return response.json();
        });
    },
    staleTime: 1000 * 60 // 1 minuto
  });

  // Fetch stats
  const { data: stats = { available: 0, inUse: 0, inRepair: 0, outOfService: 0, total: 0 }, isLoading: isLoadingStats } = useQuery<Stats>({
    queryKey: ['/api/stats'],
    refetchInterval: 5000
  });

  // Fetch latest transaction
  const { data: latestTransaction = null, isLoading: isLoadingLatest } = useQuery<Transaction | null>({
    queryKey: ['/api/latest-transaction'],
    refetchInterval: 5000
  });

  // Set filtered transactions whenever transactions change
  useEffect(() => {
    // Solo actualizar si hay transacciones y si es la primera vez o han cambiado
    if (transactions && Array.isArray(transactions) && 
        (filteredTransactions.length === 0 || 
         JSON.stringify(transactions) !== JSON.stringify(filteredTransactions))) {
      setFilteredTransactions(transactions);
    }
  }, [transactions]);

  // Handle QR code scanning
  const scanQRCode = async (computerId: string) => {
    try {
      await apiRequest({
        url: '/api/scan',
        method: 'POST',
        data: { computerId }
      });
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/computers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/latest-transaction'] });
      
      toast({
        title: 'Escaneo exitoso',
        description: `El estado del equipo ${computerId} ha sido actualizado.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error de escaneo',
        description: error instanceof Error ? error.message : 'Error al procesar el código QR',
      });
    }
  };

  // Export to CSV
  const exportToCSV = async () => {
    try {
      window.open('/api/export/csv', '_blank');
      toast({
        title: 'Exportación exitosa',
        description: 'Los datos han sido exportados a CSV.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error de exportación',
        description: 'No se pudo exportar a CSV.',
      });
    }
  };

  // Export to Excel
  const exportToExcel = async () => {
    try {
      window.open('/api/export/excel', '_blank');
      toast({
        title: 'Exportación exitosa',
        description: 'Los datos han sido exportados a Excel.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error de exportación',
        description: 'No se pudo exportar a Excel.',
      });
    }
  };

  // Filter transactions by date
  const filterByDate = (date: string | null) => {
    setActiveFilter(date);
    queryClient.invalidateQueries({ queryKey: ['/api/transactions', date] });
  };

  const isLoading = isLoadingComputers || isLoadingTransactions || isLoadingStats || isLoadingLatest;

  // Crear el valor del contexto con los tipos correctos
  const contextValue: InventoryContextProps = {
    computers: computers as Computer[],
    transactions: transactions as Transaction[],
    filteredTransactions,
    stats: stats as Stats,
    isLoading,
    latestTransaction: latestTransaction as Transaction | null,
    scanQRCode,
    exportToCSV,
    exportToExcel,
    filterByDate,
    activeFilter
  };

  return (
    <InventoryContext.Provider value={contextValue}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (context === undefined) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
