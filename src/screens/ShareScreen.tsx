import React from 'react';
import { Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE } from '../config';
import { theme } from '../theme';

export function ShareScreen({ route }: any) {
  const shareId = route?.params?.shareId as string;
  const title = route?.params?.title as string;
  const link = `${API_BASE}/share/${shareId}`;
  const shareUrl = link.replace(/^https?:\/\//, 'https://');

  const handleShare = () => {
    Share.share({
      message: `Мой вишлист "${title}": ${shareUrl}`,
      title: 'Вишлист',
      url: shareUrl,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <View style={styles.hero}>
        <Text style={styles.emoji}>📤</Text>
        <Text style={styles.title}>Поделиться списком</Text>
        <Text style={styles.subtitle}>
          Ссылка работает без регистрации — друзья смогут смотреть и резервировать подарки
        </Text>
      </View>
      <View style={styles.urlCard}>
        <Text selectable style={styles.url}>
          {shareUrl}
        </Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={handleShare} activeOpacity={0.85}>
        <Text style={styles.buttonText}>Поделиться</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: theme.spacing.lg },
  hero: { alignItems: 'center', marginBottom: theme.spacing.xl },
  emoji: { fontSize: 56, marginBottom: theme.spacing.sm },
  title: { fontSize: 24, fontWeight: '800', color: theme.colors.text, textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  urlCard: {
    backgroundColor: theme.colors.bgCardViolet,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.violet,
  },
  url: { fontSize: 14, color: theme.colors.violet, fontWeight: '500' },
  button: {
    backgroundColor: theme.colors.violet,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    shadowColor: theme.colors.violet,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  buttonText: { color: theme.colors.textInverse, fontWeight: '700', fontSize: 16 },
});
