import {StyleSheet} from 'react-native';
import state from '../components/service/state/state';
import async_state from '../components/service/state/async_state';

class PublicCss {
  styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      width: state.wDisplay,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 50,
    },
    btnContainer: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-evenly',
    },
    btnContainer_sb: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    containerAgregation: {
      flex: 1,
      width: state.wDisplay,
      padding: 10,
      // alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      // top: 30,
    },
    containerAgregationTop: {
      flex: 1,
      width: state.wDisplay,
      padding: 10,
      // alignItems: 'center',
      // justifyContent: 'center',
      gap: 10,
      // top: 30,
    },
    modalContainerTop: {
      position: 'absolute',
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 50,
      zIndex: 99,
      top: -50,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: async_state.black_theme ? 'black' : 'white',
    },
    listContainer: {
      flex: 1,
      width: state.wDisplay,
      gap: 5,
      // justifyContent: 'flex-start',
      // alignItems: 'flex-start',
    },
    hd7: {
      height: state.hDisplay * 0.7,
    },
  });
}
export default new PublicCss();
