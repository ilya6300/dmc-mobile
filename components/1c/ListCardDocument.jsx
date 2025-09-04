import React from 'react';
import {ScrollView} from 'react-native';
import state_1c from '../service/state/state_1c';
import {ItemCardDocument} from './ItemCardDocument';
import {observer} from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';

export const ListCardDocument = observer(() => {
  return (
    <ScrollView style={PublicCss.styles.w100}>
      {state_1c.document_1c.doc_products.map(d => (
        <ItemCardDocument d={d} key={d.product_string_uid} />
      ))}
    </ScrollView>
  );
});
