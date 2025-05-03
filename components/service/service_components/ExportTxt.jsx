import {Text, View} from 'react-native';
import React from 'react';
import RNFS from 'react-native-fs';
import state_debug from '../state/state_debug';
import {MyText} from '../../UI/MyText';

export const ExportTxt = props => {
  const writeFile = async () => {
    const stringList = state_debug.list_debug.map(
      d => `${d.date} ${d.name} ${d.message}`,
    );
    const fileContent = stringList.join('\n');

    // Путь к файлу, куда будет сохранен текст
    const path = '/storage/emulated/0/Download/_logs_dmc_mobile.txt';

    try {
      console.log(path, fileContent);
      // Записываем содержимое в файл
      await RNFS.writeFile(path, fileContent, 'utf8');
      console.log('Файл успешно создан:', path);
    } catch (error) {
      console.error('Ошибка при создании файла:', error);
    }
  };
  return (
    <View>
      <MyText onPress={writeFile}>{props.text}</MyText>
    </View>
  );
};
