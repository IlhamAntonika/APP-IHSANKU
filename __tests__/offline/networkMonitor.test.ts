import * as Network from 'expo-network';
import { NetworkMonitor } from '../../services/offline/networkMonitor';

describe('services/offline/networkMonitor', () => {
  test('checkNow menormalisasi status jaringan perangkat', async () => {
    const snapshot = await NetworkMonitor.checkNow();

    expect(snapshot.isConnected).toBe(true);
    expect(snapshot.isInternetReachable).toBe(true);
    expect(snapshot.networkType).toBe('WIFI');
    expect(snapshot.checkedAt).toBeTruthy();
  });

  test('checkNow memberi fallback aman saat pembacaan jaringan gagal', async () => {
    jest.mocked(Network.getNetworkStateAsync).mockRejectedValueOnce(new Error('gagal'));

    const snapshot = await NetworkMonitor.checkNow();
    expect(snapshot.isConnected).toBe(true);
    expect(snapshot.networkType).toBe('UNKNOWN');
  });

  test('subscribe meneruskan perubahan status dan membersihkan listener', () => {
    const remove = jest.fn();
    jest.mocked(Network.addNetworkStateListener).mockReturnValueOnce({ remove } as never);
    const onChange = jest.fn();

    const unsubscribe = NetworkMonitor.subscribe(onChange);
    unsubscribe();

    expect(onChange).not.toHaveBeenCalled();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
