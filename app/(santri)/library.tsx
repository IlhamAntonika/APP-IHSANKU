import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { AppHeader } from '../../components/navigation/AppHeader';
import { RoleBottomNav } from '../../components/navigation/RoleBottomNav';
import { StatusBadge } from '../../components/cards/AppCards';
import { LIST_PERF_PROPS } from '../../components/common/listConfig';
import { Colors } from '../../constants/colors';
import { Spacing, Radius } from '../../constants/spacing';

/**
 * 3. Perpustakaan — Santri (app/(santri)/library.tsx)
 * Menampilkan daftar kitab dan buku yang sedang dipinjam beserta status pengembalian (FR-035).
 */
export default function SantriLibraryScreen() {
  const { libraryLoans } = useApp();

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppHeader
        title="Perpustakaan Pesantren"
        subtitle="Daftar Pinjaman Kitab & Buku Bacaan"
        showBack={true}
        fallbackRoute="/(santri)/dashboard"
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.content}
        data={libraryLoans}
        keyExtractor={(item) => item.id}
        {...LIST_PERF_PROPS}
        renderItem={({ item: book }) => (
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bookTitle}>{book.bookTitle}</Text>
                <Text style={styles.authorText}>Penulis: {book.author}</Text>
              </View>
              <StatusBadge
                label={book.status}
                tone={book.status === 'Dipinjam' ? 'warning' : 'success'}
              />
            </View>
            <View style={styles.divider} />
            <Text style={styles.metaText}>Kode Koleksi: {book.bookCode}</Text>
            <Text style={styles.metaText}>Tanggal Pinjam: {book.borrowDate}</Text>
            <Text style={styles.metaText}>Batas Pengembalian: {book.dueDate}</Text>
          </View>
        )}
      />

      <RoleBottomNav role="santri" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    flex: 1,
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
  bookTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  authorText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
});
