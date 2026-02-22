import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSharedList } from '../hooks/useSharedListSocket';
import { share } from '../api/client';
import { theme } from '../theme';

export function ViewSharedListScreen({ route, navigation }: any) {
  const shareId = route?.params?.shareId as string;
  const { list, loading, error, reload } = useSharedList(shareId);
  const [contribAmount, setContribAmount] = useState<{ [key: string]: string }>({});
  const [guestName, setGuestName] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const handleReserve = async (itemId: string) => {
    if (list?.items.find((i) => i.id === itemId)?.reserved) return;
    setBusy(itemId);
    try {
      await share.reserve(shareId, itemId, guestName.trim() || undefined);
      reload();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось зарезервировать');
    } finally {
      setBusy(null);
    }
  };

  const handleContribute = async (itemId: string) => {
    const raw = contribAmount[itemId];
    const amount = raw ? parseFloat(raw.replace(',', '.')) : NaN;
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Введите сумму');
      return;
    }
    setBusy(itemId);
    try {
      await share.contribute(shareId, itemId, amount, guestName.trim() || undefined);
      setContribAmount((prev) => ({ ...prev, [itemId]: '' }));
      reload();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось внести вклад');
    } finally {
      setBusy(null);
    }
  };

  if (loading && !list) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.bg }]}>
        <ActivityIndicator size="large" color={theme.colors.teal} />
      </View>
    );
  }
  if (error || !list) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.bg }]}>
        <Text style={styles.errorEmoji}>😕</Text>
        <Text style={styles.error}>{error || 'Список не найден'}</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Назад</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.bg }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>{list.title}</Text>
        {list.occasion ? (
          <View style={styles.occasionBadge}>
            <Text style={styles.occasion}>{list.occasion}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.guestBlock}>
        <Text style={styles.guestLabel}>Ваше имя (друзья увидят, кто резервирует)</Text>
        <TextInput
          style={styles.guestInput}
          placeholder="Необязательно"
          placeholderTextColor={theme.colors.textMuted}
          value={guestName}
          onChangeText={setGuestName}
        />
      </View>

      {list.items.map((item) => (
        <View key={item.id} style={styles.card}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
          ) : (
            <View style={[styles.thumb, styles.thumbPlaceholder]}>
              <Text style={styles.thumbEmoji}>🎁</Text>
            </View>
          )}
          <View style={styles.cardBody}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            {item.price != null && <Text style={styles.price}>{item.price} ₽</Text>}
            {item.reserved ? (
              <View style={styles.reservedBadge}>
                <Text style={styles.reservedText}>
                  ✓ Зарезервировано {item.reservedBy ? `— ${item.reservedBy}` : ''}
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.reserveBtn, busy === item.id && styles.reserveBtnDisabled]}
                onPress={() => handleReserve(item.id)}
                disabled={!!busy}
                activeOpacity={0.85}
              >
                <Text style={styles.reserveBtnText}>
                  {busy === item.id ? '...' : 'Зарезервировать подарок'}
                </Text>
              </TouchableOpacity>
            )}
            {item.price != null && item.price > 0 && (
              <>
                <View style={styles.progressWrap}>
                  <View
                    style={[
                      styles.progressBar,
                      {
                        width: `${Math.min(100, (item.contributedTotal / item.price) * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.contributed}>
                  Собрано {item.contributedTotal} ₽ из {item.price} ₽
                </Text>
                {item.contributedTotal < item.price && (
                  <View style={styles.contributeRow}>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="Сумма"
                      placeholderTextColor={theme.colors.textMuted}
                      value={contribAmount[item.id] || ''}
                      onChangeText={(v) => setContribAmount((p) => ({ ...p, [item.id]: v }))}
                      keyboardType="decimal-pad"
                    />
                    <TouchableOpacity
                      style={[styles.contributeBtn, busy === item.id && styles.contributeBtnDisabled]}
                      onPress={() => handleContribute(item.id)}
                      disabled={!!busy}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.contributeBtnText}>Скинуться</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.85}>
        <Text style={styles.backBtnText}>← Назад</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: theme.spacing.lg },
  errorEmoji: { fontSize: 48, marginBottom: theme.spacing.sm },
  error: { color: theme.colors.danger, marginBottom: theme.spacing.lg, textAlign: 'center', fontWeight: '600' },
  header: { padding: theme.spacing.lg, paddingBottom: theme.spacing.sm },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.text },
  occasionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.bgCardAmber,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: theme.radius.full,
    marginTop: theme.spacing.sm,
  },
  occasion: { color: theme.colors.amber, fontWeight: '600', fontSize: 14 },
  guestBlock: { paddingHorizontal: theme.spacing.lg, marginBottom: theme.spacing.lg },
  guestLabel: { fontSize: 13, color: theme.colors.textMuted, marginBottom: 6 },
  guestInput: {
    borderWidth: 2,
    borderColor: theme.colors.bgCardMint,
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: theme.colors.bgCard,
    marginHorizontal: theme.spacing.lg,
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
  thumbPlaceholder: { backgroundColor: theme.colors.bgCardAmber, justifyContent: 'center', alignItems: 'center' },
  thumbEmoji: { fontSize: 36 },
  cardBody: { flex: 1, padding: theme.spacing.md },
  itemTitle: { fontWeight: '700', fontSize: 16, color: theme.colors.text },
  price: { color: theme.colors.teal, marginTop: 4, fontWeight: '600' },
  reservedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.bgCardMint,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: theme.radius.full,
    marginTop: 8,
  },
  reservedText: { color: theme.colors.success, fontWeight: '600', fontSize: 13 },
  reserveBtn: {
    backgroundColor: theme.colors.violet,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    marginTop: 8,
  },
  reserveBtnDisabled: { opacity: 0.6 },
  reserveBtnText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 14 },
  progressWrap: {
    height: 8,
    backgroundColor: theme.colors.bgCardMint,
    borderRadius: theme.radius.full,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBar: { height: '100%', backgroundColor: theme.colors.mint, borderRadius: theme.radius.full },
  contributed: { fontSize: 12, color: theme.colors.teal, marginTop: 4, fontWeight: '500' },
  contributeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  amountInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: theme.colors.bgCardMint,
    borderRadius: theme.radius.sm,
    padding: 10,
    fontSize: 16,
    color: theme.colors.text,
  },
  contributeBtn: { backgroundColor: theme.colors.mint, paddingVertical: 10, paddingHorizontal: 16, borderRadius: theme.radius.sm },
  contributeBtnDisabled: { opacity: 0.6 },
  contributeBtnText: { color: theme.colors.text, fontWeight: '700', fontSize: 14 },
  button: {
    backgroundColor: theme.colors.teal,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginHorizontal: theme.spacing.lg,
  },
  buttonText: { color: theme.colors.textInverse, fontWeight: '700' },
  backBtn: { margin: theme.spacing.lg, padding: theme.spacing.md, alignItems: 'center' },
  backBtnText: { color: theme.colors.coral, fontWeight: '700', fontSize: 16 },
});
