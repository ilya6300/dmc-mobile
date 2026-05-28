import {
  View,
  Text,
  Button,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
} from 'react-native';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import PublicCss from '../../style/PublicCss';
import { MyText } from '../UI/MyText';
import state_1c from '../service/state/state_1c';
import { error, my_lite_grey, tasksGreen } from '../../style/var_style';
import { observer } from 'mobx-react-lite';
import { ListCardDocument } from './ListCardDocument';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import apiRequest1c from '../service/api/api.request.1c';
import state from '../service/state/state';
import { CountCodeBar1C } from './CountCodeBar1C';
import { ListGroupCode } from './ListGroupCode';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import state_assets from '../service/state/state_assets';
// import {hideNavigationBar} from 'react-native-navigation-bar-color';

export const Document1C = observer(() => {
  const styles = StyleSheet.create({
    containerAgregation: {
      height: '100%',
      // height: PublicCss.getHeightChildren(),
      width: state.wDisplay,
      padding: 5,
      // gap: state.hDisplay * 0.003,
      // top: state.hDisplay * 0.05,
      justifyContent: 'space-between',
    },
    scrollContainerComment: {
      maxHeight: state.hDisplay * 0.11,
      borderWidth: state_1c.document_1c_comment.length > 50 ? 1 : 0,
      borderColor: tasksGreen,
      borderRadius: 8,
      paddingTop: 3,
      paddingLeft: 5,
      paddingRight: 5,
      marginBottom: 5,
    },
    scrollContainerError: {
      minHeight: state.hDisplay * 0.13,
      maxHeight: state.hDisplay * 0.13,
      borderWidth: state?.scan_message?.length > 70 ? 1 : 0,
      // borderColor: clsMsg,
      borderRadius: 8,
      paddingTop: 3,
      paddingLeft: 5,
      paddingRight: 5,
      marginBottom: 5,
    },
    MyPadding: {
      height: 12,
    },
    deleteListContainer: {
      marginTop: 10,
      minHeight: state.hDisplay * 0.243,
      maxHeight: state.hDisplay * 0.243,
      // flexGrow: 0, // Запрещает компоненту жадно расширяться
    },
    deleteRow: {
      color: 'white',
      borderWidth: 1,
      borderColor: error,
      borderStyle: 'solid',
      backgroundColor: '#df272766',
      paddingTop: 2,
      paddingBottom: 2,
      paddingLeft: 8,
      borderRadius: 4,
      marginBottom: 2,
    },
    btnRemoveList: {
      height: 35,
      width: 35,
    },
  });

  const [exitQuery, setExitQuery] = useState(false);
  const [exitStatus, setExitStatus] = useState(30);

  const updateStatusDocument = async status => {
    await apiRequest1c.postDocument1C({
      doc_uid: state_1c.document_1c.doc_uid,
      tsd_uid: state.device_id,
      doc_status: status,
    });
  };

  const setExitQueryFunc = status => {
    setExitStatus(status);
    setExitQuery(true);
  };

  const [clsMsg, setClsMsg] = useState('');
  const [visibleModalDelete, setVisibleModalDelete] = useState(false);
  const [deleteData, setDeleteData] = useState([]);

  useLayoutEffect(() => {
    state_1c.resetGroupList1C();
    updateStatusDocument(30);
  }, []);

  const checkStatusCodeFunc = async () => {
    try {
      const arrayPending = state_1c.groupList1C.find(
        el => el.name === 'pending',
      );
      const reqInterval = setInterval(async () => {
        if (arrayPending.length === 0) return clearInterval(reqInterval);
        if (arrayPending) {
          if (arrayPending.list.length !== 0) {
            arrayPending.list.forEach(async el => {
              await apiRequest1c.checkStatusCode(el);
            });
          }
        }
      }, 3000);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (
      state_1c.groupList1C.find(el => el.name === 'pending').list.length !== 0
    ) {
      checkStatusCodeFunc();
    }
  }, [state_1c.groupList1C.find(el => el.name === 'pending').list]);

  const closedDocument1C = () => {
    updateStatusDocument(60);
    state_1c.setParameters('document_1c', null);
  };

  const ModalDelete = () => {
    return (
      <>
        <MyText>Отсканируйте марки которые хотите удалить из документа</MyText>
        <ScrollView style={styles.deleteListContainer}>
          {deleteData.map(dm => (
            <Text style={styles.deleteRow}>{dm}</Text>
          ))}
        </ScrollView>
        <View style={PublicCss.styles.btnContainer_sb}>
          <BtnStyle
            title="Очист. список на удал."
            style={{ width: state.wDisplay * 0.45 }}
            onPress={() => setDeleteData([])}
          />
          <BtnStyle
            title="Удалить отск. марки"
            color={error}
            style={{ width: state.wDisplay * 0.45 }}
            onPress={deleteCodes}
          />
        </View>
      </>
    );
  };

  const InfoComponentRender = observer(() => {
    return (
      <>
        <MyText>{state_1c.document_1c.doc_name}</MyText>
        <ScrollView style={styles.scrollContainerComment}>
          <MyText>Комментарий: {state_1c.document_1c_comment} </MyText>
          <View style={styles.MyPadding}></View>
        </ScrollView>

        {!visibleModalDelete ? (
          <>
            <ScrollView
              style={[styles.scrollContainerError, { borderColor: clsMsg }]}
            >
              <Text style={{ color: clsMsg }}>{state.scan_message}</Text>
              <View style={styles.MyPadding}></View>
            </ScrollView>
            <ListCardDocument />
          </>
        ) : (
          <ModalDelete />
        )}
      </>
    );
  });

  const scanFuncAdd = async dm_id => {
    const res = await apiRequest1c.getDM1CID(
      state_1c.document_1c.doc_uid,
      dm_id.dm,
    );
    console.log('!scanFuncAdd', res);
    if (res.result) {
      state_1c.updateCountDocument1C(res);
      state_1c.updateGroupList1C({
        code: dm_id.dm,
        name: 'secuccesse', //secuccesse, padding, confirm
      });
      setClsMsg(tasksGreen);
    }
    // Временное решение нет в бд 1С
    // const codeNotFound = res.message.includes('не найден в базе 1с', res);
    //
    if (!res.result && res?.apply_to_download) {
      // state_1c.updateGroupList1C({
      //   code: dm_id.dm,
      //   name: 'pending', //secuccesse, pending, confirm
      // });
      setClsMsg(my_lite_grey);
    } else if (
      !res.result &&
      (!res?.apply_to_download || res?.apply_to_download === false)
    ) {
      setClsMsg(error);
    }
  };

  const scanFuncDelete = async dm_id => {
    setDeleteData(prev => [...prev, dm_id]);
  };

  const deleteCodes = async () => {
    try {
      for (const code of deleteData) {
        await apiRequest1c.deleteDM1CID(code);
      }
      setDeleteData([]);
    } catch (e) {
      console.error(e);
    }
  };

  const scanFunc = async dm_id => {
    if (!visibleModalDelete) {
      let scanAllowed = true;
      const checkDubleCodeArrays = state_1c.groupList1C.filter(
        a => a.name === 'secuccesse' || a.name === 'pending',
      );
      for (const item of checkDubleCodeArrays) {
        const codeID = item.list.find(i => i.code === dm_id.dm);
        if (codeID) {
          scanAllowed = false;
          break;
        }
      }
      if (scanAllowed) {
        await scanFuncAdd(dm_id);
      } else {
        state.visibleMessageServer(true, 'Код был отсканирован ранее', 'error');
      }
    } else {
      const codeID = deleteData.find(code => code === dm_id.dm);
      if (codeID) {
        return state.visibleMessageServer(
          true,
          'Код был отсканирован ранее и уже помечен на удаление',
          'error',
        );
      }
      await scanFuncDelete(dm_id.dm);
    }
  };

  // Вопрос на выход из документа 1С
  if (exitQuery) {
    return (
      <ModalUI_noAbs_v1
        ok={closedDocument1C}
        cancel={() => setExitQuery(false)}
        text={
          exitStatus === 30
            ? 'Вы уверены, что хотите прервать работу с документом и вернуться к нему позже?'
            : 'Вы уверены, что хотите завершить работу с документом на данном устройстве?'
        }
      />
    );
  }

  if (state_1c.groupList1C.find(g => g.active)) {
    return <ListGroupCode />;
  } else {
    return (
      <View style={styles.containerAgregation}>
        <BackHandlerComponent />
        <View style={PublicCss.styles.btnContainer_sb}>
          <BtnStyle
            title="Завершить"
            style={{ width: 110 }}
            onPress={() => setExitQueryFunc(60)}
          />
          <BtnStyle
            title="Прервать"
            style={{ width: 110 }}
            onPress={() => setExitQueryFunc(30)}
          />
          {/* <BtnStyle
            title={!visibleModalDelete ? 'Удал. коды' : 'Закр. удал.'}
            color={error}
            style={{ width: 105 }}
            onPress={() => setVisibleModalDelete(!visibleModalDelete)}
          /> */}
          {/* <Pressable onPress={() => setVisibleModalDelete(!visibleModalDelete)}>
            <Image
              style={styles.btnRemoveList}
              source={state_assets.iconRemoveList}
            />
          </Pressable> */}
          <BtnStyle
            title="Х"
            style={{ width: 35 }}
            color={error}
            onPress={() => setVisibleModalDelete(!visibleModalDelete)}
          />
        </View>
        {async_state.scan_camera ? (
          <QRScan scanFunc={scanFunc}>
            <InfoComponentRender />
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={scanFunc} />
            <InfoComponentRender />
          </View>
        )}
        <CountCodeBar1C />
      </View>
    );
  }
});
