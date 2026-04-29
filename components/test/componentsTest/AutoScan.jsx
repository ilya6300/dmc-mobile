import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import stateDebug from '../state.debug';
import { mastBlue65, mastBlue85, tasksGreen } from '../../../style/var_style';
import state from '../../service/state/state';
import { SelectedBtn } from './SelectedBtn';

export const AutoScan = ({ onScan }) => {
  return
  const [typeBD, setTypeeBD] = useState(stateDebug.typeBD);
  const [valueLvl, setValueLvl] = useState(stateDebug.lvl_auto_scan);
  const [valueTypeCode, setValueTypeCode] = useState(
    stateDebug.type_code_auto_scan,
  );
  const [valueTaskID, setValueTaskID] = useState(stateDebug.test_taskid);
  const [valueNumberScanCode, setValueNumberScanCode] = useState(
    stateDebug.number_scan_code,
  );
  const [countAutoClick, setCountAutoClick] = useState(
    stateDebug.count_auto_click,
  );
  const [valueCode, setValueCode] = useState('');

  // Из какой БД берём код
  const [listDataVisibleBD, setListDataVisibleBD] = useState(false);
  const [listDataBD, setListDataBD] = useState([
    {
      name: 'arrayDebug1C',
      nameRu: '1C',
      active: false,
    },
    {
      name: 'arrayDebugBDDMC',
      nameRu: 'DMC',
      active: true,
    },
    {
      name: 'thisValue',
      nameRu: 'Ввод',
      active: false,
    },
  ]);

  // Тип сканируемого кода
  const [listTypeCodeVisible, setListTypeCodeVisible] = useState(false);
  const [listDataTypeCode, setListDataTypeCode] = useState([
    {
      name: 'd',
      nameRu: 'Штучный',
      active: true,
    },
    {
      name: 'a',
      nameRu: 'Агрегат',
      active: false,
    },
  ]);

  // Уровень запрашиваемого агрегата
  const [listLevelVisible, setListLevelVisible] = useState(false);
  const [listLevel, setListLevel] = useState([
    {
      name: 0,
      nameRu: '0',
      active: true,
    },
    {
      name: 1,
      nameRu: '1',
      active: false,
    },
    {
      name: 2,
      nameRu: '2',
      active: false,
    },
  ]);

  useEffect(() => {
    changeListData(stateDebug.typeBD, setListDataBD, 'typeBD');
    changeListData(
      stateDebug.type_code_auto_scan,
      setListDataTypeCode,
      'type_code_auto_scan',
    );
    changeListData(stateDebug.lvl_auto_scan, setListLevel, 'lvl_auto_scan');
  }, []);

  const changeListData = (name, func, keyString) => {
    console.log('!changeListData', name);
    func(elList =>
      elList.map(item => {
        item.active = item.name === name;
        return item;
      }),
    );
    if (keyString) {
      stateDebug.setParameter(keyString, name);
      if (keyString === 'type_code_auto_scan') {
        setValueTypeCode(name);
        if (name === 'd') {
          stateDebug.setParameter('lvl_auto_scan', 0);
          setValueLvl(0);
        }
      }
      if (keyString === 'lvl_auto_scan') {
        setValueLvl(name);
      }
      if (keyString === 'typeBD') {
        setTypeeBD(name);
      }
    }
    setListLevelVisible(false);
    setListDataVisibleBD(false);
    setListTypeCodeVisible(false);
  };

  const onChangeTaskID = (e, name, func) => {
    const _value = e.replace(/[^0-9]/g, '');
    func(_value);
    stateDebug.setParameter(name, _value);
  };

  const scanBD1C = (typeBD, isAggregate) => {
    const codeID = stateDebug.scanTestCode(typeBD, valueLvl, isAggregate);
    return codeID;
  };

  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  const scanCode = async () => {
    console.log('!scanCode 1', countAutoClick);

    for (let i = 0; i < countAutoClick; i++) {
      await delay(500);
      console.log('!scanCode 2', i);
      const isAggregate = valueTypeCode === 'a';
      let codeID = null;
      if (listDataBD.find(el => el.active).name === 'arrayDebug1C') {
        codeID = scanBD1C(listDataBD.find(el => el.active).name, isAggregate);
      }
      if (listDataBD.find(el => el.active).name === 'arrayDebugBDDMC') {
        console.log('!scanCode arrayDebugBDDMC');
        codeID = await stateDebug.getCodeInBD(isAggregate);
      }
      if (listDataBD.find(el => el.active).name === 'thisValue') {
        codeID = valueCode;
      }
      if (codeID) {
        onScan(codeID);
      }
    }
  };
  // return;
  const Selected1C = () => {
    return (
      <View style={styles.container}>
        <SelectedBtn
          listDataVisible={listDataVisibleBD}
          setListDataVisible={setListDataVisibleBD}
          listData={listDataBD}
          setListData={setListDataBD}
          onChange={changeListData}
          keyString="typeBD"
          widthRow={50}
        />
        {listDataBD.find(el => el.active).name === 'arrayDebugBDDMC' ? (
          <>
            <TextInput
              style={styles.inpt}
              keyboardType="numeric"
              placeholder="taskid"
              value={valueTaskID}
              onChangeText={e =>
                onChangeTaskID(e, 'test_taskid', setValueTaskID)
              }
            />
            <TextInput
              style={styles.inpt}
              keyboardType="numeric"
              placeholder="indx"
              value={valueNumberScanCode}
              onChangeText={e =>
                onChangeTaskID(e, 'number_scan_code', setValueNumberScanCode)
              }
            />
          </>
        ) : null}
        <SelectedBtn
          listDataVisible={listTypeCodeVisible}
          setListDataVisible={setListTypeCodeVisible}
          listData={listDataTypeCode}
          setListData={setListDataTypeCode}
          onChange={changeListData}
          keyString="type_code_auto_scan"
          widthRow={70}
        />
        {listDataTypeCode.find(el => el.active).name === 'a' ? (
          <SelectedBtn
            listDataVisible={listLevelVisible}
            setListDataVisible={setListLevelVisible}
            listData={listLevel}
            setListData={setListLevel}
            onChange={changeListData}
            keyString="lvl_auto_scan"
            widthRow={25}
          />
        ) : null}
        <TextInput
          style={styles.inpt}
          keyboardType="numeric"
          placeholder="indx"
          value={countAutoClick}
          onChangeText={e =>
            onChangeTaskID(e, 'count_auto_click', setCountAutoClick)
          }
        />
        <TouchableOpacity style={styles.btn} onPress={scanCode}>
          <Text>AutoScan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const SelectedDMC = () => {
    return (
      <View style={styles.container}>
        <SelectedBtn
          listDataVisible={listDataVisibleBD}
          setListDataVisible={setListDataVisibleBD}
          listData={listDataBD}
          setListData={setListDataBD}
          onChange={changeListData}
          keyString="typeBD"
          widthRow={50}
        />

        <TextInput
          style={styles.inpt}
          keyboardType="numeric"
          placeholder="taskid"
          value={valueTaskID}
          onChangeText={e => onChangeTaskID(e, 'test_taskid', setValueTaskID)}
        />
        <TextInput
          style={styles.inpt}
          keyboardType="numeric"
          placeholder="indx"
          value={valueNumberScanCode}
          onChangeText={e =>
            onChangeTaskID(e, 'number_scan_code', setValueNumberScanCode)
          }
        />

        <SelectedBtn
          listDataVisible={listTypeCodeVisible}
          setListDataVisible={setListTypeCodeVisible}
          listData={listDataTypeCode}
          setListData={setListDataTypeCode}
          onChange={changeListData}
          keyString="type_code_auto_scan"
          widthRow={70}
        />
        {listDataTypeCode.find(el => el.active).name === 'a' ? (
          <SelectedBtn
            listDataVisible={listLevelVisible}
            setListDataVisible={setListLevelVisible}
            listData={listLevel}
            setListData={setListLevel}
            onChange={changeListData}
            keyString="lvl_auto_scan"
            widthRow={25}
          />
        ) : null}
        <TextInput
          style={styles.inpt}
          keyboardType="numeric"
          placeholder="indx"
          value={countAutoClick}
          onChangeText={e =>
            onChangeTaskID(e, 'count_auto_click', setCountAutoClick)
          }
        />
        <TouchableOpacity style={styles.btn} onPress={scanCode}>
          <Text>AutoScan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const SelectedThisValue = () => {
    return (
      <View style={styles.container}>
        <SelectedBtn
          listDataVisible={listDataVisibleBD}
          setListDataVisible={setListDataVisibleBD}
          listData={listDataBD}
          setListData={setListDataBD}
          onChange={changeListData}
          keyString="typeBD"
          widthRow={50}
        />
        <TextInput
          style={[styles.inpt, { width: 170 }]}
          placeholder="Код"
          value={valueCode}
          onChangeText={setValueCode}
        />

        <TouchableOpacity style={styles.btn} onPress={scanCode}>
          <Text>AutoScan</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (!stateDebug.auto_scan_debug) return;

  if (listDataBD.find(el => el.active).name === 'arrayDebugBDDMC') {
    // return <SelectedDMC />;
    return SelectedDMC(); // Просто вызов функции
  }
  if (listDataBD.find(el => el.active).name === 'arrayDebug1C') {
    // return <Selected1C />;
    return Selected1C();
  }
  if (listDataBD.find(el => el.active).name === 'thisValue') {
    // return <SelectedThisValue />;
    return SelectedThisValue();
  }
  // return (
  //   <View style={styles.container}>
  //     <SelectedBtn
  //       listDataVisible={listDataVisibleBD}
  //       setListDataVisible={setListDataVisibleBD}
  //       listData={listDataBD}
  //       setListData={setListDataBD}
  //       onChange={changeListData}
  //       keyString="typeBD"
  //       widthRow={50}
  //     />
  //     {listDataBD.find(el => el.active).name === 'arrayDebugBDDMC' ? (
  //       <>
  //         <TextInput
  //           style={styles.inpt}
  //           keyboardType="numeric"
  //           placeholder="taskid"
  //           value={valueTaskID}
  //           onChangeText={e => onChangeTaskID(e, 'test_taskid', setValueTaskID)}
  //         />
  //         <TextInput
  //           style={styles.inpt}
  //           keyboardType="numeric"
  //           placeholder="indx"
  //           value={valueNumberScanCode}
  //           onChangeText={e =>
  //             onChangeTaskID(e, 'number_scan_code', setValueNumberScanCode)
  //           }
  //         />
  //       </>
  //     ) : (
  //       <></>
  //     )}
  //     <SelectedBtn
  //       listDataVisible={listTypeCodeVisible}
  //       setListDataVisible={setListTypeCodeVisible}
  //       listData={listDataTypeCode}
  //       setListData={setListDataTypeCode}
  //       onChange={changeListData}
  //       keyString="type_code_auto_scan"
  //       widthRow={70}
  //     />
  //     {listDataTypeCode.find(el => el.active).name === 'a' ? (
  //       <SelectedBtn
  //         listDataVisible={listLevelVisible}
  //         setListDataVisible={setListLevelVisible}
  //         listData={listLevel}
  //         setListData={setListLevel}
  //         onChange={changeListData}
  //         keyString="lvl_auto_scan"
  //         widthRow={25}
  //       />
  //     ) : (
  //       <></>
  //     )}

  //     <TouchableOpacity style={styles.btn} onPress={scanCode}>
  //       <Text>AutoScan</Text>
  //     </TouchableOpacity>
  //   </View>
  // );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -20,
    justifyContent: 'space-evenly',
    flexDirection: 'row',
    alignItems: 'center',
    width: state.wDisplay * 0.96,
    zIndex: 999,
    backgroundColor: mastBlue65,
    borderRadius: 3,
    padding: 10,
  },
  btn: {
    backgroundColor: tasksGreen,
    borderRadius: 4,
    padding: 4,
  },
  inpt: {
    borderBottomWidth: 1,
    borderColor: 'white',
    borderStyle: 'solid',
    height: 20,
    padding: 2,
    borderRadius: 2,
    backgroundColor: mastBlue65,
  },
});
