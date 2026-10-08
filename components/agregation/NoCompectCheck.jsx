import { View, Text, StyleSheet, Button } from 'react-native';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { tasksGreen } from '../../style/var_style';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state from '../service/state/state';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const NoCompectCheck = (props) => {
  return (
    <View style={styles.containerAgregationFinished}>
      <BackHandlerComponent />
      <View style={styles.infoContainer}>
        {props.info ? (
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Собрать</Text> — агрегат собран
            не полностью ({props.info}). Если вы уверены, что хотите закрыть
            неполный агрегат, нажмите «Собрать».
          </MyText>
        ) : state_aggregation.aggregation_counter !==
          state_aggregation.aggregationCollection.size ? (
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Собрать</Text> - агрегат собран
            не полностью {props.info}. Если вы уверены, что хотите закрыть
            неполный агрегат, нажмите - "Собрать"
          </MyText>
        ) : (
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Собрать</Text> - собрать агрегат
          </MyText>
        )}
      </View>
      <View style={styles.buttonContainerSerialization}>
        <View style={styles.subContainerBtn}>
          <BtnStyle
            title="Собрать"
            color={tasksGreen}
            style={{ width: state.wDisplay * 0.4 }}
            onPress={props.completeAggrigate}
          />
          <BtnStyle
            title="Вернуться"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={props.continueAgregation}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  containerAgregationFinished: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  infoContainer: {
    gap: 15,
  },
  infoText: {
    fontSize: 20,
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  subContainerBtn: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
});
