import { View, Text } from 'react-native';
import React, { useEffect, useLayoutEffect } from 'react';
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
    // setHeaderVisible(true);
    const resDate = await getDate();
    if (resDate) {
      await apiRequest1c.getAllDocunets();
      console.log(
        'getDocumets',
        state_1c.dateStart,
        state_1c.dateEnd,
        state_1c.documents_1c,
      );
    }
  };

  // setHeaderVisible(true);
  useEffect(() => {
    getDocumets();
  }, []);

  if (state_1c.dateStart !== null) {
    if (state_1c.document_1c === null) {
      return (
        <View style={PublicCss.styles.containerPosiTop}>
          <DateInputUI />
          {state_1c.documents_1c.length !== 0 ? (
            <ListDocument1c
              onRefresh={() => getDocumets()}
              viewDocument={viewDocument}
            />
          ) : (
            <GrayInfo text="Нет документов за выбранный период" />
          )}
        </View>
      );
    } else {
      return (
        <Document1C
        // setHeaderVisible={setHeaderVisible}
        />
      );
    }
  }
});
