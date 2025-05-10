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

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // Construir la URL completa
  const fullUrl = buildUrl(url);
  
  const res = await fetch(fullUrl, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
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
