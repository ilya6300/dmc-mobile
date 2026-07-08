import { View, Text, StyleSheet, Button } from 'react-native';
import React, { useEffect, useState } from 'react';
import DatePicker from 'react-native-date-picker';
import PublicCss from '../../../style/PublicCss';
// import {Button} from '@rneui/themed';
import { tasksGreen } from '../../../style/var_style';
import state_1c from '../../service/state/state_1c';
import apiRequest1c from '../../service/api/api.request.1c';

export const DateInputUI = props => {
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');

  const getDocuments = async () => {
    await apiRequest1c.getAllDocunets();
  };

  const parseDate = date => {
    const newDate = new Date(date);
    const day = newDate.getDate();
    const month = newDate.getMonth() + 1;
    const yare = newDate.getFullYear();
    const resultDate = `${String(day).padStart(2, '0')}.${String(
      month,
    ).padStart(2, '0')}.${String(yare).slice(2)}`;
    return resultDate;
  };

  useEffect(() => {
    setDateStart(parseDate(state_1c.dateStart));
    setDateEnd(parseDate(state_1c.dateEnd));
    getDocuments();
  }, [state_1c.dateStart, state_1c.dateEnd]);
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);

  const onConfirm = (date, funcDate, funcFlag) => {
    state_1c.setParameters(funcDate, date);
    funcFlag(false);
  };

  const onCancel = func => {
    func(false);
  };

  //
  // const [date, setDate] = useState(new Date());
  // const [open, setOpen] = useState(false);
  // //

  return (
    <View>
      {/* <Button title="Open" onPress={() => setOpen(true)} />
      <DatePicker
        modal
        open={open}
        date={date}
        onConfirm={date => {
          setOpen(false);
          setDate(date);
        }}
        onCancel={() => {
          setOpen(false);
        }}
      /> */}

      <View style={PublicCss.styles.btnContainer_sb}>
        {/* <Button
          buttonStyle={{
            backgroundColor: tasksGreen,
          }}
          titleStyle={{
            fontSize: 13,
          }}
          title={`с ${dateStart}`}
          onPress={() => setOpenStart(true)}
        />

        <Button
          buttonStyle={{
            backgroundColor: tasksGreen,
          }}
          titleStyle={{
            fontSize: 13,
          }}
          title={`по ${dateEnd}`}
          onPress={() => setOpenEnd(true)}
        /> */}
        <Button title={`с ${dateStart}`} onPress={() => setOpenStart(true)} />
        <Button title={`по ${dateEnd}`} onPress={() => setOpenEnd(true)} />
      </View>
      <DatePicker
        modal
        mode="date"
        open={openStart}
        date={new Date(state_1c.dateStart)}
        onConfirm={date => onConfirm(date, 'dateStart', setOpenStart)}
        onCancel={() => onCancel(setOpenStart)}
      />
      <DatePicker
        modal
        mode="date"
        open={openEnd}
        date={state_1c.dateEnd}
        onConfirm={date => onConfirm(date, 'dateEnd', setOpenEnd)}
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
