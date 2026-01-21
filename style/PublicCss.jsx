import { StyleSheet } from 'react-native';
import state from '../components/service/state/state';
import async_state from '../components/service/state/async_state';
import { tasksGreen, whiteBack } from './var_style';

class PublicCss {
  fs5 = state.wDisplay * 0.15;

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
    heightContainerSb: {
      // flex: 1,
      height: '70%',

      flexDirection: 'column',
      justifyContent: 'space-between',
    },
    heightContainerSb100: {
      flex: 1,
      flexDirection: 'column',
      gap: 0,

      // justifyContent: 'space-between',
    },
    h100Sb: {
      flex: 1,
      // flexDirection: 'column',
      gap: 0,
      justifyContent: 'space-between',
      padding: 10,
      backgroundColor: async_state.black_theme ? 'black' : 'white',
    },
    containerAgregation: {
      flex: 1,
      width: state.wDisplay,
      // height: state.hDisplay,
      padding: 5,
      // alignItems: 'center',
      // justifyContent: 'center',
      gap: state.hDisplay * 0.005,
      top: 22,
    },

    containerAgregationTop: {
      flex: 1,
      width: state.wDisplay,
      padding: 10,
      // alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    containerPosiTop: {
      flex: 1,
      width: state.wDisplay,
      // height: state.hDisplay * 0.7,
      // height: '100%',

      padding: 10,
      alignItems: 'center',
      // justifyContent: 'space-between',
      gap: 30,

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
    taskContainer: {
      marginBottom: 8,
      backgroundColor: tasksGreen,
      paddingLeft: 8,
      paddingRight: 8,
      paddingBottom: 12,
      paddingTop: 12,
      gap: 3,
      borderRadius: 15,
    },
    taskItemBody: {
      backgroundColor: whiteBack,
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      borderBottomLeftRadius: 15,
      borderBottomRightRadius: 15,
      padding: 10,
      justifyContent: 'space-between',
      // alignItems: 'flex-start',
    },
    w100: {
      width: '100%',
    },
    taskSerializationTextAmount: {
      color: tasksGreen,
      fontSize: 22,
      fontWeight: 'bold',
    },
    backgroundText: {
      fontSize: 17,
      // textAlign: 'center',
      backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
      padding: 5,
      borderRadius: 8,
    },
    p1: {
      padding: 1,
    },
    p3: {
      padding: 3,
    },
  });
}
export default new PublicCss();
