import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import React, { useState } from 'react';
import stateDebug from '../state.debug';

export const AutoScan = ({ onScan }) => {
  const [valueLvl, setValueLvl] = useState(stateDebug.lvl_auto_scan);
  const [valueTypeCode, setValueTypeCode] = useState(
    stateDebug.type_code_auto_scan,
  );

  const changeValueTepeCode = e => {
    let typeCode;
    if (e !== 'd' && e !== 'a' && e.length >= 1) {
      typeCode = 'd';
      setValueTypeCode('d');
    } else {
      console.log(e);
      typeCode = e;
    }
    setValueTypeCode(typeCode);
    stateDebug.setParameter('type_code_auto_scan', typeCode);
  };

  const changeValuelevel = e => {
    let level;
    if (typeof Number(e) === 'number' && Number(e) >= 0 && Number(e) <= 2) {
      level = e;
    } else {
      level = 0;
    }
    setValueLvl(level);
    stateDebug.setParameter('lvl_auto_scan', level);
  };

  const scanCode = () => {
    const isAggregate = valueTypeCode === 'a';
    const codeID = stateDebug.scanTestCode(
      'arrayDebug1C',
      valueLvl,
      isAggregate,
    );
    if (codeID) {
      onScan(codeID);
    }
  };
  // return;
  if (!stateDebug.auto_scan_debug) return;
  return (
    <View style={styles.container}>
      <TextInput
        value={valueTypeCode}
        onChangeText={e => changeValueTepeCode(e)}
        placeholder="d: dm, a: aggr"
      />
      <TextInput
        value={valueLvl}
        onChangeText={e => changeValuelevel(e)}
        placeholder="lvl"
      />

      <TouchableOpacity style={styles.btn} onPress={scanCode}>
        <Text>AutoScan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -115,
    justifyContent: 'space-evenly',
    flexDirection: 'row',
    alignItems: 'center',
  },
  btn: {
    color: 'red',
    borderColor: 'red',
    borderWidth: 1,
    borderStyle: 'solid',
    borderRadius: 4,
    padding: 4,
  },
});
