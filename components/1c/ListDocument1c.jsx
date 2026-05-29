import { View, Text, ScrollView, RefreshControl } from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import state_1c from '../service/state/state_1c';
import { ItemDocument1C } from './ItemDocument1C';
import PublicCss from '../../style/PublicCss';

const ListDocument1c = observer(({ onRefresh, viewDocument, endVisible }) => {
  return (
    <ScrollView
      // onMomentumScrollEnd={tasksPaginations}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={onRefresh} />
      }
      style={PublicCss.styles.p1}
    >
      {state_1c.documents_1c
        .filter(doc => endVisible || doc.tsd_status_client !== 'done')
        .map(d => (
          <ItemDocument1C d={d} key={d.doc_uid} viewDocument={viewDocument} />
        ))}
    </ScrollView>
  );
});

export default ListDocument1c;
