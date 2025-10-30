import { View, Text, Button, ScrollView, StyleSheet } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import PublicCss from '../../style/PublicCss';
import { MyText } from '../UI/MyText';
import state_1c from '../service/state/state_1c';
import { error, tasksGreen } from '../../style/var_style';
import { observer } from 'mobx-react-lite';
import { ListCardDocument } from './ListCardDocument';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import apiRequest1c from '../service/api/api.request.1c';
import state from '../service/state/state';
// import {hideNavigationBar} from 'react-native-navigation-bar-color';

export const Document1C = observer(() => {
  const updateStatusDocument = async status => {
    await apiRequest1c.postDocument1C({
      doc_uid_doc: state_1c.document_1c.doc_uid,
      doc_uuid_tsd: state.device_id,
      doc_status: status,
    });
  };

  const [clsMsg, setClsMsg] = useState('');
  const [visibleModalDelete, setVisibleModalDelete] = useState(false);
  const [deleteData, setDeleteData] = useState([]);

  useLayoutEffect(() => {
    // setHeaderVisible(false);
    updateStatusDocument(30);
  }, []);
  const closedDocument1C = () => {
    updateStatusDocument(20);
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
          <Button title="Очистить список" onPress={() => setDeleteData([])} />
          <Button title="  Удалить марки  " color={error} />
        </View>
      </>
    );
  };

  const InfoComponentRender = observer(() => {
    return (
      <>
        <MyText>{state_1c.document_1c.doc_name}</MyText>
        <MyText>Склад: {state_1c.document_1c.doc_storage}</MyText>
        <ScrollView style={styles.scrollContainerComment}>
          <MyText>Комментарий: {state_1c.document_1c_comment}</MyText>
          <View style={styles.MyPadding}></View>
        </ScrollView>

        {!visibleModalDelete ? (
          <>
            <Text style={{ color: clsMsg }}>{state.scan_message}</Text>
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
    if (res) {
      state_1c.updateCountDocument1C(res);
      setClsMsg(tasksGreen);
    } else {
      setClsMsg(error);
    }
  };

  const deleteDM = async () => {
    // apiRequest1c.deleteDM1CID(dm_id)
  };

  const scanFuncDelete = async dm_id => {
    console.log('scanFuncDelete', dm_id, deleteData);
    setDeleteData(prev => [...prev, dm_id]);
  };

  const scanFunc = async dm_id => {
    if (!visibleModalDelete) {
      await scanFuncAdd(dm_id);
    } else {
      await scanFuncDelete(dm_id.dm);
    }
  };

  return (
    <View style={PublicCss.styles.containerPosiTop}>
      <BackHandlerComponent />
      <View style={PublicCss.styles.btnContainer_sb}>
        <Button title="         Выход         " onPress={closedDocument1C} />
        <Button
          color={error}
          title={
            !visibleModalDelete ? '  Удалить марки  ' : '       Отмена        '
          }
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
    </View>
  );
});

const styles = StyleSheet.create({
  scrollContainerComment: {
    maxHeight: 80,
    borderWidth: state_1c.document_1c_comment.length > 130 ? 1 : 0,
    borderColor: tasksGreen,
    borderStyle: 'solid',
    borderRadius: 8,
    paddingTop: 3,
    paddingLeft: state_1c.document_1c_comment.length > 130 ? 5 : 0,
    paddingRight: state_1c.document_1c_comment.length > 130 ? 5 : 0,
  },
  MyPadding: {
    height: 12,
  },
  deleteListContainer: {
    marginTop: 10,
    height: state.hDisplay * 0.4,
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
});
