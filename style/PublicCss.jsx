import { StyleSheet } from 'react-native';
import state from '../components/service/state/state';
import async_state from '../components/service/state/async_state';
import { error, mastBlue, tasksGreen, whiteBack } from './var_style';
import { makeAutoObservable, computed } from 'mobx';
import state_aggregation from '../components/service/state/state_aggregation';

class PublicCss {
  constructor() {
    makeAutoObservable(this, {
      styles: computed,
    });
  }

  get fs5() {
    return state.wDisplay * 0.15;
  }

  getHeightChildren = () => {
    // Если кнопка меню видна
    if (state.status_bar.visible) {
      const height = state.hDisplay - 35 - 20;
      return height;
    } else {
      const height = state.hDisplay - 35 - 20;
      return height;
    }
  };

  getPaddingChildren = () => {
    // Если кнопка меню видна
    if (state.status_bar.visible) {
      return 50;
    } else {
      return 0;
    }
  };

  get styles() {
    void async_state.element_color;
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
      btnContainerRow: {
        flexDirection: 'row',
        gap: 10,
        flexWrap: 'wrap',
      },
      flxRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
      },
      heightContainerSb: {
        height: '70%',
        flexDirection: 'column',
        justifyContent: 'space-between',
      },
      heightContainerSb100: {
        flex: 1,
        flexDirection: 'column',
        gap: 0,
      },
      h100Sb: {
        flex: 1,
        gap: 0,
        justifyContent: 'space-between',
        padding: 10,
        backgroundColor:
          async_state.black_theme && !async_state.scan_camera
            ? 'black'
            : !async_state.black_theme && !async_state.scan_camera
            ? 'white'
            : 'none',
        alignItems: 'center',
        alignContent: 'center',
      },
      containerAgregation: {
        width: state.wDisplay,
        paddingLeft: 10,
        paddingRight: 10,
        padding: 3,
        paddingTop: 5,
        height: '100%',
        justifyContent: 'space-between',
        alignItems: 'center',
        alignContent: 'center',
      },
      containerSet: {
        width: state.wDisplay,
        paddingLeft: 10,
        paddingRight: 10,
        padding: 3,
        paddingTop: 5,
        height: '100%',
        justifyContent: 'flex-start',
        alignItems: 'center',
        alignContent: 'center',
      },
      containerScrollView: {
        height: 'auto',
        width: state.wDisplay,
        padding: 5,
        gap: state.hDisplay * 0.003,
      },
      containerAgregationTop: {
        flex: 1,
        width: state.wDisplay,
        padding: 10,
        justifyContent: 'center',
        gap: 10,
      },
      containerPosiTop: {
        flex: 1,
        width: state.wDisplay,
        padding: 10,
        alignItems: 'center',
        gap: 20,
      },
      modalContainerTop: {
        position: 'absolute',
        flex: 1,
        justifyContent: 'center',
        gap: 35,
        zIndex: 99,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor:
          async_state.black_theme && !async_state.scan_camera
            ? 'black'
            : !async_state.black_theme && !async_state.scan_camera
            ? 'white'
            : 'none',
        paddingLeft: 15,
        paddingRight: 15,
        width: '100%',
        height: state.hDisplay,
      },
      listContainer: {
        gap: 5,
      },
      hd7: {
        height: state.hDisplay * 0.7,
      },
      hd65: {
        height: state.hDisplay * 0.65,
      },
      flex1: {
        height:
          state_aggregation.type_aggretion !== 'serialization'
            ? state.hDisplay * 0.69
            : state.hDisplay * 0.65,
        justifyContent: 'space-between',
      },
      flex1Cam: {
        flex: 1,
        gap: state.hDisplay * 0.01,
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
        backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
        // padding: 5,
        borderRadius: 6,
      },
      backgroundTextMin: {
        fontSize: 17,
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
      icon32: {
        width: 32,
        height: 32,
      },
      indicatorOnline: {
        width: 15,
        height: 15,
        borderRadius: 50,
      },
      posiRelative: {
        position: 'relative',
      },
      posiAbsolute: {
        position: 'absolute',
      },
      infoList1: {
        gap: 3,
        width: '100%',
        marginBottom: 3,
      },
      containerTasksList: {
        flex: 1,
        gap: 5,
        width: state.wDisplay * 0.9,
        maxWidth: 380,
      },
    });
  }
}

export default new PublicCss();
