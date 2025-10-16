import React from 'react';
import { Picker } from '@react-native-picker/picker';

const MyPicker = ({ selectedValue, onValueChange, items }) => {
  return (
    <Picker selectedValue={selectedValue} onValueChange={onValueChange}>
      {items.map((item) => (
        <Picker.Item key={item.label} label={item.label} value={item.value} />
      ))}
    </Picker>
  );
};

export default MyPicker;