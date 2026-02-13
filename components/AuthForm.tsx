import React from 'react';
import { Image, StyleSheet, Text, TextInput, View } from 'react-native';

type Props = {
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
};

const logo = require('../assets/images/ProTech.png');

export default function AuthForm({ email, setEmail, password, setPassword }: Props) {
  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} resizeMode="contain" />
      <Text style={styles.label}>Email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        placeholder="you@example.com"
      />
      <Text style={styles.label}>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholder="••••••••"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginBottom: 16, alignItems: 'center' },
  logo: { width: 280, height: 180, marginBottom: 24 }, // larger logo
  label: { alignSelf: 'flex-start', marginBottom: 6, color: '#333' },
  input: {
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
});