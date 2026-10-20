import {View} from 'react-native';
import React from 'react';
import ListVersion from './ListVersion';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { observer } from 'mobx-react-lite';

const Version = observer(({setListVisible, listVivible}) => {
  return (
    <View style={[PublicCss.styles.hd65, {width: state.wDisplay * 0.9}]}>
      <BtnStyle title="Назад" onPress={() => setListVisible(!listVivible)} />
      <ListVersion />
    </View>
  );
});


export default Version;
