import {View, Text, ScrollView, StyleSheet} from 'react-native';
import React from 'react';
import state_version from '../service/state/state_version';
import ItremVersion from './ItremVersion';
import PublicCss from '../../style/PublicCss';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';

const ListVersion = observer(() => {

  const styles = StyleSheet.create({
    modalContainer: {
      position: 'absolute',
      // height: state.hDisplay,
      height: '100%',
      width: '100%',
      zIndex: 99,
      top: state.hDisplay * 0.1,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: async_state.black_theme ? 'black' : 'white',
    },
  });

  return (
    <ScrollView style={styles.modalContainer}>
      {state_version.version.map(v => (
        <ItremVersion v={v} key={v.id}/>
      ))}
    </ScrollView>
  );
});



export default ListVersion;
