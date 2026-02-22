import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { lists, items } from '../api/client';
import { theme } from '../theme';

type Item = {
  id: string;
  title: string;
  url: string | null;
  price: number | null;
  imageUrl: string | null;
  reserved: boolean;
  contributedTotal: number;
};

export function ListDetailScreen({ navigation, route }: any) {
  const listId = route?.params?.listId as string;
  const [list, setList] = useState<{ id: string; title: string; shareId: string; items: Item[] } | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!listId) return;
    try {
      const data = await lists.getOne(listId);
      setList(data);
    } catch {
      setList(null);
    } finally {
      setLoading(false);
    }
  }, [listId]);

  useEffect(() => {
    load();
    const unsub = navigation.addListener?.('focus', load);
    return () => (typeof unsub === 'function' ? unsub() : undefined);
  }, [load, navigation]);

  const deleteItem = (itemId: string) => {
    Alert.alert('Удалить подарок?', undefined, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          try {
            await items.delete(itemId);
            load();
          } catch (e) {
            Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось удалить');
          }
        },
      },
    ]);
  };

  if (loading || !list) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.bg }]}>
        <ActivityIndicator size="large" color={theme.colors.teal} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>
          {list.title}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Share', { listId: list.id, shareId: list.shareId, title: list.title })}
          style={styles.shareBtn}
        >
          <Text style={styles.shareBtnText}>📤 Поделиться</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate('AddItem', { listId: list.id })}
        activeOpacity={0.85}
      >
        <Text style={styles.addBtnText}>+ Добавить подарок</Text>
      </TouchableOpacity>

      <FlatList
        data={list.items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🎀</Text>
            <Text style={styles.emptyTitle}>Пока нет подарков</Text>
            <Text style={styles.emptySubtitle}>Добавьте первый — название, ссылку, цену</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]}>
                <Text style={styles.thumbPlaceholderText}>🎁</Text>
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              {item.price != null && (
                <Text style={styles.price}>{item.price} ₽</Text>
              )}
              {item.reserved && (
                <View style={styles.reservedBadge}>
                  <Text style={styles.reservedText}>✓ Зарезервировано</Text>
                </View>
              )}
              {item.contributedTotal > 0 && (
                <View style={styles.progressWrap}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${Math.min(
                          100,
                          item.price && item.price > 0
                            ? (item.contributedTotal / item.price) * 100
                            : 0
                        )}%`,
                      },
                    ]}
                  />
                </View>
              )}
              {item.contributedTotal > 0 && (
                <Text style={styles.contributed}>
                  Собрано {item.contributedTotal} ₽
                  {item.price != null ? ` из ${item.price}` : ''}
                </Text>
              )}
              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('AddItem', { listId: list.id, itemId: item.id })}
                >
                  <Text style={styles.actionText}>✏️ Изменить</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteItem(item.id)}>
                  <Text style={styles.actionDanger}>🗑 Удалить</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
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
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  title: { fontSize: 22, fontWeight: '800', color: theme.colors.text, flex: 1 },
  shareBtn: {
    backgroundColor: theme.colors.violet,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.sm,
  },
  shareBtnText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 14 },
  addBtn: {
    backgroundColor: theme.colors.coral,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    shadowColor: theme.colors.coral,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  addBtnText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 16 },
  listContent: { paddingBottom: theme.spacing.xl },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
    backgroundColor: theme.colors.bgCardRose,
    borderRadius: theme.radius.lg,
  },
  emptyEmoji: { fontSize: 48, marginBottom: theme.spacing.sm },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  emptySubtitle: { fontSize: 14, color: theme.colors.textMuted, marginTop: 4 },
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  thumb: { width: 88, height: 88 },
  thumbPlaceholder: {
    backgroundColor: theme.colors.bgCardAmber,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbPlaceholderText: { fontSize: 36 },
  cardBody: { flex: 1, padding: theme.spacing.md },
  itemTitle: { fontWeight: '700', fontSize: 16, color: theme.colors.text },
  price: { color: theme.colors.teal, marginTop: 4, fontWeight: '600', fontSize: 15 },
  reservedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.bgCardMint,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: theme.radius.full,
    marginTop: 6,
  },
  reservedText: { color: theme.colors.success, fontWeight: '600', fontSize: 12 },
  progressWrap: {
    height: 8,
    backgroundColor: theme.colors.bgCardMint,
    borderRadius: theme.radius.full,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.mint,
    borderRadius: theme.radius.full,
  },
  contributed: { fontSize: 12, color: theme.colors.teal, marginTop: 4, fontWeight: '500' },
  actions: { flexDirection: 'row', marginTop: 10, gap: 16 },
  actionText: { color: theme.colors.violet, fontSize: 14, fontWeight: '600' },
  actionDanger: { color: theme.colors.danger, fontSize: 14, fontWeight: '600' },
});
