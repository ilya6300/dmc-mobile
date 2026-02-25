import { View, Text, ActivityIndicator } from 'react-native';
import React from 'react';
import PublicCss from '../../../style/PublicCss';
import { tasksGreen } from '../../../style/var_style';

export const Loader_v1 = () => {
  return (
    <View style={PublicCss.styles.modalContainer}>
      <ActivityIndicator size="large" color={tasksGreen} />
    </View>
  );
};
