import { View, Text, Switch } from 'react-native';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import PublicCss from '../../style/PublicCss';
import apiRequest1c from '../service/api/api.request.1c';
import { observer } from 'mobx-react-lite';
import state_1c from '../service/state/state_1c';
import ListDocument1c from './ListDocument1c';
import { DateInputUI } from '../UI/input/DateInputUI';
import async_state from '../service/state/async_state';
import { MyText } from '../UI/MyText';
import { Document1C } from './Document1C';
import { GrayInfo } from '../UI/GrayInfo';

export const Component1C = observer(() => {
  const getDate = async () => {
    try {
      if (state_1c.dateStart === null || state_1c.dateEnd === null) {
        let start = new Date();
        state_1c.transformDate(start);
        start = new Date(start.setDate(start.getDate() - 7));
        state_1c.setParameters('dateStart', start);
        state_1c.setParameters('dateEnd', new Date());
      }
      return true;
    } catch (e) {
      console.error(e);
    }
  };

  const viewDocument = async document => {
    state_1c.setParameters('document_1c_comment', document.doc_comment);
    await apiRequest1c.getDocumentUUID(document.doc_uid);
  };

  const getDocumets = async () => {
    const resDate = await getDate();
    if (resDate) {
      setTimeout(async () => {
        await apiRequest1c.getAllDocunets();
      }, 200);
    }
  };

  useEffect(() => {
    getDocumets();
  }, []);

  const [endVisible, setEndVisible] = useState(false);
  const [messageEndVisible, setMessageEndVisible] = useState(
    'Показать завершённые',
  );

  const changeVisibleEndDocs = () => {
    if (!endVisible) {
      setEndVisible(true);
      setMessageEndVisible('Cкрыть завершённые');
    } else {
      setEndVisible(false);
      setMessageEndVisible('Показать завершённые');
    }
  };

  if (state_1c.dateStart !== null) {
    if (state_1c.document_1c === null) {
      return (
        <View style={PublicCss.styles.containerAgregation}>
          <View>
            <DateInputUI />
            <View style={PublicCss.styles.btnContainer_sb}>
              <MyText>{messageEndVisible}</MyText>
              <Switch
                thumbColor={endVisible ? '#2196f3' : '#f4f3f4'}
                trackColor={endVisible ? '#767577' : '#81b0ff'}
                onValueChange={changeVisibleEndDocs}
                value={endVisible}
              />
            </View>
          </View>
          {state_1c.documents_1c.length !== 0 ? (
            <ListDocument1c
              onRefresh={() => getDocumets()}
              viewDocument={viewDocument}
              endVisible={endVisible}
            />
          ) : (
            <GrayInfo text="Нет документов за выбранный период" />
          )}
        </View>
      );
    } else {
      return <Document1C />;
    }
  }
});
