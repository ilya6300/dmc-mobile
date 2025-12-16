import { TouchableOpacity, Switch, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';

export const SwiftSettingComponent = observer(props => {
  const [isEnabled, setIsEnabled] = useState(false);

  const checkSwitch = async () => {
    if (
      async_state[`${props.async_name}`] === 'true' ||
      async_state[`${props.async_name}`] === true
    ) {
      setIsEnabled(true);
    } else {
      setIsEnabled(false);
    }
  };
  useEffect(() => {
    checkSwitch();
  }, [async_state.aggr_tipografiya, async_state.control_print_aggregation]);

  const toggleSwitch = async () => {
    let bool;
    !isEnabled ? (bool = true) : (bool = false);
    setIsEnabled(bool);
    async_state.getStoreData(props.async_name, bool);
  };

  return (
    <TouchableOpacity
      onPress={toggleSwitch}
      style={[styles.containerSwitch, props.style]}
    >
      <MyText style={[styles.textSwift, props.styleText]}>{props.name}</MyText>
      <Switch
        thumbColor={isEnabled ? '#2196f3' : '#f4f3f4'}
        trackColor={isEnabled ? '#767577' : '#81b0ff'}
        onValueChange={toggleSwitch}
        value={isEnabled}
      />
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  containerSwitch: {
    width: '100%',
    minHeight: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  textSwift: {
    fontSize: 17,
    width: '80%',
  },
});
