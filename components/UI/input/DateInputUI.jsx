import {View, Text, Button} from 'react-native';
import React, {useState} from 'react';
import DatePicker from 'react-native-date-picker';

export const DateInputUI = props => {
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);

  const onConfirm = date => {
    console.log('onConfirm', date);
    setOpen(false);
    setDate(date);
  };

  const onCancel = e => {
    console.log('onCancel', e);
    setOpen(false);
  };

  return (
    <View>
      <Button title="Дата начала" onPress={() => setOpen(true)} />
      <Button title="Дата окончания" onPress={() => setOpen(true)} />
      <DatePicker
        modal
        mode="date"
        open={open}
        date={date}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </View>
  );
};
