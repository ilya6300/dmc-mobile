import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import React from 'react';
import state_funcional from '../service/state/state_funcional';
import {MyText} from '../UI/MyText';
import {observer} from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import {blackBack, mastBlue, whiteBack} from '../../style/var_style';

export const SelectStartPage = observer(({selectMenu}) => {
  const setPage = item => {
    // console.log(item);
    selectMenu(item);
    state_funcional.setStartActive(item);
  };

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: !async_state.black_theme ? whiteBack : blackBack},
      ]}>
      <MyText style={styles.itemTitle}>Выберите стартовую страницу</MyText>
      <ScrollView style={styles.itemElemets}>
        {state_funcional.collectionMenu.map(item => (
          <TouchableOpacity
            onPress={() => setPage(item)}
            style={[
              styles.itemContainer,
              {backgroundColor: item.start_active ? mastBlue : '#b2b2b26b'},
            ]}
            key={item.id}>
            <MyText style={styles.itemText}>{item.name}</MyText>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemContainer: {
    width: '96%',
    padding: 12,
    marginBottom: 5,
    borderRadius: 2,
  },
  itemTitle: {
    // position: 'absolute',
    top: 0,
    fontSize: 24,
    margin: 10,
    fontWeight: 300,
  },
  itemText: {
    fontSize: 22,
  },
  itemElemets: {
    height: '95%,',
    width: '100%',
    marginLeft: 12,
  },
});
