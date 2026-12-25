import React from 'react';
import { Text } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { DiagnosticsProvider, useDiagnostics } from '../../context/DiagnosticsContext';
import { subscribeApiRequestLogs } from '../../services/api/httpClient';
import { ApiRequestLog } from '../../types/api/common';

jest.mock('../../services/api/httpClient', () => ({
  subscribeApiRequestLogs: jest.fn(),
}));

const mockedSubscribe = subscribeApiRequestLogs as jest.MockedFunction<
  typeof subscribeApiRequestLogs
>;

function Probe() {
  const { apiLogs } = useDiagnostics();
  return <Text>{`logs:${apiLogs.length}`}</Text>;
}

const makeLog = (id: string): ApiRequestLog =>
  ({
    id,
    method: 'GET',
    url: '/students',
    status: 200,
    durationMs: 10,
    timestamp: '2026-12-23T00:00:00.000Z',
    headers: {},
  } as unknown as ApiRequestLog);

describe('DiagnosticsContext', () => {
  afterEach(() => {
    mockedSubscribe.mockReset();
  });

  it('mengekspos log API dari subscribeApiRequestLogs tanpa AppContext', async () => {
    let listener: ((logs: ApiRequestLog[]) => void) | null = null;
    mockedSubscribe.mockImplementation((cb) => {
      listener = cb;
      cb([]);
      return () => {};
    });

    const { getByText } = await render(
      <DiagnosticsProvider>
        <Probe />
      </DiagnosticsProvider>
    );

    expect(getByText('logs:0')).toBeTruthy();

    await act(async () => {
      listener?.([makeLog('log-1'), makeLog('log-2')]);
    });

    expect(getByText('logs:2')).toBeTruthy();
  });

  it('melempar error ketika dipakai di luar DiagnosticsProvider', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(render(<Probe />)).rejects.toThrow(
      'useDiagnostics harus digunakan di dalam DiagnosticsProvider'
    );
    errorSpy.mockRestore();
  });
});
