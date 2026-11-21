import * as Network from 'expo-network';

/**
 * NetworkMonitor — Deteksi Konektivitas Perangkat Nyata via expo-network (SDK 58)
 */

export interface DeviceNetworkSnapshot {
  isConnected: boolean;
  isInternetReachable: boolean;
  networkType: string;
  checkedAt: string;
}

const normalizeSnapshot = (state: Network.NetworkState): DeviceNetworkSnapshot => {
  const isConnected = Boolean(state.isConnected);
  const isInternetReachable =
    state.isInternetReachable === undefined || state.isInternetReachable === null
      ? isConnected
      : Boolean(state.isInternetReachable);

  return {
    isConnected,
    isInternetReachable,
    networkType: String(state.type || 'UNKNOWN'),
    checkedAt: new Date().toLocaleTimeString('id-ID'),
  };
};

export const NetworkMonitor = {
  async checkNow(): Promise<DeviceNetworkSnapshot> {
    try {
      const state = await Network.getNetworkStateAsync();
      return normalizeSnapshot(state);
    } catch {
      return {
        isConnected: true,
        isInternetReachable: true,
        networkType: 'UNKNOWN',
        checkedAt: new Date().toLocaleTimeString('id-ID'),
      };
    }
  },

  subscribe(onChange: (snapshot: DeviceNetworkSnapshot) => void): () => void {
    try {
      const subscription = Network.addNetworkStateListener((state) => {
        onChange(normalizeSnapshot(state));
      });
      return () => {
        subscription.remove();
      };
    } catch {
      return () => {};
    }
  },
};
