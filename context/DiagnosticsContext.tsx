import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { subscribeApiRequestLogs } from '../services/api/httpClient';
import { ApiRequestLog } from '../types/api/common';

/**
 * DiagnosticsContext — Memisahkan log diagnostik API dari AppContext.
 * Dengan pemisahan ini, setiap log request baru hanya me-render layar Lab/Diagnostik,
 * bukan seluruh layar yang memakai useApp() (optimasi Tahap 5).
 */
interface DiagnosticsContextType {
  apiLogs: ApiRequestLog[];
}

const DiagnosticsContext = createContext<DiagnosticsContextType | undefined>(undefined);

export const DiagnosticsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiLogs, setApiLogs] = useState<ApiRequestLog[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeApiRequestLogs((logs) => setApiLogs(logs));
    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ apiLogs }), [apiLogs]);

  return <DiagnosticsContext.Provider value={value}>{children}</DiagnosticsContext.Provider>;
};

export const useDiagnostics = (): DiagnosticsContextType => {
  const context = useContext(DiagnosticsContext);
  if (!context) {
    throw new Error('useDiagnostics harus digunakan di dalam DiagnosticsProvider');
  }
  return context;
};
