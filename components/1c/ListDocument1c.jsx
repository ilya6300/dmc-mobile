import {View, Text, ScrollView} from 'react-native';
import React from 'react';
import {observer} from 'mobx-react-lite';
import state_1c from '../service/state/state_1c';
import {ItemDocument1C} from './ItemDocument1C';

const ListDocument1c = observer(() => {
  return (
    <ScrollView>
      {state_1c.documets_1c.map(d => (
        <ItemDocument1C d={d} key={d.doc_uid} />
      ))}
    </ScrollView>
  );
});

export default ListDocument1c;
