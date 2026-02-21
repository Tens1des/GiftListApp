import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';

export function OpenByLinkScreen({ navigation }: any) {
  const [input, setInput] = useState('');

  const open = () => {
    const t = input.trim();
    if (!t) {
      Alert.alert('Вставьте ссылку или код списка');
      return;
    }
    let shareId = t;
    try {
      const url = new URL(t);
      const match = url.pathname.match(/\/share\/([^/]+)/) || url.pathname.match(/\/([a-zA-Z0-9_-]{10,})/);
      if (match) shareId = match[1];
    } catch {
      // не URL — считаем кодом
    }
    navigation.navigate('ViewShared', { shareId });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🔗</Text>
        <Text style={styles.title}>Открыть по ссылке</Text>
        <Text style={styles.hint}>Вставьте ссылку на вишлист или код списка</Text>
      </View>
      <TextInput
        style={styles.input}
        placeholder="https://... или код списка"
        placeholderTextColor={theme.colors.textMuted}
        value={input}
        onChangeText={setInput}
        autoCapitalize="none"
      />
      <TouchableOpacity style={styles.button} onPress={open} activeOpacity={0.85}>
        <Text style={styles.buttonText}>Открыть</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.lg },
  hero: { alignItems: 'center', marginBottom: theme.spacing.xl },
  emoji: { fontSize: 56, marginBottom: theme.spacing.sm },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.text },
  hint: { fontSize: 14, color: theme.colors.textMuted, marginTop: theme.spacing.xs },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.bgCardMint,
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    fontSize: 16,
    color: theme.colors.text,
  },
  button: {
    backgroundColor: theme.colors.teal,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    shadowColor: theme.colors.teal,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 16 },
});
