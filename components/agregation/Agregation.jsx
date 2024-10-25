import {View, Text, StyleSheet, Button} from 'react-native';
import React, {useEffect, useState} from 'react';
import {ListChecAgrDm} from './ListChecAgrDm';
import state from '../service/state/state';
import QRScan from '../scanning/QRScan';
import {error, mastBlue, tasksGreen} from '../../style/var_style';
import {GrayInfo} from '../UI/GrayInfo';
import {
  hideNavigationBar,
  showNavigationBar,
} from 'react-native-navigation-bar-color';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import {MyText} from '../UI/MyText';

export const Agregation = ({
  agrCode,
  agrCollection,
  setAgrCollection,
  setHeaderVisible,
  setAgregation,
}) => {
  const [countCheck, setCountCheck] = useState(0);
  const [collectionIsFinished, setCollectionIsFinished] = useState(false);
  const [discrepancyFinished, setDiscrepancyFinished] = useState(false);
  const [newDm, setNewDm] = useState(false);
  const [valueDM, setValueDM] = useState('');
  const [duble, setDuble] = useState('');
  const [dubleAgregate, setDubleAgregate] = useState(agrCode);
  const [message, setMessage] = useState('');

  const checkDM = async dm_id => {
    if (dm_id === dubleAgregate) {
      return;
    }
    setValueDM(dm_id);
    if (agrCollection.find(dm => dm.dm === dm_id)) {
      const dmID = agrCollection.find(dm => dm.dm === dm_id);
      if (!dmID.check) {
        setDuble(dm_id);
        dmID.check = true;
        setAgrCollection([...agrCollection], dmID);
        setCountCheck(count => count + 1);
        setMessage(`КМ ${dm_id} проверена в агрегате`);
        audio_state.soundSeccess();
      } else {
        if (duble !== dm_id) {
          audio_state.soundError();
          return setMessage(`КМ ${dm_id} уже отсканирован ранее`);
        } else {
          audio_state.soundError();
          return setMessage(`Упс! ${dm_id}`);
        }
      }
    } else {
      if (countCheck + 1 < state.agregationCollection.size) {
        await checkNewDM(dm_id);
      }
    }
    if (countCheck + 1 === state.agregationCollection.size) {
      setCollectionIsFinished(false);
      setCollectionIsFinished(true);
    }
  };

  const checkNewDM = async dm_id => {
    const dm = await apiRequest.dmInfo(dm_id);
    if (dm.status === 50) {
      audio_state.soundError();
      return setMessage(`КМ ${dm_id} помечена как брак`);
    } else {
      setNewDm(true);
    }
  };

  const addNewDM = async () => {
    try {
      const res = await apiRequest.patchDM(valueDM, {aggregate: agrCode});
      setAgrCollection([...agrCollection, {dm: valueDM, check: true}]);
    } catch (e) {
      console.error(e);
    } finally {
      setCountCheck(count => count + 1);
      setNewDm(false);
    }
  };

  const closedFinishedModal = () => {
    setCollectionIsFinished(false);
    setHeaderVisible(true);
    setAgregation(false);
    showNavigationBar();
  };

  const finished = () => {
    if (countCheck !== state.agregationCollection.size) {
      setDiscrepancyFinished(true);
    } else {
      closedFinishedModal();
    }
  };

  const continueAgregation = async () => {
    setDiscrepancyFinished(false);
    setCollectionIsFinished(false);
  };

  useEffect(() => {
    setHeaderVisible(false);
    hideNavigationBar();
  }, []);

  const ungroupDm = async () => {
    try {
      agrCollection.forEach(a => {
        if (!a.check) {
          apiRequest.patchDM(a.dm, {aggregate: null});
        }
      });
    } catch (e) {
      console.log(e);
    } finally {
      closedFinishedModal();
    }
  };

  const aupdateDefectDm = async () => {
    try {
      agrCollection.forEach(a => {
        if (!a.check) {
          apiRequest.patchDM(a.dm, {aggregate: null, status: 50});
        }
      });
    } catch (e) {
      console.error(e);
    } finally {
      closedFinishedModal();
    }
  };

  const AgregateInfo = () => {
    return (
      <View>
        <MyText style={styles.agregateText}>
          Проверено {countCheck} / из {state.agregationCollection.size}
        </MyText>
        <ListChecAgrDm agrCollection={agrCollection} />
      </View>
    );
  };

  if (!collectionIsFinished && !discrepancyFinished && !newDm) {
    return (
      <View style={styles.containerAgregation}>
        <View style={styles.buttonContainerSerialization}>
          <Button color={tasksGreen} title="Завершить" onPress={finished} />
          <Button title=" Прервать " onPress={closedFinishedModal} />
        </View>
        <Text style={{color: !async_state.black_theme ? 'black' : 'white'}}>
          Агрегация {agrCode}
        </Text>
        {async_state.scan_camera ? (
          <QRScan scanFunc={checkDM}>
            <AgregateInfo />
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={checkDM} />
            <AgregateInfo />
          </View>
        )}
      </View>
    );
  }
  if (collectionIsFinished && !discrepancyFinished && !newDm) {
    return (
      <View style={styles.containerAgregationFinished}>
        <GrayInfo text="Агрегирорание проверено. Завершить задание?" />
        <View style={styles.buttonContainerSerialization}>
          <Button color={tasksGreen} title="Завершить" onPress={finished} />
          <Button title=" Прервать " onPress={finished} />
        </View>
      </View>
    );
  }
  if (discrepancyFinished && !newDm) {
    return (
      <View style={styles.containerAgregationFinished}>
        <GrayInfo text="При агрегирование отсканированы не все марки. Как закрыть агрегацию?" />
        <View style={styles.infoContainer}>
          <MyText style={styles.infoText}>
            <Text style={{color: tasksGreen}}>Изъять</Text> - неотсканированные
            марки будут изъяты из текущего агрегата
          </MyText>
          <MyText style={styles.infoText}>
            <Text style={{color: error}}>Отбраковать</Text> - неотсканированные
            марки будут помечены как брак и изъяты из текущего агрегата
          </MyText>
          <MyText style={styles.infoText}>
            <Text style={{color: mastBlue}}>Продолжить</Text> - закрыть данное
            сообщение и продолжить работу с агрегированием
          </MyText>
        </View>
        <View style={styles.buttonContainerSerialization}>
          <Button color={tasksGreen} title="  Изъять  " onPress={ungroupDm} />
          <Button title="Отбраковать" color={error} onPress={aupdateDefectDm} />
          <Button title="Продолжить" onPress={continueAgregation} />
        </View>
      </View>
    );
  }
  if (newDm) {
    return (
      <View style={styles.containerAgregationFinished}>
        <Text>Добавить КМ {valueDM} в текущую группу агрегата?</Text>
        <View style={styles.buttonContainerSerialization}>
          <Button onPress={addNewDM} color={tasksGreen} title="Добавить" />
          <Button onPress={() => setNewDm(false)} title=" Закрыть " />
        </View>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  containerAgregation: {
    marginTop: '15%',
    flex: 1,
    width: '100%',
    alignItems: 'center',
    gap: 10,
  },
  camContainer: {
    height: '50%',
    width: '100%',
    alignItems: 'center',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  infoContainer: {
    gap: 15,
  },
  infoText: {
    fontSize: 20,
  },
  agregateText: {
    marginBottom: 20,
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 4,
  },
});
