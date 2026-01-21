import { View, Text, StyleSheet, Button } from 'react-native';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import { tasksGreen } from '../../style/var_style';
export const NoCompectCheck = props => {
  return (
    <View style={styles.containerAgregationFinished}>
      <View style={styles.infoContainer}>
        {state_aggregation.aggregation_counter !==
        state_aggregation.aggregationCollection.size ? (
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Собрать</Text> - агрегат собран
            не полностью {props.info}. Если вы уверены, что хотите закрыть
            неполный агрегат, нажмите - "Собрать"
            {/* {state_aggregation.aggregation_counter} из{' '}
            {state_aggregation.aggregationCollection.size} */}
          </MyText>
        ) : (
          <MyText style={styles.infoText}>
            <Text style={{ color: tasksGreen }}>Собрать</Text> - собрать агрегат
          </MyText>
        )}
      </View>
      <View style={styles.buttonContainerSerialization}>
        <View style={styles.subContainerBtn}>
          <Button
            color={tasksGreen}
            title="     Собрать     "
            onPress={props.completeAggrigate}
          />
          <Button title="Продолжить" onPress={props.continueAgregation} />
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
