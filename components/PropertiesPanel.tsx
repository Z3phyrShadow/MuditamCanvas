import React, { useContext, useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Button } from 'react-native';
import { CanvasContext } from '../contexts/CanvasContext';
import MyPicker from './Picker';

const PropertiesPanel = () => {
  const { selectedComponent, updateComponent } = useContext(CanvasContext);
  const [props, setProps] = useState<any>({});

  useEffect(() => {
    if (selectedComponent) {
      setProps(selectedComponent.props);
    }
  }, [selectedComponent]);

  if (!selectedComponent) {
    return (
      <View style={styles.container}>
        <Text>Select a component to edit its properties.</Text>
      </View>
    );
  }

  const handlePropChange = (key: string, value: any) => {
    setProps({ ...props, [key]: value });
  };

  const handleUpdate = () => {
    if (updateComponent.current) {
      updateComponent.current({ ...selectedComponent, props });
    }
  };

  const renderProps = () => {
    if (!selectedComponent) return null;

    switch (selectedComponent.type) {
      case 'Text':
        if (props.text === undefined) return null;
        return (
          <View>
            <Text>Text:</Text>
            <TextInput
              style={styles.input}
              value={props.text}
              onChangeText={(text) => handlePropChange('text', text)}
            />
          </View>
        );
      case 'Image':
        if (!props.source) return null;
        return (
          <View>
            <Text>Image URL:</Text>
            <TextInput
              style={styles.input}
              value={props.source.uri}
              onChangeText={(uri) => handlePropChange('source', { uri })}
            />
            <Text>Width:</Text>
            <TextInput
              style={styles.input}
              value={props.width.toString()}
              onChangeText={(width) => handlePropChange('width', parseInt(width, 10))}
              keyboardType="numeric"
            />
            <Text>Height:</Text>
            <TextInput
              style={styles.input}
              value={props.height.toString()}
              onChangeText={(height) => handlePropChange('height', parseInt(height, 10))}
              keyboardType="numeric"
            />
          </View>
        );
      case 'Price':
        if (props.value === undefined) return null;
        return (
          <View>
            <Text>Price:</Text>
            <TextInput
              style={styles.input}
              value={props.value}
              onChangeText={(value) => handlePropChange('value', value)}
              keyboardType="numeric"
            />
          </View>
        );
      case 'Container':
        if (!props.style) return null;
        return (
          <View>
            <Text>Width:</Text>
            <TextInput
              style={styles.input}
              value={props.style.width ? props.style.width.toString() : ''}
              onChangeText={(width) => handlePropChange('style', { ...props.style, width: parseInt(width, 10) })}
              keyboardType="numeric"
            />
            <Text>Height:</Text>
            <TextInput
              style={styles.input}
              value={props.style.height ? props.style.height.toString() : ''}
              onChangeText={(height) => handlePropChange('style', { ...props.style, height: parseInt(height, 10) })}
              keyboardType="numeric"
            />
            <Text>Flex Direction:</Text>
            <MyPicker
              selectedValue={props.style.flexDirection}
              onValueChange={(flexDirection) => handlePropChange('style', { ...props.style, flexDirection })}
              items={[
                { label: 'Column', value: 'column' },
                { label: 'Row', value: 'row' },
              ]}
            />
            <Text>Justify Content:</Text>
            <MyPicker
              selectedValue={props.style.justifyContent}
              onValueChange={(justifyContent) => handlePropChange('style', { ...props.style, justifyContent })}
              items={[
                { label: 'Flex Start', value: 'flex-start' },
                { label: 'Flex End', value: 'flex-end' },
                { label: 'Center', value: 'center' },
                { label: 'Space Between', value: 'space-between' },
                { label: 'Space Around', value: 'space-around' },
              ]}
            />
            <Text>Align Items:</Text>
            <MyPicker
              selectedValue={props.style.alignItems}
              onValueChange={(alignItems) => handlePropChange('style', { ...props.style, alignItems })}
              items={[
                { label: 'Flex Start', value: 'flex-start' },
                { label: 'Flex End', value: 'flex-end' },
                { label: 'Center', value: 'center' },
                { label: 'Stretch', value: 'stretch' },
              ]}
            />
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Properties</Text>
      {renderProps()}
      <Button title="Update" onPress={handleUpdate} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 250,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#ddd',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 5,
    marginBottom: 10,
  },
});

export default PropertiesPanel;