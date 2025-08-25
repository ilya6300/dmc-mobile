import {Text, View} from 'react-native';
import React from 'react';
import RNFS from 'react-native-fs';
import state_debug from '../state/state_debug';
import {MyText} from '../../UI/MyText';
import state_version from '../state/state_version';
import state from '../state/state';

export const ExportTxt = props => {
  const writeFile = async () => {
    const stringList = state_debug.list_debug.map(
      d => `${d.date} ${d.name} ${d.message}`,
    );
    const fileContent = stringList.join('\n');

    // Путь к файлу, куда будет сохранен текст
    const path = `/storage/emulated/0/Download/logs_dmc_mobile_${state_version.version_app}.txt`;

    try {
      // Записываем содержимое в файл
      await RNFS.writeFile(path, fileContent, 'utf8');
      state.visibleMessageServer(true, 'Файл сохранён в папку загрузки на устройсте.');
    } catch (error) {
      state.visibleMessageServer(true, 'Ошибка при создании файла.');
      console.error('Ошибка при создании файла:', error);
    }
  };
  return (
    <View>
      <MyText onPress={writeFile}>{props.text}</MyText>
    </View>
  );
};
