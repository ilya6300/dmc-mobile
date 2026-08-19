import {
  View,
  StyleSheet,
  // Pressable,
  TouchableOpacity,
  Text,
} from 'react-native';
import React from 'react';
// import apiRequest from '../api/api.request';
// import state from '../state/state';
import { MyText } from '../../UI/MyText';
import { observer } from 'mobx-react-lite';
import state_diagostik from '../state/state_diagostik';
// import { ModalUI_v1 } from '../../UI/modal/ModalUI_v1';

export const PingServer = observer(({ setModalStatistics }) => {
  // const [modalStatistics, setModalStatistics] = useState(true);

  return (
    <View style={styles.onlineContainer}>
      <View style={styles.portWrapper}>
        {/* <MyText>80</MyText> */}
        <TouchableOpacity
          onPress={() => setModalStatistics(true)}
          style={styles.indicatorAllContainer}
        >
          {state_diagostik.port_list?.map(port => (
            <Text
              style={[{ backgroundColor: port.color }, styles.tileIndicator]}
            >
              {Number(port.port) === 8025
                ? port.port
                : String(port.port).slice(2)}
            </Text>
          ))}
        </TouchableOpacity>
      </View>
      {/* <ModalUI_v1
        flag={modalStatistics}
        setFlag={setModalStatistics}
      ></ModalUI_v1> */}
    </View>
  );
});

const styles = StyleSheet.create({
  onlineContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    // gap: 20,
    // position: 'absolute',
    // bottom: 5,
  },
  indicatorAllContainer: {
    display: 'flex',
    flexDirection: 'row',
    gap: 0,
    borderRadius: 6,
    borderWidth: 1,
    overflow: 'hidden',
    borderColor: '#fff0',
    gap: 1,
  },
  tileIndicator: {
    width: 'auto',
    // height: 20,
    textAlign: 'center',
    color: '#d2d2d2',
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 8,
    paddingRight: 8,
  },
  portWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});
