import React from 'react';
import { Text, StyleSheet } from 'react-native';

const Price = ({ value, style }) => <Text style={[styles.price, style]}>${value}</Text>;

const styles = StyleSheet.create({
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
    padding: 10,
    minWidth: 50,
  },
});

export default Price;