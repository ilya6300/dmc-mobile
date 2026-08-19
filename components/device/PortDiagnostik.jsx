import { View } from 'react-native';
import PublicCss from '../../style/PublicCss';
import state_diagostik from '../service/state/state_diagostik';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';


export const PortDiagnostik = observer(() => {
  return state_diagostik.port_list?.map(port => (
    <View key={port.port} style={PublicCss.styles.btnContainer_sb}>
      <MyText>порт: {port.port}</MyText>
      <View
        style={[
          PublicCss.styles.indicatorOnline,
          { backgroundColor: port.color },
        ]}
      ></View>
    </View>
  ));
});


