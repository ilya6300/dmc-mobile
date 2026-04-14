import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import state_1c from '../service/state/state_1c';
import { ItemCardDocument } from './ItemCardDocument';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import { tasksGreen } from '../../style/var_style';
import state from '../service/state/state';

export const ListCardDocument = observer(() => {
  return (
    <ScrollView style={styles.containerList}>
      {state_1c.document_1c.doc_products.map(d => (
        <ItemCardDocument d={d} key={d.product_string_uid} />
      ))}
    </ScrollView>
  );
});

const styles = StyleSheet.create({
  containerList: {
    width: state.wDisplay * 0.96,
      maxHeight: state.hDisplay * 0.2,
    borderWidth: state_1c.document_1c.doc_products.length >= 2 ? 1 : 0,
    borderColor: tasksGreen,
    borderRadius: 8,
    padding: 7,
  },
});
