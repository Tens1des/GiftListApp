import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { lists } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

type ListItem = { id: string; title: string; occasion: string | null; shareId: string };

export function ListsScreen({ navigation }: any) {
  const { logout } = useAuth();
  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await lists.getAll();
      setItems(data);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = navigation.addListener?.('focus', load);
    load();
    return () => (typeof unsub === 'function' ? unsub() : undefined);
  }, [load, navigation]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.bg }]}>
        <ActivityIndicator size="large" color={theme.colors.teal} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Мои вишлисты</Text>
          <Text style={styles.subtitle}>Списки подарков для друзей и близких</Text>
        </View>
        <TouchableOpacity onPress={() => logout()} style={styles.logoutBtn}>
          <Text style={styles.logout}>Выйти</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate('AddList')}
        activeOpacity={0.85}
      >
        <Text style={styles.addBtnEmoji}>+</Text>
        <Text style={styles.addBtnText}>Новый вишлист</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.openLink}
        onPress={() => navigation.navigate('OpenByLink')}
        activeOpacity={0.85}
      >
        <Text style={styles.openLinkEmoji}>🔗</Text>
        <Text style={styles.linkText}>Открыть по ссылке</Text>
      </TouchableOpacity>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📋</Text>
            <Text style={styles.emptyTitle}>Пока нет списков</Text>
            <Text style={styles.emptySubtitle}>Создайте первый вишлист и поделитесь с друзьями</Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const accent = theme.cardAccents[index % theme.cardAccents.length];
          return (
            <TouchableOpacity
              style={[styles.card, { borderLeftColor: accent, borderLeftWidth: 6 }]}
              onPress={() => navigation.navigate('ListDetail', { listId: item.id })}
              activeOpacity={0.8}
            >
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.occasion ? (
                <View style={styles.occasionWrap}>
                  <Text style={[styles.occasion, { color: accent }]}>{item.occasion}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  title: { fontSize: 26, fontWeight: '800', color: theme.colors.text },
  subtitle: { fontSize: 14, color: theme.colors.textMuted, marginTop: 2 },
  logoutBtn: { padding: theme.spacing.xs },
  logout: { color: theme.colors.rose, fontSize: 15, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.teal,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.sm,
    gap: theme.spacing.xs,
    shadowColor: theme.colors.teal,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  addBtnEmoji: { fontSize: 22, color: theme.colors.textInverse, fontWeight: '700' },
  addBtnText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 16 },
  openLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.bgCardViolet,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  openLinkEmoji: { fontSize: 18 },
  linkText: { color: theme.colors.violet, fontWeight: '600', fontSize: 15 },
  listContent: { paddingBottom: theme.spacing.xl },
  card: {
    backgroundColor: theme.colors.bgCard,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.sm,
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  occasionWrap: { marginTop: theme.spacing.xs },
  occasion: { fontSize: 14, fontWeight: '600' },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
    paddingHorizontal: theme.spacing.lg,
    backgroundColor: theme.colors.bgCardAmber,
    borderRadius: theme.radius.lg,
    marginTop: theme.spacing.md,
  },
  emptyEmoji: { fontSize: 48, marginBottom: theme.spacing.sm },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  emptySubtitle: { fontSize: 14, color: theme.colors.textMuted, marginTop: 4, textAlign: 'center' },
});
