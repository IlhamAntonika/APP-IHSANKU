import { ApiError } from '../../types/api/common';
import {
  mapUserToDTO,
  parseAuthTokenDTO,
  parseUserDTO,
  safeJsonParse,
} from '../../types/api/parsers';

const validUserDTO = {
  id: 'USR-001',
  name: 'Ustadz Salman Al-Farisi',
  role: 'ustadz',
  role_label: 'Ustadz / Guru',
  identifier: 'NIP. 19900101',
  identifier_label: 'NIP',
  email: 'salman@ihsanku.id',
  phone: '081234567890',
  unit: 'Halaqah Al-Farisi',
  linked_student_id: 'STD-001',
};

const validTokenDTO = {
  access_token: 'access-token-abc',
  refresh_token: 'refresh-token-xyz',
  token_type: 'Bearer',
  expires_in: 3600,
  issued_at: new Date().toISOString(),
  auth_provider: 'jwt_credentials',
  is_mock_token: true,
};

describe('types/api/parsers', () => {
  describe('parseUserDTO', () => {
    test('memvalidasi dan memetakan user DTO ke domain UserAccount', () => {
      const user = parseUserDTO(validUserDTO);
      expect(user.id).toBe('USR-001');
      expect(user.name).toBe('Ustadz Salman Al-Farisi');
      expect(user.role).toBe('ustadz');
      expect(user.roleLabel).toBe('Ustadz / Guru');
      expect(user.linkedStudentId).toBe('STD-001');
    });

    test('menolak role yang tidak dikenali', () => {
      expect(() => parseUserDTO({ ...validUserDTO, role: 'admin' })).toThrow(ApiError);
    });

    test('menolak payload non-object', () => {
      expect(() => parseUserDTO(null)).toThrow(ApiError);
      expect(() => parseUserDTO('string')).toThrow(ApiError);
    });

    test('menolak field wajib yang hilang atau bertipe salah', () => {
      const { name, ...withoutName } = validUserDTO;
      expect(() => parseUserDTO(withoutName)).toThrow(/name/);
      expect(() => parseUserDTO({ ...validUserDTO, email: 123 })).toThrow(/email/);
    });
  });

  describe('parseAuthTokenDTO', () => {
    test('menormalisasi token_type menjadi Bearer', () => {
      const token = parseAuthTokenDTO({ ...validTokenDTO, token_type: 'lainnya' });
      expect(token.token_type).toBe('Bearer');
      expect(token.access_token).toBe('access-token-abc');
      expect(token.expires_in).toBe(3600);
    });

    test('menolak expires_in yang bukan angka', () => {
      expect(() => parseAuthTokenDTO({ ...validTokenDTO, expires_in: '3600' })).toThrow(ApiError);
    });

    test('menolak payload token tidak valid', () => {
      expect(() => parseAuthTokenDTO([])).toThrow(ApiError);
    });
  });

  describe('mapUserToDTO', () => {
    test('menghasilkan kontrak JSON snake_case', () => {
      const dto = mapUserToDTO({
        id: 'USR-9',
        name: 'Wali Santri',
        role: 'wali',
        roleLabel: 'Wali Santri',
        identifier: '0812',
        identifierLabel: 'Nomor HP',
        email: 'wali@ihsanku.id',
        phone: '0812',
        unit: 'Keluarga Ahmad',
        linkedStudentId: 'STD-1',
      });
      expect(dto).toMatchObject({
        id: 'USR-9',
        role: 'wali',
        role_label: 'Wali Santri',
        linked_student_id: 'STD-1',
      });
    });
  });

  describe('safeJsonParse', () => {
    test('mem-parsing JSON valid', () => {
      const result = safeJsonParse<{ ok: boolean }>('{"ok":true}');
      expect(result.ok).toBe(true);
    });

    test('melempar ApiError VALIDATION_ERROR untuk JSON tidak valid', () => {
      try {
        safeJsonParse('bukan-json');
        throw new Error('seharusnya melempar');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect((error as ApiError).code).toBe('VALIDATION_ERROR');
      }
    });
  });
});
