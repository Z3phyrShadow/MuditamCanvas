import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet } from 'react-native';

const MyImage = ({ source, style, width, height }) => <Image source={source} style={[styles.image, style, { width, height }]} draggable={false} />;

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
});

export default MyImage;