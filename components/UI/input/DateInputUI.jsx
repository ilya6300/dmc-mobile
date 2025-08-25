import {View, Text, StyleSheet} from 'react-native';
import React, {useState} from 'react';
import DatePicker from 'react-native-date-picker';
import PublicCss from '../../../style/PublicCss';
import {MyText} from '../MyText';
import {Button} from '@rneui/themed';
import {tasksGreen} from '../../../style/var_style';
import state_1c from '../../service/state/state_1c';

export const DateInputUI = props => {
  // const [dateStart, setDateStart] = useState(new Date());
  // const [dateEnd, setDateEnd] = useState(new Date());
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const onConfirm = (date, funcDate, funcFlag) => {
    console.log('onConfirm', date, funcDate);
    // state_1c[`${}`](date);
    funcFlag(false);
  };

  const onCancel = func => {
    func(false);
  };

  return (
    <View>
      <View
        style={[PublicCss.styles.btnContainer_sb, PublicCss.styles.centerH]}>
        <MyText>с {state_1c.dateStart.toLocaleDateString()}</MyText>
        <Button
          buttonStyle={{
            backgroundColor: tasksGreen,
          }}
          titleStyle={{
            fontSize: 13,
          }}
          title="Дата начала"
          onPress={() => setOpenStart(true)}
        />
        <MyText>по {state_1c.dateEnd.toLocaleDateString()}</MyText>
        <Button
          buttonStyle={{
            backgroundColor: tasksGreen,
          }}
          titleStyle={{
            fontSize: 13,
          }}
          title="Дата окончания"
          onPress={() => setOpenEnd(true)}
        />
      </View>

      <DatePicker
        modal
        mode="date"
        open={openStart}
        date={state_1c.dateStart}
        onConfirm={date => onConfirm(date, setDateStart, setOpenStart)}
        onCancel={() => onCancel(setOpenStart)}
      />
      <DatePicker
        modal
        mode="date"
        open={openEnd}
        date={state_1c.dateEnd}
        onConfirm={date => onConfirm(date, setDateEnd, setOpenEnd)}
        onCancel={() => onCancel(setOpenEnd)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  // btnDate: {
  //   fontSize: 10,
  // },
});
