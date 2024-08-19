import {
  View,
  Text,
  StyleSheet,
  Button,
  TextInput,
  Alert,
  ScrollView,
  Pressable,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import SubMenuSetting from './SubMenuSetting';
import OptionsComponent from './OptionsComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {SwiftSettingComponent} from './SwiftSettingComponent';
import apiRequest from '../service/api/api.request';

export const Setting = ({blackTheme, setBlackTheme}) => {
  const [modalInpt, setModalInpt] = useState(false);
  const [isLoadin, setIsLoading] = useState(false);
  const [successPing, setSuccessPing] = useState(false);
  const [consoleModal, setConsoleModal] = useState(true);
  const [consoleMessages, setConsoleMessages] = useState();

  const checkConnection = async () => {
    console.log('await apiRequest.testServer()', await apiRequest.testServer());
    if ((await apiRequest.testServer()) !== undefined) {
      setConsoleMessages('Успешное подключение к серверу!');
      setConsoleModal(true);
      setSuccessPing(true);
    } else {
      setConsoleMessages('Ошибка! Подключение к серверу отсутвует!');
      setConsoleModal(true);
      setSuccessPing(true);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      !setConsoleModal ? setConsoleModal(true) : setConsoleModal(false);
    }, 3000);
  }, [setConsoleModal]);

  const [nameInpt, setNameInpt] = useState('');
  const [bodyInpt, setBodyInpt] = useState('');
  const [idInpt, setIdInpt] = useState(0);

  const checkStoreData = async name => {
    return await AsyncStorage.getItem(name);
  };

  const [connectionParameters, setConnectionParameters] = useState([
    {
      id: 1,
      name: 'Адрес сервера:',
      body: '10.76.9.107',
      nameStorage: 'server',
      placeholder: 'Введите адрес сервера',
    },
    {
      id: 2,
      name: 'Порт сервера:',
      body: '5566',
      nameStorage: 'port',
      placeholder: 'Введите порт подключения',
    },
    {
      id: 3,
      name: 'Api порт сервера:',
      body: 'Не указано',
      nameStorage: 'api_port',
      placeholder: 'Введите api порт сервера',
    },
    {
      id: 4,
      name: 'Имя ТСД',
      body: 'Имя ТСД',
      nameStorage: 'tsd',
      placeholder: 'Введите имя ТСД',
    },
  ]);
  useEffect(() => {
    checkConnection();
    connectionParameters.forEach(async p => {
      p.body = await checkStoreData(p.nameStorage);
      // setBlackTheme(await checkStoreData('black_theme'));
      setTimeout(() => {
        setConnectionParameters(connectionParameters);
        setIsLoading(true);
      }, 100);
    });
  }, []);

  const showInput = parameter => {
    setNameInpt(parameter.name);
    setBodyInpt(parameter.body);
    setIdInpt(parameter.nameStorage);
    setModalInpt(true);
  };

  const storeData = async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
    } catch (e) {
      console.log(e);
    }
  };
  const changeOptions = async e => {
    console.log(e);
    setBodyInpt(e);
  };

  const closedResetModal = async () => {
    setModalInpt(false);
  };

  const closedSaveModal = async () => {
    const parametrID = connectionParameters.find(p => p.nameStorage === idInpt);
    if (parametrID) {
      parametrID.body = bodyInpt;
      await storeData(parametrID.nameStorage, parametrID.body);
    }
    setConnectionParameters(connectionParameters);
    setModalInpt(false);
  };

  return (
    <View style={styles.containerSettings}>
      <View style={styles.btnConnect}>
        <Button onPress={checkConnection} title="Проверка связи" />
      </View>
      {consoleModal && successPing ? (
        <Pressable
          onPress={() => setConsoleModal(false)}
          style={styles.messageServer}>
          <Text style={styles.messageServerText}>{consoleMessages}</Text>
        </Pressable>
      ) : (
        <></>
      )}
      <ScrollView style={styles.ScrollView}>
        <SubMenuSetting body="Настройки подключения" />
        {isLoadin ? (
          !modalInpt ? (
            <View>
              {connectionParameters.map(parameter => (
                <OptionsComponent
                  parameter={parameter}
                  key={parameter.id}
                  showInput={showInput}
                />
              ))}
              <SubMenuSetting body="Настройки сканирования" />
              <SwiftSettingComponent
                async_name="control_scan_agrigate"
                name="Контрольное сканирование"
              />
              <SwiftSettingComponent
                async_name="scan_camera"
                name="Использовать камеру для сканерования"
              />
              <SwiftSettingComponent
                async_name="auto_camera"
                name="Автоматическое считывание через камеру"
              />
              <SubMenuSetting body="Настройки заданий" />
              <SwiftSettingComponent
                async_name="auto_task_complite"
                name="Автоматически завершать задание"
              />
              <SubMenuSetting body="Настройки приложения" />
              <SwiftSettingComponent
                async_name="black_theme"
                name="Тёмная тема"
              />
            </View>
          ) : (
            <View style={styles.myModal}>
              <Text>{nameInpt}</Text>
              <View style={styles.inptContainer}>
                <TextInput
                  style={styles.inpCls}
                  placeholder=""
                  onChangeText={changeOptions}
                  value={bodyInpt}
                />
                <View style={styles.btnContainer}>
                  <Button title="Отменить" onPress={closedResetModal} />
                  <Button title="Сохранить" onPress={closedSaveModal} />
                </View>
              </View>
            </View>
          )
        ) : (
          <></>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  containerSettings: {
    flex: 1,
    height: '100%',
  },
  myModal: {
    zIndex: 2,
    width: '100%',
    height: '100%',
    flex: 1,
    alignItems: 'center',
    paddingTop: '15%',
    backgroundColor: 'white',
  },
  inpCls: {
    borderBottomWidth: 1,
    borderStyle: 'solid',
  },
  inptContainer: {
    width: '80%',
    paddingBottom: 35,
    paddingTop: 35,
    paddingLeft: 15,
    paddingRight: 15,
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: '30%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#2196f3',
  },
  btnContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 20,
  },
  messageServer: {
    position: 'absolute',
    top: 50,
    backgroundColor: '#000000d6',
    padding: 20,
    borderRadius: 20,
    width: '100%',
    zIndex: 99,
    // marginLeft: '6%',
  },
  messageServerText: {
    color: 'white',
    fontSize: 17,
    textAlign: 'center',
  },
  btnConnect: {
    marginBottom: 25,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
