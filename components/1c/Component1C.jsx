import {View, Text} from 'react-native';
import React, {useEffect} from 'react';
import PublicCss from '../../style/PublicCss';
import apiRequest1c from '../service/api/api.request.1c';

export const Component1C = () => {
  const getDocumets = async () => {
    await apiRequest1c.getAllDocunets();
  };
  useEffect(() => {
    getDocumets();
  }, []);
  return (
    <View style={PublicCss.styles.containerAgregation}>
      <Text>Component1C</Text>
    </View>
  );
};
