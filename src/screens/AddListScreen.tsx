import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { lists } from '../api/client';
import { theme } from '../theme';

export function AddListScreen({ navigation, route }: any) {
  const editId = route?.params?.listId as string | undefined;
  const [title, setTitle] = useState('');
  const [occasion, setOccasion] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!title.trim()) {
      Alert.alert('Ошибка', 'Введите название списка');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await lists.update(editId, { title: title.trim(), occasion: occasion.trim() || undefined });
      } else {
        await lists.create(title.trim(), occasion.trim() || undefined);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>{editId ? '✏️' : '📝'}</Text>
        <Text style={styles.title}>{editId ? 'Редактировать список' : 'Новый вишлист'}</Text>
      </View>
      <TextInput
        style={styles.input}
        placeholder="Название списка (например: День рождения Маши)"
        placeholderTextColor={theme.colors.textMuted}
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Повод (необязательно)"
        placeholderTextColor={theme.colors.textMuted}
        value={occasion}
        onChangeText={setOccasion}
      />
      <TouchableOpacity
        style={[styles.button, saving && styles.buttonDisabled]}
        onPress={save}
        disabled={saving}
        activeOpacity={0.85}
      >
        <Text style={styles.buttonText}>{editId ? 'Сохранить' : 'Создать'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.lg },
  hero: { alignItems: 'center', marginBottom: theme.spacing.xl },
  emoji: { fontSize: 48, marginBottom: theme.spacing.sm },
  title: { fontSize: 22, fontWeight: '800', color: theme.colors.text },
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
  button: {
    backgroundColor: theme.colors.amber,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginTop: theme.spacing.md,
    shadowColor: theme.colors.amber,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: theme.colors.text, fontWeight: '700', fontSize: 16 },
});
