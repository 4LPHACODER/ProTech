import AuthForm from '@/components/AuthForm';
import Button from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const LoginScreen = () => {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AuthForm
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
      />
      <Button title="Login" onPress={handleLogin} />
      <Pressable onPress={() => router.push('/signup')} style={styles.textButton}>
        <Text style={styles.linkText}>Create Account</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    transform: [{ translateY: -100 }], // moved up a bit
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  error: {
    color: 'red',
    marginBottom: 12,
  },
  textButton: {
    marginTop: 12,
    alignSelf: 'center',
  },
  linkText: {
    color: '#1e88e5', // plain blue text, no background
    textDecorationLine: 'none',
  },
});

export default LoginScreen;