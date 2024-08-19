import {Text, StyleSheet, TouchableOpacity} from 'react-native';
import React, {useState} from 'react';

const OptionsComponent = props => {
  const [body, setBody] = useState(props.parameter.body);

  return (
    <TouchableOpacity style={styles.containerOption}>
      <Text onPress={() => props.showInput(props.parameter)}>
        {props.parameter.name}
      </Text>
      <Text
        onPress={() => props.showInput(props.parameter)}
        style={styles.textCls}>
        {body}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  containerOption: {
    width: '100%',
    height: 60,
  },
  inpCls: {
    borderBottomWidth: 1,
    borderStyle: 'solid',
  },
  textCls: {
    color: 'black',
    height: 25,
    fontSize: 17,
  },
  inpContainerCls: {
    width: '90%',
    height: 25,
    padding: 0,
  },
  myModal: {
    zIndex: 100,
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'white',
  },
});

export default OptionsComponent;
