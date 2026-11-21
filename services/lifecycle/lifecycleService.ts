import { AppState, AppStateStatus } from 'react-native';

/**
 * LifecycleService — Pengelolaan Siklus Hidup Aplikasi menggunakan AppState
 * Menangani transisi active, background, inactive, dan kembali dari background (resume).
 */

export interface LifecycleEventRecord {
  id: string;
  fromState: AppStateStatus;
  toState: AppStateStatus;
  timestamp: string;
  actionSummary: string;
}

export interface LifecycleCallbacks {
  onEnterBackground?: (fromState: AppStateStatus, toState: AppStateStatus) => void;
  onResumeActive?: (fromState: AppStateStatus) => void;
  onAnyTransition?: (record: LifecycleEventRecord) => void;
}

export const LifecycleService = {
  getCurrentState(): AppStateStatus {
    return (AppState.currentState || 'active') as AppStateStatus;
  },

  subscribe(callbacks: LifecycleCallbacks): () => void {
    let previousState: AppStateStatus = (AppState.currentState || 'active') as AppStateStatus;

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      const fromState = previousState;
      previousState = nextState;

      let actionSummary = `Transisi status aplikasi: ${fromState} → ${nextState}`;

      if (nextState === 'background' || nextState === 'inactive') {
        actionSummary = 'Menyimpan state lokal & menghentikan sensor aktif saat aplikasi ke background/inactive.';
        callbacks.onEnterBackground?.(fromState, nextState);
      } else if (
        nextState === 'active' &&
        (fromState === 'background' || fromState === 'inactive')
      ) {
        actionSummary = 'Aplikasi aktif kembali: memeriksa koneksi, sesi token, dan melanjutkan sinkronisasi antrean.';
        callbacks.onResumeActive?.(fromState);
      }

      callbacks.onAnyTransition?.({
        id: `LC-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        fromState,
        toState: nextState,
        timestamp: new Date().toLocaleTimeString('id-ID'),
        actionSummary,
      });
    });

    return () => {
      subscription.remove();
    };
  },
};
