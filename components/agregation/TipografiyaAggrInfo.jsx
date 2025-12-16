import { Button, View } from 'react-native';
import { MyText } from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import async_state from '../service/state/async_state';
import { GrayInfo } from '../UI/GrayInfo';

export const TipografiyaAggrInfo = ({ setQueryAggrTypografiya }) => {
  const modeTipogragiyaOff = () => {
    async_state.getStoreData('aggr_tipografiya', false);
    setQueryAggrTypografiya(false);
  };

  return (
    <View style={PublicCss.styles.containerAgregationTop}>
      <GrayInfo text="Задание взято с включенной настройкой типографских кодов агрегатов" />
      <GrayInfo
        text='Если у вас заранее напечатанные коды агрегатов, то нажмите
        "Продолжить". Если коды агрегатов будут распечатаны во время
        сериализации, то нажмите "Отключить"'
      />

      <View style={PublicCss.styles.btnContainer_sb}>
        <Button
          onPress={() => setQueryAggrTypografiya(false)}
          title="Продолжить"
        />

        <Button onPress={modeTipogragiyaOff} title=" Отключить " />
      </View>
    </View>
  );
};
