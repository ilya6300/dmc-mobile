import {View, Text, Button} from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import {MyText} from '../UI/MyText';
import state_1c from '../service/state/state_1c';
import {tasksGreen} from '../../style/var_style';

export const Document1C = () => {
  return (
    <View style={PublicCss.styles.containerPosiTop}>
      <View style={PublicCss.styles.btnContainer_sb}>
        <Button
          title="      Выйти      "
        //   onPress={() => setFinishedProgreeFlag(false)}
        />
        <Button
          color={tasksGreen}
          title="Завершить"
        //   onPress={() => closedFinishedModal(62)}
        />
      </View>
      <MyText>{state_1c.document_1c.doc_name}</MyText>
    </View>
  );
};
