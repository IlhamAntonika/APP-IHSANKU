import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { AppButton, AppInput, SegmentedTabs } from '../../components/forms/AppForms';

describe('components/AppForms — UI & aksesibilitas', () => {
  test('AppButton memiliki role button, label aksesibilitas, dan memanggil onPress', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(<AppButton title="Simpan Data" onPress={onPress} />);

    const button = getByRole('button', { name: 'Simpan Data' });
    await fireEvent.press(button);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('AppButton nonaktif tidak memanggil onPress', async () => {
    const onPress = jest.fn();
    const { getByRole } = await render(
      <AppButton title="Kirim" onPress={onPress} disabled={true} />
    );

    await fireEvent.press(getByRole('button', { name: 'Kirim' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('SegmentedTabs menandai tab aktif dan memanggil onSelect', async () => {
    const onSelect = jest.fn();
    const { getByLabelText } = await render(
      <SegmentedTabs options={['Hadir', 'Izin']} selected="Hadir" onSelect={onSelect} />
    );

    expect(getByLabelText('Filter Hadir').props.accessibilityState).toEqual({ selected: true });
    expect(getByLabelText('Filter Izin').props.accessibilityState).toEqual({ selected: false });

    await fireEvent.press(getByLabelText('Filter Izin'));
    expect(onSelect).toHaveBeenCalledWith('Izin');
  });

  test('AppInput terhubung ke label aksesibilitas dan meneruskan perubahan teks', async () => {
    const onChangeText = jest.fn();
    const { getByLabelText } = await render(
      <AppInput label="Nama Santri" value="" onChangeText={onChangeText} />
    );

    await fireEvent.changeText(getByLabelText('Nama Santri'), 'Ahmad Fauzi');
    expect(onChangeText).toHaveBeenCalledWith('Ahmad Fauzi');
  });

  test('AppInput menampilkan pesan error validasi', async () => {
    const { getByText } = await render(
      <AppInput label="NIP" value="" onChangeText={jest.fn()} errorText="NIP wajib diisi" />
    );
    expect(getByText(/NIP wajib diisi/)).toBeTruthy();
  });
});
