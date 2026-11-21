import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserRole,
  UserAccount,
  NetworkSyncState,
  Student,
  AttendanceRecord,
  GradeRecord,
  TahfidzRecord,
  ViolationRecord,
  PermissionRecord,
  HealthRecord,
  PaymentRecord,
  NotificationItem,
  LibraryLoan,
  CashlessTransaction,
  SyncQueueItem,
  PatrolLocationLog,
  DEMO_USERS,
  INITIAL_STUDENTS,
  INITIAL_ATTENDANCES,
  INITIAL_GRADES,
  INITIAL_TAHFIDZ,
  INITIAL_VIOLATIONS,
  INITIAL_PERMISSIONS,
  INITIAL_HEALTH,
  INITIAL_PAYMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_LIBRARY_LOANS,
  INITIAL_CASHLESS_TX,
  INITIAL_PATROL_LOGS,
} from '../data/mockData';
import { ApiTransportMode } from '../config/env';
import { ApiError, ApiRequestLog, MockFailureMode } from '../types/api/common';
import {
  getApiTransportMode,
  registerUnauthorizedHandler,
  setApiTransportMode,
  subscribeApiRequestLogs,
} from '../services/api/httpClient';
import { getMockFailureMode, setMockFailureMode } from '../services/api/mockApiAdapter';
import { API_ENDPOINTS } from '../services/api/endpoints';
import { AuthService } from '../services/auth/authService';
import { StoredAuthSession, TokenStorage } from '../services/auth/tokenStorage';
import { IhsankuRepository } from '../services/repositories/ihsankuRepository';
import { DeviceNetworkSnapshot, NetworkMonitor } from '../services/offline/networkMonitor';
import { generateIdempotencyKey, SyncQueueManager } from '../services/offline/syncQueueManager';
import { StorageService } from '../services/storageService';
import {
  getDefaultRouteForCategory,
  NotificationPermissionState,
  NotificationService,
  PushTokenRegistrationResult,
} from '../services/communication/notificationService';
import { LifecycleEventRecord, LifecycleService } from '../services/lifecycle/lifecycleService';
import { SensorService } from '../services/device/sensorService';

const ONBOARDING_STORAGE_PREFIX = '@ihsanku_onboarding_v2_';
const CACHED_STATE_STORAGE_KEY = '@ihsanku_cached_entities_v3';

interface CachedEntitiesSnapshot {
  students: Student[];
  attendances: AttendanceRecord[];
  grades: GradeRecord[];
  tahfidzRecords: TahfidzRecord[];
  violations: ViolationRecord[];
  permissions: PermissionRecord[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  patrolLogs: PatrolLocationLog[];
}

interface AppContextType {
  // Auth & Session (Tahap 2 + Tahap 3 JWT/SecureStore)
  currentUser: UserAccount | null;
  authSession: StoredAuthSession | null;
  isHydratingSession: boolean;
  loginAsRole: (role: UserRole) => Promise<void>;
  loginWithCredentials: (
    identifier: string,
    password: string,
    roleHint?: UserRole
  ) => Promise<{ ok: boolean; errorMessage?: string }>;
  refreshAuthSession: () => Promise<boolean>;
  logout: () => Promise<void>;

  // Interactive Onboarding State (Tahap 2 — Dipertahankan penuh)
  isOnboardingVisible: boolean;
  openOnboarding: () => void;
  completeOrSkipOnboarding: () => Promise<void>;
  resetAllOnboarding: () => Promise<void>;

  // Offline & Sync State (7 Kondisi + expo-network + SyncQueueManager)
  networkState: NetworkSyncState;
  setNetworkState: (state: NetworkSyncState) => void;
  toggleOfflineMode: () => void;
  deviceNetwork: DeviceNetworkSnapshot;
  isSyncing: boolean;
  lastSyncError: string | null;
  syncQueue: SyncQueueItem[];
  triggerManualSync: () => Promise<void>;
  simulateSyncFailure: () => void;
  simulateDataConflict: () => void;
  resolveConflict: (resolution: 'local' | 'server') => void;

  // API Client & Diagnostics (Tahap 3)
  apiTransportMode: ApiTransportMode;
  switchApiTransportMode: (mode: ApiTransportMode) => void;
  mockFailureMode: MockFailureMode;
  setMockFailure: (mode: MockFailureMode) => void;
  apiLogs: ApiRequestLog[];
  isLoadingApiData: boolean;
  apiDataError: string | null;
  refreshDataFromApi: () => Promise<void>;

  // Notifications & Lifecycle (Tahap 3)
  notificationPermission: NotificationPermissionState;
  expoPushToken: string | null;
  registerPushNotifications: () => Promise<PushTokenRegistrationResult>;
  sendTestLocalNotification: (
    category: 'Presensi' | 'Tahfidz' | 'Kedisiplinan' | 'Perizinan' | 'Kesehatan' | 'Keuangan' | 'Pengumuman',
    title?: string,
    body?: string
  ) => Promise<{ ok: boolean; message: string }>;
  lifecycleState: AppStateStatus;
  lifecycleHistory: LifecycleEventRecord[];

  // Data Entities
  students: Student[];
  attendances: AttendanceRecord[];
  grades: GradeRecord[];
  tahfidzRecords: TahfidzRecord[];
  violations: ViolationRecord[];
  permissions: PermissionRecord[];
  healthRecords: HealthRecord[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
  libraryLoans: LibraryLoan[];
  cashlessTransactions: CashlessTransaction[];
  patrolLogs: PatrolLocationLog[];

  // Actions (Kompatibel penuh dengan seluruh layar Tahap 2 + Integrasi API/Offline Tahap 3)
  saveBatchAttendance: (
    sessionName: string,
    category: 'Halaqah' | 'Diniyah' | 'Formal',
    statusMap: Record<string, 'Hadir' | 'Izin' | 'Sakit' | 'Alfa'>,
    notes: string
  ) => void;
  addGradeRecord: (payload: {
    studentId: string;
    curriculum: 'Diniyah' | 'Formal';
    subjectCode: string;
    subjectName: string;
    sksOrJp: number;
    score: number;
    notes: string;
  }) => void;
  addTahfidzRecord: (payload: {
    studentId: string;
    type: 'Ziyadah' | 'Murajaah';
    juz: number;
    surah: string;
    ayahStart: number;
    ayahEnd: number;
    predicate: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';
    notes: string;
  }) => void;
  addViolationRecord: (payload: {
    studentId: string;
    title: string;
    category: 'Ringan' | 'Sedang' | 'Berat';
    actionTaken: string;
  }) => void;
  addPermissionRequest: (payload: {
    studentId: string;
    type: 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan';
    reason: string;
    startDate: string;
    endDate: string;
    pickupPerson: string;
    supportingLatitude?: number;
    supportingLongitude?: number;
    supportingAccuracyMeters?: number;
  }) => void;
  updatePermissionStatus: (
    permissionId: string,
    newStatus: 'Disetujui' | 'Ditolak' | 'Sudah Kembali'
  ) => void;
  addPatrolLocationLog: (payload: {
    dormitoryArea: string;
    notes: string;
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
    distanceFromPesantrenMeters: number;
    motionLevel?: string;
  }) => void;
  payInvoice: (paymentId: string, paymentMethod: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authSession, setAuthSession] = useState<StoredAuthSession | null>(null);
  const [isHydratingSession, setIsHydratingSession] = useState<boolean>(true);
  const [isOnboardingVisible, setIsOnboardingVisible] = useState<boolean>(false);

  const [networkState, setNetworkStateInternal] = useState<NetworkSyncState>('online');
  const [deviceNetwork, setDeviceNetwork] = useState<DeviceNetworkSnapshot>({
    isConnected: true,
    isInternetReachable: true,
    networkType: 'UNKNOWN',
    checkedAt: '-',
  });
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>([]);

  const [apiTransportMode, setApiTransportModeState] = useState<ApiTransportMode>(
    getApiTransportMode()
  );
  const [mockFailureMode, setMockFailureModeState] = useState<MockFailureMode>(
    getMockFailureMode()
  );
  const [apiLogs, setApiLogs] = useState<ApiRequestLog[]>([]);
  const [isLoadingApiData, setIsLoadingApiData] = useState<boolean>(false);
  const [apiDataError, setApiDataError] = useState<string | null>(null);

  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>('undetermined');
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);

  const [lifecycleState, setLifecycleState] = useState<AppStateStatus>(
    LifecycleService.getCurrentState()
  );
  const [lifecycleHistory, setLifecycleHistory] = useState<LifecycleEventRecord[]>([]);

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [attendances, setAttendances] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCES);
  const [grades, setGrades] = useState<GradeRecord[]>(INITIAL_GRADES);
  const [tahfidzRecords, setTahfidzRecords] = useState<TahfidzRecord[]>(INITIAL_TAHFIDZ);
  const [violations, setViolations] = useState<ViolationRecord[]>(INITIAL_VIOLATIONS);
  const [permissions, setPermissions] = useState<PermissionRecord[]>(INITIAL_PERMISSIONS);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(INITIAL_HEALTH);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [libraryLoans, setLibraryLoans] = useState<LibraryLoan[]>(INITIAL_LIBRARY_LOANS);
  const [cashlessTransactions, setCashlessTransactions] =
    useState<CashlessTransaction[]>(INITIAL_CASHLESS_TX);
  const [patrolLogs, setPatrolLogs] = useState<PatrolLocationLog[]>(INITIAL_PATROL_LOGS);

  const syncQueueRef = useRef<SyncQueueItem[]>(syncQueue);
  const isSyncingRef = useRef<boolean>(false);
  const networkStateRef = useRef<NetworkSyncState>(networkState);
  const manualOfflineOverrideRef = useRef<boolean>(false);

  const entitiesRef = useRef<CachedEntitiesSnapshot>({
    students,
    attendances,
    grades,
    tahfidzRecords,
    violations,
    permissions,
    payments,
    notifications,
    patrolLogs,
  });

  useEffect(() => {
    syncQueueRef.current = syncQueue;
  }, [syncQueue]);

  useEffect(() => {
    networkStateRef.current = networkState;
  }, [networkState]);

  useEffect(() => {
    entitiesRef.current = {
      students,
      attendances,
      grades,
      tahfidzRecords,
      violations,
      permissions,
      payments,
      notifications,
      patrolLogs,
    };
  }, [
    students,
    attendances,
    grades,
    tahfidzRecords,
    violations,
    permissions,
    payments,
    notifications,
    patrolLogs,
  ]);

  const persistLocalSnapshot = useCallback(async () => {
    await Promise.all([
      StorageService.setItem(CACHED_STATE_STORAGE_KEY, entitiesRef.current),
      SyncQueueManager.saveQueue(syncQueueRef.current),
    ]);
  }, []);

  const setNetworkState = useCallback((state: NetworkSyncState) => {
    manualOfflineOverrideRef.current =
      state === 'offline' ||
      state === 'saved_local' ||
      state === 'pending_sync' ||
      state === 'sync_failed' ||
      state === 'conflict';
    setNetworkStateInternal(state);
  }, []);

  const checkRoleOnboarding = useCallback(async (role: UserRole) => {
    try {
      const done = await AsyncStorage.getItem(`${ONBOARDING_STORAGE_PREFIX}${role}`);
      setIsOnboardingVisible(done !== 'true');
    } catch {
      setIsOnboardingVisible(true);
    }
  }, []);

  const refreshDataFromApi = useCallback(async () => {
    setIsLoadingApiData(true);
    setApiDataError(null);
    try {
      const boot = await IhsankuRepository.fetchBootstrap();
      setStudents(boot.students);
      setAttendances(boot.attendances);
      setGrades(boot.grades);
      setTahfidzRecords(boot.tahfidzRecords);
      setViolations(boot.violations);
      setPermissions(boot.permissions);
      setHealthRecords(boot.healthRecords);
      setPayments(boot.payments);
      setNotifications(boot.notifications);
      setLibraryLoans(boot.libraryLoans);
      setCashlessTransactions(boot.cashlessTransactions);
      setPatrolLogs(boot.patrolLogs);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data dari API.';
      setApiDataError(msg);
    } finally {
      setIsLoadingApiData(false);
    }
  }, []);

  const triggerManualSync = useCallback(async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    setIsSyncing(true);
    setLastSyncError(null);
    manualOfflineOverrideRef.current = false;

    try {
      const result = await SyncQueueManager.flushQueue(syncQueueRef.current);
      setSyncQueue(result.updatedQueue);

      if (result.conflictCount > 0) {
        setLastSyncError(result.lastError || 'Ditemukan konflik versi data.');
        setNetworkStateInternal('conflict');
        return;
      }

      if (result.failedCount > 0) {
        setLastSyncError(result.lastError || 'Sebagian antrean gagal disinkronkan.');
        setNetworkStateInternal('sync_failed');
        return;
      }

      setAttendances((prev) => prev.map((a) => ({ ...a, syncStatus: 'synced' })));
      setGrades((prev) => prev.map((g) => ({ ...g, syncStatus: 'synced' })));
      setTahfidzRecords((prev) => prev.map((t) => ({ ...t, syncStatus: 'synced' })));
      setViolations((prev) => prev.map((v) => ({ ...v, syncStatus: 'synced' })));
      setPermissions((prev) => prev.map((p) => ({ ...p, syncStatus: 'synced' })));
      setPatrolLogs((prev) => prev.map((l) => ({ ...l, syncStatus: 'synced' })));
      setNetworkStateInternal('sync_success');
      setTimeout(() => {
        setNetworkStateInternal((curr) => (curr === 'sync_success' ? 'online' : curr));
      }, 2500);
    } finally {
      isSyncingRef.current = false;
      setIsSyncing(false);
    }
  }, []);

  // Hydrate initial session, cached local state, sync queue, network monitor, API logs, notifications, and AppState lifecycle
  useEffect(() => {
    let mounted = true;
    NotificationService.configureForegroundHandler();

    const unsubLogs = subscribeApiRequestLogs((logs) => {
      if (mounted) setApiLogs(logs);
    });

    registerUnauthorizedHandler(() => {
      if (mounted) {
        setCurrentUser(null);
        setAuthSession(null);
      }
    });

    const initApp = async () => {
      try {
        const [cached, savedQueue, netSnap, notifPerm, restored] = await Promise.all([
          StorageService.getItem<CachedEntitiesSnapshot | null>(CACHED_STATE_STORAGE_KEY, null),
          SyncQueueManager.loadQueue(),
          NetworkMonitor.checkNow(),
          NotificationService.getPermissionStatus(),
          AuthService.restoreSession(),
        ]);

        if (!mounted) return;

        if (cached) {
          if (cached.students?.length) setStudents(cached.students);
          if (cached.attendances?.length) setAttendances(cached.attendances);
          if (cached.grades?.length) setGrades(cached.grades);
          if (cached.tahfidzRecords?.length) setTahfidzRecords(cached.tahfidzRecords);
          if (cached.violations?.length) setViolations(cached.violations);
          if (cached.permissions?.length) setPermissions(cached.permissions);
          if (cached.payments?.length) setPayments(cached.payments);
          if (cached.notifications?.length) setNotifications(cached.notifications);
          if (cached.patrolLogs?.length) setPatrolLogs(cached.patrolLogs);
        }

        if (savedQueue.length > 0) {
          setSyncQueue(savedQueue);
          if (savedQueue.some((i) => i.status === 'conflict')) {
            setNetworkStateInternal('conflict');
          } else if (savedQueue.some((i) => i.status === 'pending' || i.status === 'failed')) {
            setNetworkStateInternal('pending_sync');
          }
        }

        setDeviceNetwork(netSnap);
        if (!netSnap.isConnected || !netSnap.isInternetReachable) {
          setNetworkStateInternal('offline');
        }

        setNotificationPermission(notifPerm);

        if (restored) {
          setCurrentUser(restored.user);
          setAuthSession(restored.session);
        }
      } finally {
        if (mounted) {
          setIsHydratingSession(false);
        }
      }
    };

    initApp();

    const unsubNet = NetworkMonitor.subscribe((snap) => {
      if (!mounted) return;
      setDeviceNetwork(snap);
      if (manualOfflineOverrideRef.current) return;

      const onlineNow = snap.isConnected && snap.isInternetReachable;
      if (!onlineNow) {
        setNetworkStateInternal('offline');
      } else {
        const hasPending = syncQueueRef.current.some(
          (i) => i.status === 'pending' || i.status === 'failed'
        );
        if (hasPending) {
          triggerManualSync();
        } else {
          setNetworkStateInternal('online');
        }
      }
    });

    const unsubLifecycle = LifecycleService.subscribe({
      onEnterBackground: () => {
        SensorService.stopAllActiveSensors();
        persistLocalSnapshot();
      },
      onResumeActive: async () => {
        const snap = await NetworkMonitor.checkNow();
        if (!mounted) return;
        setDeviceNetwork(snap);
        const tokenExpired = await TokenStorage.isTokenExpired(30);
        if (tokenExpired) {
          await AuthService.refreshToken();
          const refreshedSession = await TokenStorage.getSession();
          if (mounted) setAuthSession(refreshedSession);
        }
        const hasPending = syncQueueRef.current.some(
          (i) => i.status === 'pending' || i.status === 'failed'
        );
        if (snap.isConnected && snap.isInternetReachable && !manualOfflineOverrideRef.current && hasPending) {
          triggerManualSync();
        }
      },
      onAnyTransition: (record) => {
        if (!mounted) return;
        setLifecycleState(record.toState);
        setLifecycleHistory((prev) => [record, ...prev].slice(0, 15));
      },
    });

    return () => {
      mounted = false;
      unsubLogs();
      unsubNet();
      unsubLifecycle();
      SensorService.stopAllActiveSensors();
    };
  }, [persistLocalSnapshot, triggerManualSync]);

  // Persist entity cache secara non-blocking setiap ada perubahan
  useEffect(() => {
    if (isHydratingSession) return;
    const timer = setTimeout(() => {
      persistLocalSnapshot();
    }, 400);
    return () => clearTimeout(timer);
  }, [
    isHydratingSession,
    students,
    attendances,
    grades,
    tahfidzRecords,
    violations,
    permissions,
    payments,
    notifications,
    patrolLogs,
    syncQueue,
    persistLocalSnapshot,
  ]);

  const loginWithCredentials = async (
    identifier: string,
    password: string,
    roleHint?: UserRole
  ): Promise<{ ok: boolean; errorMessage?: string }> => {
    try {
      const { user, session } = await AuthService.login({
        identifier,
        password,
        role_hint: roleHint,
      });
      setCurrentUser(user);
      setAuthSession(session);
      await checkRoleOnboarding(user.role);
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login gagal. Periksa kredensial Anda.';
      return { ok: false, errorMessage: msg };
    }
  };

  const loginAsRole = async (role: UserRole) => {
    const demo = DEMO_USERS[role];
    const result = await loginWithCredentials(demo.email, 'ihsanku2026', role);
    if (!result.ok) {
      // Fallback aman apabila sedang mensimulasikan error login
      setCurrentUser(demo);
      await checkRoleOnboarding(role);
    }
  };

  const refreshAuthSession = async (): Promise<boolean> => {
    const ok = await AuthService.refreshToken();
    if (ok) {
      const updated = await TokenStorage.getSession();
      setAuthSession(updated);
    }
    return ok;
  };

  const logout = async () => {
    setIsOnboardingVisible(false);
    SensorService.stopAllActiveSensors();
    await AuthService.logout();
    setCurrentUser(null);
    setAuthSession(null);
  };

  const openOnboarding = () => {
    setIsOnboardingVisible(true);
  };

  const completeOrSkipOnboarding = async () => {
    setIsOnboardingVisible(false);
    if (currentUser) {
      try {
        await AsyncStorage.setItem(`${ONBOARDING_STORAGE_PREFIX}${currentUser.role}`, 'true');
      } catch {
        // Abaikan error penyimpanan
      }
    }
  };

  const resetAllOnboarding = async () => {
    const roles: UserRole[] = ['ustadz', 'musyrif', 'wali', 'pimpinan', 'santri'];
    try {
      await Promise.all(
        roles.map((r) => AsyncStorage.removeItem(`${ONBOARDING_STORAGE_PREFIX}${r}`))
      );
    } catch {
      // Abaikan
    }
    if (currentUser) {
      setIsOnboardingVisible(true);
    }
  };

  const isCurrentlyOffline = (): boolean => {
    const st = networkStateRef.current;
    return (
      !deviceNetwork.isConnected ||
      !deviceNetwork.isInternetReachable ||
      st === 'offline' ||
      st === 'saved_local' ||
      st === 'pending_sync' ||
      st === 'sync_failed'
    );
  };

  const enqueueAndDispatchMutation = (params: {
    moduleName: string;
    actionLabel: string;
    endpoint: string;
    method: 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    payload: Record<string, unknown>;
    executeOnline: (idempotencyKey: string) => Promise<unknown>;
  }): 'synced' | 'pending_local' => {
    const idempotencyKey = generateIdempotencyKey(params.moduleName.toUpperCase());

    if (isCurrentlyOffline()) {
      const queueItem: SyncQueueItem = {
        id: `SYNC-${Date.now()}`,
        idempotencyKey,
        module: params.moduleName,
        actionLabel: params.actionLabel,
        endpoint: params.endpoint,
        method: params.method,
        payload: params.payload,
        retryCount: 0,
        createdAt: `${new Date().toLocaleTimeString('id-ID')} • Tersimpan di AsyncStorage`,
        status: 'pending',
      };
      setSyncQueue((prev) => [queueItem, ...prev]);
      setNetworkStateInternal('saved_local');
      setTimeout(() => {
        setNetworkStateInternal((curr) => (curr === 'saved_local' ? 'pending_sync' : curr));
      }, 1500);
      return 'pending_local';
    }

    // Kirim secara non-blocking melalui REST API Client; jika gagal koneksi/500/409 otomatis masuk antrean
    params
      .executeOnline(idempotencyKey)
      .then(() => {
        setLastSyncError(null);
        setNetworkStateInternal('sync_success');
        setTimeout(() => {
          setNetworkStateInternal((curr) => (curr === 'sync_success' ? 'online' : curr));
        }, 2000);
      })
      .catch((err: unknown) => {
        const isConflict = err instanceof ApiError && err.statusCode === 409;
        const errMsg = err instanceof Error ? err.message : 'Gagal mengirim ke API.';
        setLastSyncError(errMsg);
        const failedItem: SyncQueueItem = {
          id: `SYNC-${Date.now()}`,
          idempotencyKey,
          module: params.moduleName,
          actionLabel: params.actionLabel,
          endpoint: params.endpoint,
          method: params.method,
          payload: params.payload,
          retryCount: 1,
          lastError: errMsg,
          createdAt: `${new Date().toLocaleTimeString('id-ID')} • Antrean Ulang`,
          status: isConflict ? 'conflict' : 'failed',
          conflictLocalValue: isConflict ? `Versi Lokal: ${params.actionLabel}` : undefined,
          conflictServerValue: isConflict
            ? 'Versi Server: Data telah diperbarui pada perangkat lain.'
            : undefined,
        };
        setSyncQueue((prev) => [failedItem, ...prev]);
        setNetworkStateInternal(isConflict ? 'conflict' : 'sync_failed');
      });

    return 'synced';
  };

  const toggleOfflineMode = () => {
    if (networkState === 'online' || networkState === 'sync_success') {
      setNetworkState('offline');
    } else {
      triggerManualSync();
    }
  };

  const simulateSyncFailure = () => {
    setLastSyncError('Simulasi gangguan koneksi saat sinkronisasi.');
    setNetworkState('sync_failed');
  };

  const simulateDataConflict = () => {
    const conflictItem: SyncQueueItem = {
      id: `CONF-${Date.now()}`,
      module: 'Tahfidz',
      actionLabel: 'Konflik Versi Setoran Muhammad Zaki (QS. Al-Mulk)',
      createdAt: `${new Date().toLocaleTimeString('id-ID')} • Deteksi Konflik HTTP 409`,
      status: 'conflict',
      conflictLocalValue: 'Versi Perangkat Lokal: QS. Al-Mulk Ayat 1–30 (Mumtaz)',
      conflictServerValue: 'Versi Server: QS. Al-Mulk Ayat 1–25 (Jayyid Jiddan)',
    };
    setSyncQueue((prev) => [conflictItem, ...prev.filter((i) => i.status !== 'conflict')]);
    setNetworkState('conflict');
  };

  const resolveConflict = (resolution: 'local' | 'server') => {
    setSyncQueue((prev) => prev.filter((item) => item.status !== 'conflict'));
    setLastSyncError(null);
    manualOfflineOverrideRef.current = false;
    setNetworkStateInternal('sync_success');
    if (resolution === 'server') {
      setTahfidzRecords((prev) =>
        prev.map((item, idx) =>
          idx === 0
            ? { ...item, ayahEnd: 25, predicate: 'Jayyid Jiddan', syncStatus: 'synced' }
            : item
        )
      );
    }
    setTimeout(() => {
      setNetworkStateInternal((curr) => (curr === 'sync_success' ? 'online' : curr));
    }, 2000);
  };

  const switchApiTransportMode = (mode: ApiTransportMode) => {
    setApiTransportMode(mode);
    setApiTransportModeState(mode);
  };

  const setMockFailure = (mode: MockFailureMode) => {
    setMockFailureMode(mode);
    setMockFailureModeState(mode);
  };

  const registerPushNotifications = async (): Promise<PushTokenRegistrationResult> => {
    const res = await NotificationService.registerExpoPushTokenIfConfigured();
    setNotificationPermission(res.permissionStatus);
    setExpoPushToken(res.expoPushToken);
    if (res.expoPushToken) {
      IhsankuRepository.registerPushToken(res.expoPushToken, 'expo').catch(() => {});
    }
    return res;
  };

  const sendTestLocalNotification = async (
    category: 'Presensi' | 'Tahfidz' | 'Kedisiplinan' | 'Perizinan' | 'Kesehatan' | 'Keuangan' | 'Pengumuman',
    title?: string,
    body?: string
  ) => {
    const finalTitle = title || `Notifikasi ${category} IHSANKU`;
    const finalBody =
      body || `Pembaruan informasi ${category.toLowerCase()} Pondok Pesantren Al-Ihsan Malang.`;
    const result = await NotificationService.sendLocalNotification({
      title: finalTitle,
      body: finalBody,
      category,
      targetRoute: getDefaultRouteForCategory(category),
    });
    const perm = await NotificationService.getPermissionStatus();
    setNotificationPermission(perm);
    return result;
  };

  const saveBatchAttendance = (
    sessionName: string,
    category: 'Halaqah' | 'Diniyah' | 'Formal',
    statusMap: Record<string, 'Hadir' | 'Izin' | 'Sakit' | 'Alfa'>,
    notes: string
  ) => {
    const apiPayload = {
      session_name: sessionName,
      category,
      recorded_by: currentUser?.name || 'Ustadz Ahmad Fauzi, S.Pd.I',
      notes: notes || 'Dicatat melalui aplikasi mobile IHSANKU',
      entries: Object.entries(statusMap).map(([student_id, status]) => ({
        student_id,
        status,
      })),
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Presensi',
      actionLabel: `Presensi ${sessionName}`,
      endpoint: API_ENDPOINTS.ATTENDANCES.BATCH_CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitBatchAttendance(apiPayload, key),
    });

    const nowStr = `${new Date().toLocaleDateString('id-ID')} • ${new Date().toLocaleTimeString('id-ID')}`;
    const newRecords: AttendanceRecord[] = Object.entries(statusMap).map(([studentId, st], idx) => {
      const studentObj = students.find((s) => s.id === studentId);
      return {
        id: `ATT-${Date.now()}-${idx}`,
        studentId,
        studentName: studentObj ? studentObj.name : 'Santri',
        className: studentObj ? studentObj.className : 'VIII-A MTs',
        date: nowStr,
        sessionName,
        category,
        status: st,
        notes: notes || `Dicatat melalui aplikasi mobile (${st})`,
        recordedBy: currentUser?.name || 'Ustadz Ahmad Fauzi, S.Pd.I',
        syncStatus: syncFlag,
      };
    });

    setAttendances((prev) => [...newRecords, ...prev]);
  };

  const addGradeRecord = (payload: {
    studentId: string;
    curriculum: 'Diniyah' | 'Formal';
    subjectCode: string;
    subjectName: string;
    sksOrJp: number;
    score: number;
    notes: string;
  }) => {
    const apiPayload = {
      student_id: payload.studentId,
      curriculum: payload.curriculum,
      subject_code: payload.subjectCode,
      subject_name: payload.subjectName,
      sks_or_jp: payload.sksOrJp,
      score: payload.score,
      notes: payload.notes || 'Evaluasi berjalan baik.',
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Akademik',
      actionLabel: `Input Nilai ${payload.subjectName}`,
      endpoint: API_ENDPOINTS.GRADES.CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitGrade(apiPayload, key),
    });

    const studentObj = students.find((s) => s.id === payload.studentId);
    const gradeLetter: 'A' | 'B+' | 'B' | 'C' =
      payload.score >= 90 ? 'A' : payload.score >= 85 ? 'B+' : payload.score >= 75 ? 'B' : 'C';

    const newGrade: GradeRecord = {
      id: `GRD-${Date.now()}`,
      studentId: payload.studentId,
      studentName: studentObj ? studentObj.name : 'Muhammad Zaki',
      semester: 'Ganjil 2026/2027',
      curriculum: payload.curriculum,
      subjectCode: payload.subjectCode,
      subjectName: payload.subjectName,
      sksOrJp: payload.sksOrJp,
      score: payload.score,
      gradeLetter,
      notes: payload.notes || 'Evaluasi berjalan baik.',
      syncStatus: syncFlag,
    };

    setGrades((prev) => [newGrade, ...prev]);
  };

  const addTahfidzRecord = (payload: {
    studentId: string;
    type: 'Ziyadah' | 'Murajaah';
    juz: number;
    surah: string;
    ayahStart: number;
    ayahEnd: number;
    predicate: 'Mumtaz' | 'Jayyid Jiddan' | 'Jayyid' | 'Maqbul';
    notes: string;
  }) => {
    const apiPayload = {
      student_id: payload.studentId,
      type: payload.type,
      juz: payload.juz,
      surah: payload.surah,
      ayah_start: payload.ayahStart,
      ayah_end: payload.ayahEnd,
      predicate: payload.predicate,
      notes: payload.notes || 'Setoran lancar dan sesuai kaidah tajwid.',
      ustadz_name: currentUser?.name || 'Ustadz Ahmad Fauzi, S.Pd.I',
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Tahfidz',
      actionLabel: `Setoran ${payload.type} ${payload.surah} (${payload.ayahStart}-${payload.ayahEnd})`,
      endpoint: API_ENDPOINTS.TAHFIDZ.CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitTahfidz(apiPayload, key),
    });

    const studentObj = students.find((s) => s.id === payload.studentId);
    const studentName = studentObj ? studentObj.name : 'Muhammad Zaki';

    const newRecord: TahfidzRecord = {
      id: `THF-${Date.now()}`,
      studentId: payload.studentId,
      studentName,
      date: `${new Date().toLocaleDateString('id-ID')} • Baru Saja`,
      type: payload.type,
      juz: payload.juz,
      surah: payload.surah,
      ayahStart: payload.ayahStart,
      ayahEnd: payload.ayahEnd,
      predicate: payload.predicate,
      notes: payload.notes || 'Setoran lancar dan sesuai kaidah tajwid.',
      ustadzName: currentUser?.name || 'Ustadz Ahmad Fauzi, S.Pd.I',
      syncStatus: syncFlag,
    };

    setTahfidzRecords((prev) => [newRecord, ...prev]);

    setStudents((prev) =>
      prev.map((s) =>
        s.id === payload.studentId
          ? {
              ...s,
              lastTahfidz: `Juz ${payload.juz} • ${payload.surah}: ${payload.ayahStart}–${payload.ayahEnd}`,
              completedJuz:
                payload.type === 'Ziyadah'
                  ? Number(Math.min(s.targetJuz, s.completedJuz + 0.2).toFixed(1))
                  : s.completedJuz,
            }
          : s
      )
    );

    const notifTitle = `Setoran ${payload.type} Baru: ${studentName}`;
    const notifBody = `Ananda ${studentName} telah menyetorkan ${payload.type} Juz ${payload.juz} (${payload.surah} ayat ${payload.ayahStart}–${payload.ayahEnd}) dengan predikat ${payload.predicate}.`;

    const newNotif: NotificationItem = {
      id: `NTF-${Date.now()}`,
      targetRole: 'wali',
      title: notifTitle,
      message: notifBody,
      category: 'Tahfidz',
      createdAt: 'Baru saja',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    NotificationService.sendLocalNotification({
      title: notifTitle,
      body: notifBody,
      category: 'Tahfidz',
      targetRoute: '/(wali)/tahfidz',
    }).catch(() => {});
  };

  const addViolationRecord = (payload: {
    studentId: string;
    title: string;
    category: 'Ringan' | 'Sedang' | 'Berat';
    actionTaken: string;
  }) => {
    const pointsMap = { Ringan: 5, Sedang: 15, Berat: 35 };
    const penalty = pointsMap[payload.category];
    const apiPayload = {
      student_id: payload.studentId,
      title: payload.title,
      category: payload.category,
      action_taken: payload.actionTaken,
      recorded_by: currentUser?.name || 'Ustadz Salman Al-Farisi',
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Kedisiplinan',
      actionLabel: `Catatan Disiplin: ${payload.title}`,
      endpoint: API_ENDPOINTS.VIOLATIONS.CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitViolation(apiPayload, key),
    });

    const studentObj = students.find((s) => s.id === payload.studentId);
    const studentName = studentObj ? studentObj.name : 'Muhammad Zaki';

    const newViolation: ViolationRecord = {
      id: `VIO-${Date.now()}`,
      studentId: payload.studentId,
      studentName,
      roomNumber: studentObj ? studentObj.roomNumber : 'Kamar 03',
      date: `${new Date().toLocaleDateString('id-ID')} • Baru Saja`,
      title: payload.title,
      category: payload.category,
      points: penalty,
      actionTaken: payload.actionTaken,
      recordedBy: currentUser?.name || 'Ustadz Salman Al-Farisi',
      status: 'Dalam Pembinaan',
      syncStatus: syncFlag,
    };

    setViolations((prev) => [newViolation, ...prev]);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === payload.studentId
          ? { ...s, disciplineScore: Math.max(0, s.disciplineScore - penalty) }
          : s
      )
    );

    const notifTitle = `Catatan Pembinaan Kedisiplinan (${payload.category})`;
    const notifBody = `Terdapat catatan pembinaan asrama untuk ${studentName}: "${payload.title}". Tindakan: ${payload.actionTaken}.`;

    const newNotif: NotificationItem = {
      id: `NTF-${Date.now()}`,
      targetRole: 'wali',
      title: notifTitle,
      message: notifBody,
      category: 'Kedisiplinan',
      createdAt: 'Baru saja',
      isRead: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    NotificationService.sendLocalNotification({
      title: notifTitle,
      body: notifBody,
      category: 'Kedisiplinan',
      targetRoute: '/(wali)/discipline',
    }).catch(() => {});
  };

  const addPermissionRequest = (payload: {
    studentId: string;
    type: 'Pulang' | 'Sakit' | 'Keluarga' | 'Kegiatan';
    reason: string;
    startDate: string;
    endDate: string;
    pickupPerson: string;
    supportingLatitude?: number;
    supportingLongitude?: number;
    supportingAccuracyMeters?: number;
  }) => {
    const apiPayload = {
      student_id: payload.studentId,
      type: payload.type,
      reason: payload.reason,
      start_date: payload.startDate,
      end_date: payload.endDate,
      pickup_person: payload.pickupPerson,
      supporting_latitude: payload.supportingLatitude,
      supporting_longitude: payload.supportingLongitude,
      supporting_accuracy_m: payload.supportingAccuracyMeters,
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Perizinan',
      actionLabel: `Pengajuan Izin ${payload.type}`,
      endpoint: API_ENDPOINTS.PERMISSIONS.CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitPermission(apiPayload, key),
    });

    const studentObj = students.find((s) => s.id === payload.studentId);
    const locationText =
      typeof payload.supportingLatitude === 'number' &&
      typeof payload.supportingLongitude === 'number'
        ? `Lokasi Pendukung GPS: ${payload.supportingLatitude.toFixed(5)}, ${payload.supportingLongitude.toFixed(5)} (±${payload.supportingAccuracyMeters ?? '-'} m) • Info pendukung, bukan bukti otomatis`
        : 'Menunggu Verifikasi Pos Asrama';

    const newPerm: PermissionRecord = {
      id: `PRM-${Date.now()}`,
      studentId: payload.studentId,
      studentName: studentObj ? studentObj.name : 'Muhammad Zaki',
      roomNumber: studentObj ? studentObj.roomNumber : 'Kamar 03',
      type: payload.type,
      reason: payload.reason,
      startDate: payload.startDate,
      endDate: payload.endDate,
      pickupPerson: payload.pickupPerson,
      locationCheckpoint: locationText,
      supportingLatitude: payload.supportingLatitude,
      supportingLongitude: payload.supportingLongitude,
      supportingAccuracyMeters: payload.supportingAccuracyMeters,
      status: 'Menunggu',
      approvedBy: '-',
      syncStatus: syncFlag,
    };

    setPermissions((prev) => [newPerm, ...prev]);
  };

  const updatePermissionStatus = (
    permissionId: string,
    newStatus: 'Disetujui' | 'Ditolak' | 'Sudah Kembali'
  ) => {
    const apiPayload = {
      new_status: newStatus,
      approved_by: currentUser?.name || 'Ustadz Salman Al-Farisi',
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Perizinan',
      actionLabel: `Verifikasi Izin: ${newStatus}`,
      endpoint: API_ENDPOINTS.PERMISSIONS.UPDATE_STATUS(permissionId),
      method: 'PATCH',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) =>
        IhsankuRepository.updatePermissionStatus(permissionId, apiPayload, key),
    });

    const targetPerm = permissions.find((p) => p.id === permissionId);

    setPermissions((prev) =>
      prev.map((p) =>
        p.id === permissionId
          ? {
              ...p,
              status: newStatus,
              approvedBy: currentUser?.name || 'Ustadz Salman Al-Farisi',
              locationCheckpoint:
                newStatus === 'Disetujui'
                  ? 'Diverifikasi Musyrif di Pos Gerbang Utama'
                  : newStatus === 'Sudah Kembali'
                  ? 'Check-In Asrama Terverifikasi Musyrif'
                  : 'Permohonan Ditolak Musyrif',
              syncStatus: syncFlag,
            }
          : p
      )
    );

    if (targetPerm) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === targetPerm.studentId
            ? {
                ...s,
                boardingStatus: newStatus === 'Disetujui' ? 'Izin Keluar' : 'Di Asrama',
              }
            : s
        )
      );

      const notifTitle = `Status Perizinan Asrama: ${newStatus}`;
      const notifBody = `Permohonan izin (${targetPerm.type}) untuk ${targetPerm.studentName} telah diperbarui menjadi "${newStatus}".`;

      const newNotif: NotificationItem = {
        id: `NTF-${Date.now()}`,
        targetRole: 'wali',
        title: notifTitle,
        message: notifBody,
        category: 'Perizinan',
        createdAt: 'Baru saja',
        isRead: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      NotificationService.sendLocalNotification({
        title: notifTitle,
        body: notifBody,
        category: 'Perizinan',
        targetRoute: '/(musyrif)/permissions',
      }).catch(() => {});
    }
  };

  const addPatrolLocationLog = (payload: {
    dormitoryArea: string;
    notes: string;
    latitude: number;
    longitude: number;
    accuracyMeters: number | null;
    distanceFromPesantrenMeters: number;
    motionLevel?: string;
  }) => {
    const apiPayload = {
      musyrif_id: currentUser?.id || 'USR-MSY-01',
      musyrif_name: currentUser?.name || 'Ustadz Salman Al-Farisi',
      dormitory_area: payload.dormitoryArea,
      notes: payload.notes,
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracy_meters: payload.accuracyMeters,
      distance_from_pesantren_m: payload.distanceFromPesantrenMeters,
      motion_level: payload.motionLevel,
    };

    const syncFlag = enqueueAndDispatchMutation({
      moduleName: 'Patroli LBS',
      actionLabel: `Patroli ${payload.dormitoryArea}`,
      endpoint: API_ENDPOINTS.PATROL.CREATE,
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.submitPatrolLog(apiPayload, key),
    });

    const newLog: PatrolLocationLog = {
      id: `PTL-${Date.now()}`,
      musyrifId: apiPayload.musyrif_id,
      musyrifName: apiPayload.musyrif_name,
      dormitoryArea: payload.dormitoryArea,
      notes: payload.notes,
      latitude: payload.latitude,
      longitude: payload.longitude,
      accuracyMeters: payload.accuracyMeters,
      distanceFromPesantrenMeters: payload.distanceFromPesantrenMeters,
      motionLevel: payload.motionLevel,
      recordedAt: new Date().toLocaleString('id-ID'),
      syncStatus: syncFlag,
    };

    setPatrolLogs((prev) => [newLog, ...prev]);
  };

  const payInvoice = (paymentId: string, paymentMethod: string) => {
    const refCode = `IHS-PAY-${Math.floor(100000 + Math.random() * 900000)}`;
    const apiPayload = { payment_method: paymentMethod };

    enqueueAndDispatchMutation({
      moduleName: 'Keuangan',
      actionLabel: `Pembayaran Tagihan ${paymentId}`,
      endpoint: API_ENDPOINTS.PAYMENTS.PAY(paymentId),
      method: 'POST',
      payload: apiPayload as unknown as Record<string, unknown>,
      executeOnline: (key) => IhsankuRepository.payInvoice(paymentId, apiPayload, key),
    });

    setPayments((prev) =>
      prev.map((pay) =>
        pay.id === paymentId
          ? {
              ...pay,
              paidAmount: pay.amount,
              status: 'Lunas',
              paymentMethod,
              paidAt: `${new Date().toLocaleDateString('id-ID')} • Baru Saja`,
              referenceCode: refCode,
            }
          : pay
      )
    );

    const paidTarget = payments.find((p) => p.id === paymentId);
    if (paidTarget) {
      const notifTitle = `Pembayaran Lunas: ${paidTarget.title}`;
      const notifBody = `Terima kasih, pembayaran sebesar Rp${paidTarget.amount.toLocaleString('id-ID')} melalui ${paymentMethod} telah diterima (Ref: ${refCode}).`;
      const newNotif: NotificationItem = {
        id: `NTF-${Date.now()}`,
        targetRole: 'wali',
        title: notifTitle,
        message: notifBody,
        category: 'Keuangan',
        createdAt: 'Baru saja',
        isRead: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      NotificationService.sendLocalNotification({
        title: notifTitle,
        body: notifBody,
        category: 'Keuangan',
        targetRoute: '/(wali)/payment-history',
      }).catch(() => {});
    }
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        authSession,
        isHydratingSession,
        loginAsRole,
        loginWithCredentials,
        refreshAuthSession,
        logout,
        isOnboardingVisible,
        openOnboarding,
        completeOrSkipOnboarding,
        resetAllOnboarding,
        networkState,
        setNetworkState,
        toggleOfflineMode,
        deviceNetwork,
        isSyncing,
        lastSyncError,
        syncQueue,
        triggerManualSync,
        simulateSyncFailure,
        simulateDataConflict,
        resolveConflict,
        apiTransportMode,
        switchApiTransportMode,
        mockFailureMode,
        setMockFailure,
        apiLogs,
        isLoadingApiData,
        apiDataError,
        refreshDataFromApi,
        notificationPermission,
        expoPushToken,
        registerPushNotifications,
        sendTestLocalNotification,
        lifecycleState,
        lifecycleHistory,
        students,
        attendances,
        grades,
        tahfidzRecords,
        violations,
        permissions,
        healthRecords,
        payments,
        notifications,
        libraryLoans,
        cashlessTransactions,
        patrolLogs,
        saveBatchAttendance,
        addGradeRecord,
        addTahfidzRecord,
        addViolationRecord,
        addPermissionRequest,
        updatePermissionStatus,
        addPatrolLocationLog,
        payInvoice,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return context;
};
