import React from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export function AppInput(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Colors.text3}
      {...props}
      style={[styles.input, props.style]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.text,
    fontSize: 15,
  },
});
