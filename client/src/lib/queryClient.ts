import { QueryClient, QueryFunction } from "@tanstack/react-query";

// Detectar si estamos en Electron
const isElectron = typeof window !== 'undefined' && window.isElectron === true;

// Función para obtener la URL base
function getBaseUrl(): string {
  // En Electron, en producción usamos http://localhost:3000
  if (isElectron && process.env.NODE_ENV !== 'development') {
    return 'http://localhost:3000';
  }
  // En desarrollo o en la web, usamos la URL relativa
  return '';
}

// Construir la URL completa
function buildUrl(url: string): string {
  const baseUrl = getBaseUrl();
  return `${baseUrl}${url}`;
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

// Definimos la interfaz para los parámetros de apiRequest
interface ApiRequestOptions {
  url: string;
  method: string;
  data?: unknown;
}

export async function apiRequest(
  options: ApiRequestOptions
): Promise<Response>;

// Mantener compatibilidad con el formato anterior para evitar errores
export async function apiRequest(
  methodOrOptions: string | ApiRequestOptions,
  url?: string,
  data?: unknown
): Promise<Response> {
  let method: string;
  let finalUrl: string;
  let finalData: unknown | undefined;

  // Comprobar si se está usando el nuevo formato (objeto de opciones)
  if (typeof methodOrOptions === 'object') {
    method = methodOrOptions.method;
    finalUrl = methodOrOptions.url;
    finalData = methodOrOptions.data;
  } else {
    // Formato antiguo (parámetros individuales)
    method = methodOrOptions;
    finalUrl = url || '';
    finalData = data;
  }

  // Construir la URL completa
  const fullUrl = buildUrl(finalUrl);
  
  const res = await fetch(fullUrl, {
    method,
    headers: finalData ? { "Content-Type": "application/json" } : {},
    body: finalData ? JSON.stringify(finalData) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Construir la URL completa
    const fullUrl = buildUrl(queryKey[0] as string);
    
    const res = await fetch(fullUrl, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
