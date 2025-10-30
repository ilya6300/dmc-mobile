import {StyleSheet, TouchableOpacity} from 'react-native';
import React, {useEffect, useState} from 'react';
import {MyText} from '../UI/MyText';

const OptionsComponent = props => {
  const [body, setBody] = useState(props.parameter.body);

  useEffect(() => {
    console.log(props.parameter.body)
    setBody(props.parameter.body);
  }, []);

  return (
    <TouchableOpacity style={styles.containerOption}>
      <MyText onPress={() => props.showInput(props.parameter)}>
        {props.parameter.name}
      </MyText>
      <MyText
        onPress={() => props.showInput(props.parameter)}
        style={styles.textCls}>
        {body}
      </MyText>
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
