import React from 'react';
import { Text, StyleSheet } from 'react-native';

const MyText = ({ text, style }) => <Text style={[styles.text, style]}>{text}</Text>;

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: 10,
    minWidth: 50,
  },
});

export default MyText;