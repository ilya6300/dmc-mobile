import { View, Button } from 'react-native';
import React from 'react';

export const BtnStyle = props => {
  return (
    <View style={props.style}>
      <Button
        color={props.color}
        title={props.title}
        onPress={props.onPress}
        disabled={props.disabled}
      />
    </View>
  );
};
