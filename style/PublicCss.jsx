import { StyleSheet } from 'react-native';
import state from '../components/service/state/state';
import async_state from '../components/service/state/async_state';
import { error, mastBlue, tasksGreen, whiteBack } from './var_style';
import { makeAutoObservable, computed } from 'mobx';

class PublicCss {
  constructor() {
    makeAutoObservable(this, {
      styles: computed,
    });
  }

  get fs5() {
    return state.wDisplay * 0.15;
  }

  get styles() {
    return StyleSheet.create({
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
        alignItems: 'center',
      },
      flxRow: {
        flexDirection: 'row',
        alignItems: 'center',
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
        gap: state.hDisplay * 0.003,
        top: 25,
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
      hd65: {
        height: state.hDisplay * 0.65,
      },
      mb10: {
        marginBottom: 10,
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
        borderRadius: 6,
      },
      backgroundTextMin: {
        fontSize: 17,
        // textAlign: 'center',
        backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
        padding: 2,
        borderRadius: 6,
      },
      p1: {
        padding: 1,
      },
      p3: {
        padding: 3,
      },
      modalThemeContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
      },
      modalVisibleThemeContainer: {
        height: 250,
        width: '99%',
        backgroundColor: '#000000d6',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 30,
        padding: 15,
        borderTopLeftRadius: 18,
        borderTopRightRadius: 18,
      },
      whiteText: {
        color: 'white',
      },
      blueText: {
        color: mastBlue,
      },
      redRow: {
        backgroundColor: '#df2727e0',
        borderColor: error,
        borderWidth: 1,
        marginBottom: 2,
        paddingTop: 5,
        paddingBottom: 5,
        paddingLeft: 4,
        borderRadius: 3,
        color: 'white',
      },
    });
  }
}

export default new PublicCss();
