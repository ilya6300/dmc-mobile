import {View, ScrollView} from 'react-native';
import React from 'react';
import {ItemRowDebug} from './ItemRowDebug';
import PublicCss from '../../style/PublicCss';
import state_debug from '../service/state/state_debug';
import {MyText} from '../UI/MyText';

export const ListDebug = () => {
  return (
    <View style={PublicCss.styles.listContainer}>
      {state_debug.list_debug.length !== 0 ? (
        <ScrollView>
          {state_debug.list_debug.map(d => (
            <ItemRowDebug d={d} key={d.id} />
          ))}
        </ScrollView>
      ) : (
        <View>
          <MyText>Начните работать, чтобы здесь появились логи</MyText>
        </View>
      )}
    </View>
  );
};
