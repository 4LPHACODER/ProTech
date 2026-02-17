import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

type Props = {
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  editable?: boolean;
};

export default function AuthForm({
  email,
  setEmail,
  password,
  setPassword,
  editable = true,
}: Props) {
  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, !editable && styles.disabled]}
        placeholder="Email"
        placeholderTextColor="rgba(255, 255, 255, 0.5)"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        editable={editable}
        selectTextOnFocus={editable}
      />
      <TextInput
        style={[styles.input, !editable && styles.disabled]}
        placeholder="Password"
        placeholderTextColor="rgba(255, 255, 255, 0.5)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        editable={editable}
        selectTextOnFocus={editable}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  disabled: {
    opacity: 0.5,
  },
});