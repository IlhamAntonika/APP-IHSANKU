import React from 'react';
import { render } from '@testing-library/react-native';
import { StatusBadge } from '../../components/cards/AppCards';

describe('components/StatusBadge', () => {
  test.each([
    ['success', 'LUNAS', '✓'],
    ['warning', 'MENUNGGU', '⏱'],
    ['error', 'TERLAMBAT', '!'],
    ['info', 'INFO', '•'],
  ] as const)('menampilkan label dan ikon untuk tone %s', async (tone, label, icon) => {
    const { getByText } = await render(<StatusBadge label={label} tone={tone} />);
    expect(getByText(`${icon} ${label}`)).toBeTruthy();
  });

  test('status selalu disertai teks sehingga tidak bergantung pada warna saja', async () => {
    const { getByText } = await render(<StatusBadge label="AKTIF" />);
    expect(getByText(/AKTIF/)).toBeTruthy();
  });
});
