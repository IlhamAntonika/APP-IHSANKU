import { AppState, AppStateStatus } from 'react-native';
import {
  LifecycleEventRecord,
  LifecycleService,
} from '../../services/lifecycle/lifecycleService';

type ChangeHandler = (state: AppStateStatus) => void;

const handlerRef: { current: ChangeHandler | null } = { current: null };

const emitAppStateChange = (state: AppStateStatus) => {
  const handler = handlerRef.current;
  if (handler) {
    handler(state);
  }
};

describe('services/lifecycle/lifecycleService', () => {
  beforeEach(() => {
    handlerRef.current = null;
    Object.defineProperty(AppState, 'currentState', {
      value: 'active',
      configurable: true,
      writable: true,
    });
  });

  test('getCurrentState mengembalikan state aplikasi saat ini', () => {
    expect(LifecycleService.getCurrentState()).toBe('active');
  });

  test('subscribe meneruskan transisi background dan resume ke callback', () => {
    const remove = jest.fn();

    jest.spyOn(AppState, 'addEventListener').mockImplementationOnce((_event, callback) => {
      handlerRef.current = callback as ChangeHandler;
      return { remove } as never;
    });

    const onEnterBackground = jest.fn();
    const onResumeActive = jest.fn();
    const transitions: LifecycleEventRecord[] = [];

    const unsubscribe = LifecycleService.subscribe({
      onEnterBackground,
      onResumeActive,
      onAnyTransition: (record) => transitions.push(record),
    });

    emitAppStateChange('background');
    emitAppStateChange('active');

    expect(onEnterBackground).toHaveBeenCalledTimes(1);
    expect(onResumeActive).toHaveBeenCalledTimes(1);
    expect(transitions.length).toBe(2);
    expect(transitions[0].toState).toBe('background');
    expect(transitions[1].actionSummary).toContain('Aplikasi aktif kembali');

    unsubscribe();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test('transisi active ke inactive juga dianggap masuk background', () => {
    jest.spyOn(AppState, 'addEventListener').mockImplementationOnce((_event, callback) => {
      handlerRef.current = callback as ChangeHandler;
      return { remove: jest.fn() } as never;
    });

    const onEnterBackground = jest.fn();
    const unsubscribe = LifecycleService.subscribe({ onEnterBackground });
    emitAppStateChange('inactive');

    expect(onEnterBackground).toHaveBeenCalledWith('active', 'inactive');
    unsubscribe();
  });
});
