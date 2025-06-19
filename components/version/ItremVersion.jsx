import {View, Pressable, StyleSheet} from 'react-native';
import React, {useState} from 'react';
import {MyText} from '../UI/MyText';
import PublicCss from '../../style/PublicCss';

const ItremVersion = props => {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.version_container}>
      <Pressable
        style={PublicCss.styles.btnContainer_sb}
        onPress={() => setVisible(!visible)}>
        <MyText style={styles.title}>{props.v.ver}</MyText>
        <MyText style={styles.title}>{props.v.date}</MyText>
      </Pressable>
      {visible ? props.v.body.map(b => <MyText>{b}</MyText>) : <></>}
    </View>
  );
};

export default ItremVersion;

const styles = StyleSheet.create({
  version_container: {
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
  },
});
