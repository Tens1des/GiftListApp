import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { theme } from '../theme';

export function RegisterScreen({ navigation }: { navigation: { navigate: (name: string) => void } }) {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Ошибка', 'Введите email и пароль');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Ошибка', 'Пароль не менее 6 символов');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password);
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <View style={styles.hero}>
        <Text style={styles.emoji}>✨</Text>
        <Text style={styles.title}>Регистрация</Text>
        <Text style={styles.subtitle}>Создайте аккаунт и начните собирать вишлисты</Text>
      </View>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={theme.colors.textMuted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Пароль (мин. 6 символов)"
          placeholderTextColor={theme.colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.coral} style={styles.loader} />
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleRegister} activeOpacity={0.85}>
            <Text style={styles.buttonText}>Зарегистрироваться</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.navigate('Login')}
          disabled={loading}
        >
          <Text style={styles.linkText}>Уже есть аккаунт? </Text>
          <Text style={styles.linkTextBold}>Войти</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: theme.spacing.lg },
  hero: { alignItems: 'center', marginBottom: theme.spacing.xl },
  emoji: { fontSize: 56, marginBottom: theme.spacing.sm },
  title: { fontSize: 28, fontWeight: '800', color: theme.colors.text, textAlign: 'center' },
  subtitle: { fontSize: 15, color: theme.colors.textMuted, marginTop: theme.spacing.xs },
  form: { paddingHorizontal: theme.spacing.xs },
  input: {
    borderWidth: 2,
    borderColor: theme.colors.bgCardViolet,
    backgroundColor: theme.colors.bgCard,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  button: {
    backgroundColor: theme.colors.coral,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    marginTop: theme.spacing.sm,
    shadowColor: theme.colors.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: { color: theme.colors.textInverse, fontSize: 17, fontWeight: '700' },
  loader: { marginTop: theme.spacing.lg },
  link: { flexDirection: 'row', justifyContent: 'center', marginTop: theme.spacing.lg, flexWrap: 'wrap' },
  linkText: { color: theme.colors.textMuted, fontSize: 15 },
  linkTextBold: { color: theme.colors.teal, fontSize: 15, fontWeight: '700' },
});
