import {View, Text} from 'react-native';
import React, {useEffect} from 'react';
import PublicCss from '../../style/PublicCss';
import apiRequest1c from '../service/api/api.request.1c';
import {observer} from 'mobx-react-lite';
import state_1c from '../service/state/state_1c';
import ListDocument1c from './ListDocument1c';
import {DateInputUI} from '../UI/input/DateInputUI';
import async_state from '../service/state/async_state';

export const Component1C = observer(() => {
  const getDate = () => {
    const start = new Date();
    state_1c.setParameters('dateStart', start);
    state_1c.setParameters('dateEnd', new Date());
  };

  const getDocumets = async () => {
    await apiRequest1c.getAllDocunets();
  };
  useEffect(() => {
    console.log('Component1C', async_state._1с, typeof async_state._1с);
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
