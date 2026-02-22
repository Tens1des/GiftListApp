import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { items, lists, scrape } from '../api/client';
import { theme } from '../theme';

export function AddItemScreen({ navigation, route }: any) {
  const listId = route?.params?.listId as string;
  const itemId = route?.params?.itemId as string | undefined;
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingUrl, setFetchingUrl] = useState(false);

  useEffect(() => {
    if (!itemId || !listId) return;
    (async () => {
      try {
        const list = await lists.getOne(listId);
        const item = list.items.find((i) => i.id === itemId);
        if (item) {
          setTitle(item.title);
          setUrl(item.url || '');
          setPrice(item.price != null ? String(item.price) : '');
          setImageUrl(item.imageUrl || '');
        }
      } catch {}
    })();
  }, [itemId, listId]);

  const fetchFromUrl = async () => {
    const u = url.trim();
    if (!u) {
      Alert.alert('Вставьте ссылку на товар');
      return;
    }
    setFetchingUrl(true);
    try {
      const data = await scrape.fetchUrl(u);
      if (data.title) setTitle(data.title);
      if (data.imageUrl) setImageUrl(data.imageUrl);
      if (data.price != null) setPrice(String(data.price));
    } catch {
      Alert.alert('Не удалось подтянуть данные по ссылке');
    } finally {
      setFetchingUrl(false);
    }
  };

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('Ошибка', 'Введите название подарка');
      return;
    }
    setLoading(true);
    try {
      const numPrice = price.trim() ? parseFloat(price.replace(',', '.')) : undefined;
      if (itemId) {
        await items.update(itemId, {
          title: title.trim(),
          url: url.trim() || undefined,
          price: numPrice,
          imageUrl: imageUrl.trim() || undefined,
        });
      } else {
        await items.create(listId, {
          title: title.trim(),
          url: url.trim() || undefined,
          price: numPrice,
          imageUrl: imageUrl.trim() || undefined,
        });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось сохранить');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.emoji}>{itemId ? '✏️' : '🎁'}</Text>
          <Text style={styles.title}>{itemId ? 'Редактировать подарок' : 'Добавить подарок'}</Text>
        </View>

        <View style={styles.urlBlock}>
          <TextInput
            style={styles.input}
            placeholder="Ссылка на товар (для автозаполнения)"
            placeholderTextColor={theme.colors.textMuted}
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            keyboardType="url"
          />
          <TouchableOpacity
            style={[styles.fetchBtn, fetchingUrl && styles.fetchBtnDisabled]}
            onPress={fetchFromUrl}
            disabled={fetchingUrl}
            activeOpacity={0.85}
          >
            {fetchingUrl ? (
              <ActivityIndicator size="small" color={theme.colors.textInverse} />
            ) : (
              <Text style={styles.fetchBtnText}>✨ Подтянуть название и картинку</Text>
            )}
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Название подарка"
          placeholderTextColor={theme.colors.textMuted}
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="Цена (число)"
          placeholderTextColor={theme.colors.textMuted}
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Ссылка на картинку"
          placeholderTextColor={theme.colors.textMuted}
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={save}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>{itemId ? 'Сохранить' : 'Добавить'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xl * 2 },
  hero: { alignItems: 'center', marginBottom: theme.spacing.xl },
  emoji: { fontSize: 48, marginBottom: theme.spacing.sm },
  title: { fontSize: 22, fontWeight: '800', color: theme.colors.text },
  urlBlock: { marginBottom: theme.spacing.sm },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.bgCardMint,
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  fetchBtn: {
    backgroundColor: theme.colors.mint,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  fetchBtnDisabled: { opacity: 0.7 },
  fetchBtnText: { color: theme.colors.text, fontWeight: '700', fontSize: 15 },
  button: {
    backgroundColor: theme.colors.coral,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginTop: theme.spacing.md,
    shadowColor: theme.colors.coral,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 16 },
});
