import { View, Text, Switch } from 'react-native';
import React from 'react';

export const SwitchBtn = props => {
  return (
    <Switch
      thumbColor={props.active ? '#2196f3' : '#dadbdb'}
      trackColor={{ true: '#545455', false: '#545455' }}
      onValueChange={props.onValueChange}
      value={props.active}
    />
  );
};
