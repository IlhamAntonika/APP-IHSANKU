import {
  ApiError,
  isRetryableHttpStatus,
  mapHttpStatusToErrorCode,
} from '../../types/api/common';

describe('types/api/common', () => {
  test('mapHttpStatusToErrorCode memetakan status HTTP ke kode error yang tepat', () => {
    expect(mapHttpStatusToErrorCode(400)).toBe('BAD_REQUEST');
    expect(mapHttpStatusToErrorCode(401)).toBe('UNAUTHORIZED');
    expect(mapHttpStatusToErrorCode(403)).toBe('FORBIDDEN');
    expect(mapHttpStatusToErrorCode(404)).toBe('NOT_FOUND');
    expect(mapHttpStatusToErrorCode(408)).toBe('TIMEOUT');
    expect(mapHttpStatusToErrorCode(409)).toBe('CONFLICT');
    expect(mapHttpStatusToErrorCode(429)).toBe('RATE_LIMITED');
    expect(mapHttpStatusToErrorCode(500)).toBe('SERVER_ERROR');
    expect(mapHttpStatusToErrorCode(503)).toBe('SERVER_ERROR');
    expect(mapHttpStatusToErrorCode(418)).toBe('UNKNOWN');
  });

  test('isRetryableHttpStatus hanya menandai error sementara sebagai retryable', () => {
    expect(isRetryableHttpStatus(408)).toBe(true);
    expect(isRetryableHttpStatus(429)).toBe(true);
    expect(isRetryableHttpStatus(500)).toBe(true);
    expect(isRetryableHttpStatus(503)).toBe(true);
    expect(isRetryableHttpStatus(504)).toBe(true);
    expect(isRetryableHttpStatus(505)).toBe(false);
    expect(isRetryableHttpStatus(400)).toBe(false);
    expect(isRetryableHttpStatus(401)).toBe(false);
    expect(isRetryableHttpStatus(409)).toBe(false);
  });

  test('ApiError menyimpan status, kode, retryable, dan details', () => {
    const error = new ApiError({
      message: 'Konflik data',
      statusCode: 409,
      code: 'CONFLICT',
      retryable: false,
      details: { conflictLocalValue: 'lokal' },
    });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApiError');
    expect(error.statusCode).toBe(409);
    expect(error.code).toBe('CONFLICT');
    expect(error.retryable).toBe(false);
    expect(error.details).toEqual({ conflictLocalValue: 'lokal' });
  });
});
