import {View, Text} from 'react-native';
import React, {useEffect} from 'react';
import PublicCss from '../../style/PublicCss';
import apiRequest1c from '../service/api/api.request.1c';
import {observer} from 'mobx-react-lite';
import state_1c from '../service/state/state_1c';
import ListDocument1c from './ListDocument1c';
import {DateInputUI} from '../UI/input/DateInputUI';

export const Component1C = observer(() => {
  const getDocumets = async () => {
    await apiRequest1c.getAllDocunets();
  };
  useEffect(() => {
    getDocumets();
  }, []);
  return (
    <View style={PublicCss.styles.containerAgregation}>
      <DateInputUI />
      {state_1c.documets_1c.length !== 0 ? (
        <ListDocument1c />
      ) : (
        <Text>Нет документов</Text>
      )}
    </View>
  );
});
