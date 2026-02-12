import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { MyOptionRow } from '../buttons/MyOptionRow';
import { MyTextColorStatic } from '../MyTextColorStatic';
import PublicCss from '../../../style/PublicCss';
import { observer } from 'mobx-react-lite';

export const SelectBlock_v1 = observer(props => {
  // Принимающие пропсы:
  // value - имя списка по умолчанию
  // type_data = key, значит обработка используется через отрисовку поиска динамических ключей - Object.entries. Елии props.type_data = array то стандартный массив через map. По умолчанию встаёт как array
  // func - функция которая будет отрабатывать выбор
  // list - принимающий объект который будет отрисован списком
  // itemValue - если какой ключ отрисовывает через map
  // itemKey - если какой ключ будет ключом

  useEffect(() => {
    setValue(props?.value);
  }, [props.value]);

  const [listVisible, setListVisible] = useState(false);
  const typeData = props?.type_data || 'array';
  const itemValue = props?.itemValue;
  const itemKey = props?.itemKey;
  const [value, setValue] = useState(props?.value);

  const onChangeSelect = item => {
    console.log(item);
    setValue(item?.value || item);
    props.func(item);
    setListVisible(false);
  };

  const visibleList = () => {
    console.log(props.list);
    setListVisible(!listVisible);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={PublicCss.styles.mb10}
        onPress={visibleList}
      >
        <MyTextColorStatic>{value}</MyTextColorStatic>
      </TouchableOpacity>
      {listVisible ? (
        <ScrollView>
          {/* {props.type_data === 'key' ? (
            Object.entries(props.list).map(([key, value]) => {
              key !== 'data' ? (
                <TouchableOpacity onPress={() => onChangeSelect()}>
                  <Text>
                    {key}
                    {value}
                  </Text>
                </TouchableOpacity>
              ) : (
                <></>
              );
            })
          ) : (
            <></>
          )} */}
          {typeData === 'array' ? (
            props.list.map(item => (
              <MyOptionRow
                key={itemKey ? item?.name : item}
                onPress={() => onChangeSelect(item)}
                value={itemValue ? item?.value : item}
              />
            ))
          ) : (
            <></>
          )}
        </ScrollView>
      ) : (
        <></>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 'auto',
  },
});
