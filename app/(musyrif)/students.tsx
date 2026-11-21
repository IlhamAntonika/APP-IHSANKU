import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { AppInput, SegmentedTabs } from '../../components/forms/AppForms';
import { StatusBadge } from '../../components/cards/AppCards';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 2. Daftar Santri Asrama — Musyrif (app/(musyrif)/students.tsx)
 * Menampilkan santri per kamar asrama, status keberadaan, dan skor kedisiplinan (FR-007).
 */
export default function MusyrifStudentsScreen() {
  const router = useRouter();
  const { students } = useApp();
  const [query, setQuery] = useState('');
  const [roomFilter, setRoomFilter] = useState('Semua');

  const filtered = students.filter((s) => {
    const matchName =
      s.name.toLowerCase().includes(query.toLowerCase()) || s.nis.includes(query);
    const matchRoom = roomFilter === 'Semua' || s.roomNumber === roomFilter;
    return matchName && matchRoom;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Daftar Santri Asrama"
        subtitle="Asrama Putra Gedung Al-Fath"
        showBack={true}
        fallbackRoute="/(musyrif)/dashboard"
      />

      <ScrollView contentContainerStyle={styles.content}>
        <AppInput
          label="Cari Nama atau NIS Santri Asrama"
          value={query}
          onChangeText={setQuery}
          placeholder="Ketik nama santri..."
        />

        <SegmentedTabs
          options={['Semua', 'Kamar 03', 'Kamar 04', 'Kamar 05']}
          selected={roomFilter}
          onSelect={setRoomFilter}
        />

        {filtered.map((s) => (
          <TouchableOpacity
            key={s.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/(musyrif)/student-detail',
                params: { studentId: s.id },
              } as any)
            }
            accessibilityRole="button"
            accessibilityLabel={`Lihat detail santri asrama ${s.name}`}
          >
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.nameText}>{s.name}</Text>
                <Text style={styles.subText}>
                  {s.roomNumber} • NIS: {s.nis}
                </Text>
              </View>
              <StatusBadge
                label={s.boardingStatus}
                tone={
                  s.boardingStatus === 'Di Asrama'
                    ? 'success'
                    : s.boardingStatus === 'Izin Keluar'
                    ? 'warning'
                    : 'info'
                }
              />
            </View>
            <View style={styles.divider} />
            <View style={styles.bottomRow}>
              <Text style={styles.metaText}>
                Skor Disiplin: {s.disciplineScore}/100 • Mutaba&apos;ah: {s.mutabaahRate}%
              </Text>
              <Text style={styles.linkText}>Detail ›</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <RoleBottomNav role="musyrif" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});
