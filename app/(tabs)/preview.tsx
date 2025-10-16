import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Babel from '@babel/standalone';
import { ThemeProvider, DefaultTheme } from '@react-navigation/native';
import MyText from '../../components/Text';
import MyImage from '../../components/Image';
import Price from '../../components/Price';
import Container from '../../components/Container';

const RenderCode = ({ code }: { code: string }) => {
  try {
    const transformResult = Babel.transform(code, {
      presets: ['react'],
    });

    const transformedCode = transformResult ? transformResult.code : null;

    if (!transformedCode) {
      return <Text>Error: Transformed code is empty.</Text>;
    }

    const componentCode = transformedCode
      .replace(/import.*?;/g, '')
      .replace('export default MyCard;', '');

    const MyCard = new Function(
      'React',
      'MyText',
      'MyImage',
      'Price',
      'Container',
      'View',
      'StyleSheet',
      `${componentCode} return MyCard;`
    )(React, MyText, MyImage, Price, Container, View, StyleSheet);

    return <MyCard />;
  } catch (error) {
    return (
      <View>
        <Text style={styles.errorText}>Error rendering component:</Text>
        <Text style={styles.errorText}>{(error as Error).message}</Text>
        <Text>Check the console for more details.</Text>
      </View>
    );
  }
};

const PreviewScreen = () => {
  const { code } = useLocalSearchParams();

  return (
    <ThemeProvider value={DefaultTheme}>
      <View style={styles.container}>
        <Text style={styles.title}>Component Preview</Text>
        <View style={styles.previewContainer}>
          {typeof code === 'string' ? <RenderCode code={code} /> : <Text>No code provided</Text>}
        </View>
        <ScrollView style={styles.codeScrollView}>
          <Text style={styles.codeTitle}>Generated Code:</Text>
          <Text style={styles.codeText}>{code}</Text>
        </ScrollView>
      </View>
    </ThemeProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  previewContainer: {
    flex: 1,
    marginBottom: 20,
  },
  codeScrollView: {
    flex: 1,
  },
  codeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  codeText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  errorText: {
    color: 'red',
  },
});

export default PreviewScreen;