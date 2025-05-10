// Declaración de tipos para las funciones de Electron expuestas al navegador
interface Window {
  isElectron?: boolean;
  electronAPI?: {
    getAppPath: () => Promise<string>;
    platform: string;
  };
}