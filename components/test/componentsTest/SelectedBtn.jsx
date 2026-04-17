import { View, Text, StyleSheet, Pressable } from 'react-native';
import { mastBlue } from '../../../style/var_style';

export const SelectedBtn = ({
  listData,
  setListData,
  setListDataVisible,
  listDataVisible,
  onChange,
  keyString,
  widthRow,
}) => {
  const styles = StyleSheet.create({
    listSelected: {
      position: 'relative',
    },
    listOption: {
      position: 'absolute',
      top: 22,
    },
    itemConteiner: {
      backgroundColor: mastBlue,
      paddingLeft: 5,
      width: widthRow,
      marginTop: 2,
      borderRadius: 2,
    },
  });
  return (
    <View style={styles.listSelected}>
      <Pressable
        style={styles.itemConteiner}
        onPress={() => setListDataVisible(!listDataVisible)}
      >
        <Text>{listData.find(item => item.active)?.nameRu}</Text>
      </Pressable>
      {listDataVisible ? (
        <View style={styles.listOption}>
          {listData.map(item => (
            <Pressable
              style={styles.itemConteiner}
              key={item.name}
              onPress={() => onChange(item.name, setListData, keyString)}
            >
              <Text>{item.nameRu}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <></>
      )}
    </View>
  );
};
