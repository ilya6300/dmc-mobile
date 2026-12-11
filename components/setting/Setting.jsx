import {
  View,
  StyleSheet,
  Button,
  TextInput,
  ScrollView,
  Modal,
  Text,
  Pressable,
  Keyboard,
  Platform,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import SubMenuSetting from './SubMenuSetting';
import OptionsComponent from './OptionsComponent';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SwiftSettingComponent } from './SwiftSettingComponent';
import { SwiftSettingComponentState } from './SwiftSettingComponentState';
import { OldPrinter } from './OldPrinter';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import state_template from '../service/state/state_template';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import state_funcional from '../service/state/state_funcional';
import {
  blackBack,
  error,
  my_lite_grey,
  normalizeElementColor,
  whiteBack,
} from '../../style/var_style';
import Version from '../version/Version';
import PublicCss from '../../style/PublicCss';
import state_version from '../service/state/state_version';
import { BroadCastInstruction } from './BroadCastInstruction';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { ColorSelected } from './ColorSelected';
import state_diagostik from '../service/state/state_diagostik';

export const Setting = observer(({ setAutoOpenSettings }) => {
  const accentColor = normalizeElementColor(async_state.element_color);
  const [modalInpt, setModalInpt] = useState(false);
  const [isLoadin, setIsLoading] = useState(false);
  const [modalTheme, setModalTheme] = useState(false);
  const [listVivible, setListVisible] = useState(false);
  const scrollRef = useRef(null);

  // PIN-код для закрытых настроек
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [pinInput, setPinInput] = useState('');

  // Чтение значения из стора для реактивности
  // const typographySetsActive = state.typography_sets;

  const handleToggleSettings = () => {
    // Если уже включено — просто выключаем без PIN
    if (state.private_settings) {
      state.setPrivateSettings(false);
      state.visibleMessageServer(
        true,
        'Закрытые настройки деактивированы',
        'info',
      );
    } else {
      // Если выключено — открываем модалку для ввода PIN
      setPinModalVisible(true);
      setPinInput('');
    }
  };

  const generatePin = () => {
    const now = new Date();
    const day = now.getDate();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const versionParts = state_version.version_app.split('.');
    const lastVersionNum = +versionParts[versionParts.length - 1] || 0;
    const pin = day + month + year + lastVersionNum;
    return pin;
  };

  const handlePinSubmit = () => {
    const pin = generatePin();

    if (pinInput === String(pin)) {
      state.setPrivateSettings(true);
      state.visibleMessageServer(true, 'Закрытые настройки активированы', 'ok');
    } else {
      state.visibleMessageServer(true, 'Не верный pin', 'error');
    }
    setPinModalVisible(false);
    setPinInput('');
  };

  const handlePinCancel = () => {
    setPinModalVisible(false);
    setPinInput('');
  };
  const checkConnection = async () => {
    const test = await apiRequest.testServer();
    if (test) {
      await async_state.loadServerDataAfterSettings();
      const resLic = await apiRequest.checkLicensing();
      if (resLic === 0) {
        state.visibleMessageServer(
          false,
          'Успешное подключение к серверу! Лицензия отсутствует!',
          'info',
        );
      } else {
        state.visibleMessageServer(
          false,
          'Успешное подключение к серверу! Лицензия найдена!',
          'ok',
        );
      }
    } else {
      state.visibleMessageServer(
        true,
        'Ошибка! Подключение к серверу отсутствует!',
        'error',
      );
    }
  };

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
      name: 'Сервер редактора этикеток:',
      body: '',
      nameStorage: 'server_editor',
      placeholder: 'Введите адрес сервера редактора этикеток',
    },
    {
      id: 3,
      name: 'Порт сервера:',
      body: '8025',
      nameStorage: 'port',
      placeholder: 'Введите порт подключения',
      type: 'port_api',
    },
    {
      id: 4,
      name: 'Порт сервиса печати:',
      body: '8033',
      nameStorage: 'port_print_station',
      placeholder: 'Введите порт сервиса печати',
      type: 'port_api',
    },
  ]);

  const [connection1C, setConnection1C] = useState([
    {
      id: 1,
      name: 'Логин 1С:',
      body: '',
      nameStorage: '_1с_login',
      placeholder: 'Введите логин для api 1с',
    },
    {
      id: 2,
      name: 'Пароль 1С',
      body: '',
      nameStorage: '_1с_password',
      placeholder: 'Введите пароль для api 1с',
    },

    {
      id: 3,
      name: 'ip-адрес БД 1С',
      body: '',
      nameStorage: '_1с_url',
      placeholder: 'Введите ip-адрес БД 1С',
    },
    {
      id: 4,
      name: 'Порт БД 1С',
      body: '',
      nameStorage: '_1с_port',
      placeholder: 'Введите порт БД 1с',
    },
    {
      id: 5,
      name: 'Имя БД в 1С',
      body: '',
      nameStorage: '_1с_name_bd',
      placeholder: 'Введите имя БД в 1С',
    },
  ]);
  useEffect(() => {
    connectionParameters.map(async p => {
      p.body = await checkStoreData(p.nameStorage);
      setConnectionParameters(connectionParameters);
    });

    connection1C.map(async p => {
      p.body = await checkStoreData(p.nameStorage);
      setConnection1C(connection1C);
    });
    setTimeout(() => {
      setIsLoading(true);
    }, 100);
  }, []);

  const scrollModalInputIntoView = () => {
    scrollRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    if (!modalInpt) {
      return;
    }
    const event =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(event, () => {
      scrollModalInputIntoView();
    });
    return () => sub.remove();
  }, [modalInpt]);

  const updatePortDevice = parameter => {
    if (
      parameter.nameStorage === 'port' ||
      parameter.nameStorage === 'port_print_station'
    ) {
      state_diagostik.updatePortList(parameter);
    }
  };

  const showInput = parameter => {
    setNameInpt(parameter.name);
    setBodyInpt(parameter.body);
    setIdInpt(parameter.nameStorage);
    updatePortDevice(parameter);
    setModalInpt(true);
    requestAnimationFrame(() => {
      scrollModalInputIntoView();
    });
  };

  const storeData = async (name, value) => {
    try {
      await AsyncStorage.setItem(name, value);
      async_state[`${name}`] = await AsyncStorage.getItem(name);
    } catch (e) {
      console.error(e);
    } finally {
      async_state.updateValidServer();
      await async_state.setUrlServer();
      await async_state.setUrlServerWithoutV2();
      await async_state.setUrlAggregation();
      await async_state.setUrlPrinter();
      await async_state.setUrl1C();
      if (
        async_state.valid_server &&
        (name === 'server' || name === 'port' || name === 'port_print_station')
      ) {
        await state_template.getListTemplates();
      }
    }
  };
  const persistServerEditor = async value => {
    const param = connectionParameters.find(p => p.nameStorage === 'server_editor');
    if (param) {
      param.body = value;
      setConnectionParameters([...connectionParameters]);
    }
    await async_state.getStoreData('server_editor', value);
  };

  const changeOptions = async e => {
    setBodyInpt(e);
    if (idInpt === 'server_editor' && e.length > 0) {
      await persistServerEditor(e);
    }
  };

  const applyMainServerAsEditor = async () => {
    const value = async_state.server;
    if (!value || value.length === 0) {
      return state.visibleMessageServer(
        true,
        'Сначала укажите адрес основного сервера',
        'info',
      );
    }
    setBodyInpt(value);
    await persistServerEditor(value);
  };

  const closedResetModal = async () => {
    setModalInpt(false);
  };

  const closedSaveModal = async () => {
    const parametrID = connectionParameters.find(p => p.nameStorage === idInpt);
    if (parametrID) {
      if (bodyInpt.length === 0) {
        return state.visibleMessageServer(
          true,
          'Невозможно сохранить пустое значение',
          'info',
        );
      } else {
        parametrID.body = bodyInpt;
      }
      await storeData(parametrID.nameStorage, parametrID.body);
      setConnectionParameters(connectionParameters);
    }
    const paramet1CrID = connection1C.find(p => p.nameStorage === idInpt);
    if (paramet1CrID) {
      paramet1CrID.body = bodyInpt;
      await storeData(paramet1CrID.nameStorage, paramet1CrID.body);
      setConnection1C(connection1C);
    }
    await apiRequest.serverInfo();
    setModalInpt(false);
  };

  const setTheme = async theme => {
    await async_state.getStoreTheme(theme);
    setModalTheme(false);
    setAutoOpenSettings(true);
  };

  const NoSubscription = () => {
    return <Text style={styles.itemNoSubscription}>Нет лицензии</Text>;
  };

  if (!listVivible) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <ScrollView ref={scrollRef} style={styles.ScrollView}>
          <View style={styles.btnConnect}>
            <BtnStyle onPress={checkConnection} title="Проверка связи" />
          </View>
          <View style={styles.btnConnect}>
            <BtnStyle
              onPress={() => setListVisible(!listVivible)}
              title="Список исправлений по версиям"
              disabled={state.subscriptionType < 1}
            />
          </View>
          <View style={styles.btnConnect}>
            <BtnStyle
              title="Изменить стартовую страницу"
              onPress={() => state_funcional.setVisibleSelectFlag(true)}
              disabled={state.subscriptionType < 1}
            />
          </View>

          <MyText style={styles.mb}>ID устройства - {state.device_id}</MyText>
          <Pressable style={[PublicCss.styles.btnContainer_sb, styles.mb]}>
            <MyText>Версия приложения:</MyText>
            <MyText>{state_version.version_app}</MyText>
          </Pressable>

          <Pressable style={[PublicCss.styles.btnContainer_sb, styles.mb]}>
            <MyText>Подписка:</MyText>
            {state.subscriptionCompany?.is_valid ? (
              <MyText>
                активна до{' '}
                {(() => {
                  const validTo = state.subscriptionCompany?.valid_to;
                  if (!validTo) {
                    return '—';
                  }
                  const [year, month, day] = validTo.split('-');
                  return `${day}.${month}.${year?.slice(-2) ?? ''}`;
                })()}
              </MyText>
            ) : (
              <MyText style={{ color: error }}>неактивка</MyText>
            )}
          </Pressable>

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
                {state.subscriptionType >= 1 ? (
                  <>
                    <SwiftSettingComponent
                      async_name="check_structure_dm"
                      name="Проверять структуру кода"
                    />
                    <SwiftSettingComponent
                      async_name="scan_camera"
                      name="Использовать камеру для сканирования"
                    />
                    <SwiftSettingComponent
                      async_name="auto_camera"
                      name="Автоматическое считывание через камеру"
                    />
                    <SwiftSettingComponent
                      async_name="array_scan_camera"
                      name="Мультикамера"
                      disabled={!state.subscriptionCompany?.is_valid}
                    />
                  </>
                ) : (
                  <NoSubscription />
                )}

                <SubMenuSetting body="Настройки заданий" />

                {state.subscriptionType >= 1 ? (
                  <>
                    <SwiftSettingComponent
                      async_name="auto_task_complite"
                      name="Автоматически завершать задание"
                    />
                    <SwiftSettingComponent
                      async_name="mode_scan_to_print_status"
                      name="Разрешить сериализацию, если статус задания готов к печати или идёт печать"
                    />
                  </>
                ) : (
                  <NoSubscription />
                )}

                <SubMenuSetting body="Настройки агрегирования" />
                {state.subscriptionType >= 1 ? (
                  <>
                    <SwiftSettingComponent
                      async_name="control_print_aggregation"
                      name="Контролировать печать агрегата"
                    />
                    <SwiftSettingComponent
                      async_name="ignor_tasks"
                      name="Игнорировать проверку на задание"
                    />
                    <SwiftSettingComponent
                      style={{ height: 'fit-content', marginBottom: 15 }}
                      async_name="mode_scan_unit"
                      name={
                        async_state.mode_scan_unit
                          ? 'Режим работы c отсканированными кодами'
                          : 'Режим работы с не отсканированными кодами'
                      }
                    />
                    <SwiftSettingComponent
                      async_name="check_modal_speed_aggr"
                      name="Контроль изменений при быстром изменении агрегата"
                    />
                    <SwiftSettingComponent
                      async_name="aggr_60_80"
                      name="Разрешить изменять агрегат введённых в оборот и нанесённых (не для быстрого)"
                    />
                    <SwiftSettingComponent
                      async_name="aggr_tipografiya"
                      name="Разрешить типографские коды агрегата"
                    />
                    <SwiftSettingComponent
                      async_name="package_weight_controll"
                      name="Отображать поле ввода веса поддона"
                    />
                  </>
                ) : (
                  <NoSubscription />
                )}
                <SubMenuSetting body="Настройки наборов" />
                {state.subscriptionType >= 1 ? (
                  <SwiftSettingComponent
                    async_name="control_print_sets"
                    name="Контролировать печать наборов"
                  />
                ) : (
                  <NoSubscription />
                )}

                <SubMenuSetting body="Настройки приложения" />
                {state.subscriptionType >= 1 ? (
                  <>
                    <OldPrinter />
                    <SwiftSettingComponent
                      async_name="template_free"
                      name="Использовать свободный шаблон при агрегирование"
                    />
                    <SwiftSettingComponent
                      async_name="printer_free"
                      name="Использовать свободный принтер при агрегирование"
                    />
                    <SwiftSettingComponent
                      async_name="visible_count_view"
                      name="Включить отображение счётчиков при отбраковке"
                    />
                    <SwiftSettingComponent
                      async_name="debug_mode"
                      name="Режим отладки"
                    />
                    {/* <SwiftSettingComponent
                      async_name="big_font_my_text"
                      name="Увеличить шрифт"
                    /> */}
                    <SwiftSettingComponent
                      async_name="new_ui_set_info"
                      name="Новый интерфейс в наборах"
                    />
                  </>
                ) : null}

                <Modal
                  onRequestClose={() => {
                    setModalTheme(!modalTheme);
                  }}
                  transparent={true}
                  animationType="slide"
                  visible={modalTheme}
                >
                  <Pressable
                    onPress={() => {
                      setModalTheme(!modalTheme);
                    }}
                    style={styles.modalThemeContainer}
                  >
                    <Pressable style={styles.modalVisibleThemeContainer}>
                      <Text
                        onPress={() => setTheme('light')}
                        style={[styles.textSelectedTheme, { color: 'white' }]}
                      >
                        Светлая
                      </Text>
                      <Text
                        onPress={() => setTheme('dark')}
                        style={[styles.textSelectedTheme, { color: 'white' }]}
                      >
                        Тёмная
                      </Text>
                      <Text
                        onPress={() => setTheme('system')}
                        style={[styles.textSelectedTheme, { color: 'white' }]}
                      >
                        Системная
                      </Text>
                    </Pressable>
                  </Pressable>
                </Modal>
                {/* <SwiftSettingComponent async_name="_1с" name="Обмен с 1С" /> */}
                {state.subscriptionType >= 1 && async_state._1с
                  ? connection1C.map(parameter => (
                      <OptionsComponent
                        parameter={parameter}
                        key={parameter.id}
                        showInput={showInput}
                      />
                    ))
                  : null}

                {/* <SwiftSettingComponent
                  async_name="allow_sleep"
                  name="Разрешить уходить в сон"
                /> */}
                <BroadCastInstruction />

                {state.subscriptionType >= 1 ? (
                  <>
                    <ColorSelected />
                    <MyText
                      style={[styles.textSelectedTheme, { color: accentColor }]}
                      onPress={() => setModalTheme(true)}
                    >
                      Тема приложения
                    </MyText>
                    <SubMenuSetting body="Закрытые настройки" />
                    <SwiftSettingComponentState
                      name="Закрытые настройки"
                      onChange={handleToggleSettings}
                      active={state.private_settings}
                    />
                    {state.private_settings && (
                      <SwiftSettingComponentState
                        name="Разрешить типографские вложения для наборов"
                        onChange={() =>
                          state.setTypographySets(!state.typography_sets)
                        }
                        active={state.typography_sets}
                      />
                    )}
                  </>
                ) : null}
              </View>
            ) : (
              <View style={styles.myModal}>
                <MyText>{nameInpt}</MyText>
                <View
                  style={[styles.inptContainer, { borderColor: accentColor }]}
                >
                  <TextInput
                    style={[styles.inpCls, { color: accentColor }]}
                    placeholder=""
                    onChangeText={changeOptions}
                    value={bodyInpt}
                  />
                  {idInpt === 'server_editor' ? (
                    <View style={styles.btnConnect}>
                      <BtnStyle
                        title="url сервера"
                        onPress={applyMainServerAsEditor}
                      />
                    </View>
                  ) : null}
                  <View style={styles.btnContainer}>
                    <BtnStyle
                      title="Отменить"
                      style={{ width: state.wDisplay * 0.35 }}
                      onPress={closedResetModal}
                    />
                    <BtnStyle
                      title="Сохранить"
                      style={{ width: state.wDisplay * 0.35 }}
                      onPress={closedSaveModal}
                    />
                  </View>
                </View>
              </View>
            )
          ) : null}
        </ScrollView>
        {/* Модальное окно ввода PIN-кода - вне ScrollView */}
        {pinModalVisible && (
          <View
            style={[
              styles.pinModalOverlay,
              { backgroundColor: modalTheme ? blackBack : whiteBack },
            ]}
          >
            <View style={[styles.inptContainer, { borderColor: accentColor }]}>
              <MyText style={{ marginBottom: 15, textAlign: 'center' }}>
                Введите PIN-код
              </MyText>
              <TextInput
                style={[styles.inpCls, { color: accentColor }]}
                placeholder="Введите PIN"
                keyboardType="number-pad"
                maxLength={4}
                value={pinInput}
                onChangeText={setPinInput}
                secureTextEntry
                autoFocus
              />
              <View style={styles.btnContainer}>
                <BtnStyle
                  title="Отмена"
                  style={{ width: state.wDisplay * 0.35 }}
                  onPress={handlePinCancel}
                />
                <BtnStyle
                  title="Ок"
                  style={{ width: state.wDisplay * 0.35 }}
                  onPress={handlePinSubmit}
                />
              </View>
            </View>
          </View>
        )}
      </View>
    );
  } else {
    return (
      <Version setListVisible={setListVisible} listVivible={listVivible} />
    );
  }
});

const styles = StyleSheet.create({
  containerSettings: {
    flex: 1,
    height: '100%',
  },
  pinModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  myModal: {
    zIndex: 2,
    flex: 1,
    alignItems: 'center',
  },
  inpCls: {
    borderBottomWidth: 1,
    borderStyle: 'solid',
    fontSize: 20,
    fontWeight: '600',
  },
  inptContainer: {
    paddingBottom: state.hDisplay * 0.4,
    paddingTop: 35,
    paddingLeft: 15,
    paddingRight: 15,
    borderRadius: 12,
    marginTop: '15%',
    borderStyle: 'solid',
    borderWidth: 1,
  },
  btnContainer: {
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  btnConnect: {
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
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
    justifyContent: 'center',
    gap: 30,
    paddingLeft: 15,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  textSelectedTheme: {
    fontSize: 18,
    marginBottom: 15,
  },
  textSwift: {
    fontSize: 17,
    width: '100%',
    height: 50,
  },
  subMenu: {
    color: '#625e5ee0',
    fontSize: 16,
    textAlign: 'center',
    width: '100%',
    marginBottom: 5,
  },
  mb: { marginBottom: 15 },
  itemNoSubscription: {
    fontSize: 16,
    marginBottom: 15,
    color: my_lite_grey,
  },
});
