import {useEffect, useState} from 'react';
import auto_test_state from '../state/auto_test_state';
import {Button, StyleSheet, Text, View} from 'react-native';
import state from '../state/state';
import {observer} from 'mobx-react-lite';
import {error, tasksGreen} from '../../../style/var_style';
import PublicCss from '../../../style/PublicCss';

export const TestComponent = observer(({selectMenu}) => {
  useEffect(() => {
    // console.log('TestComponent');
    auto_test_state.setParametrs('auto_test', true);
  }, []);

  const [top, setTop] = useState(0.76);

  const Header = () => {
    return (
      <View style={[styles.header, PublicCss.styles.btnContainer_sb]}>
        <View>
          <View style={[styles.btnContainer_sb]}>
            <Text style={styles.textHeader}>Задач всего: </Text>
            <Text style={styles.textHeader}>
              {auto_test_state.autoTestTasks.length}
            </Text>
          </View>
          <View style={[styles.btnContainer_sb]}>
            <Text style={styles.textHeader}>Выполнено:</Text>
            <Text style={styles.textHeader}>
              {/* {auto_test_state.autoTestTasks.length} */}
            </Text>
          </View>
        </View>
        {!auto_test_state.manual_start ? (
          <Button
            title="Start"
            color={tasksGreen}
            onPress={() => {
              auto_test_state.startTesting(selectMenu);
              auto_test_state.setParametrs('manual_start', true);
            }}
          />
        ) : (
          <Button title="Ждите" />
        )}

        <Button
          title="[[]]"
          color={tasksGreen}
          onPress={() => setTop(top === 0.76 ? 0 : 0.76)}
        />
        <Button
          title="X"
          color={tasksGreen}
          onPress={() => auto_test_state.setParametrs('auto_test', false)}
        />
      </View>
    );
  };

  const BodyChecking = observer(() => {
    return (
      <View style={styles.bodyContainer}>
        {auto_test_state.autoTestTasks.map(t => (
          <View>
            <View style={styles.btnContainer_sb}>
              <Text style={styles.textHeader}>{t.name}</Text>
              <Text
                style={{
                  color: !t.active
                    ? 'black'
                    : t.active && !t.check
                    ? '#f0b323'
                    : t.check && !t.error
                    ? tasksGreen
                    : error,
                }}>
                {!t.active
                  ? 'Не начат'
                  : t.active && !t.check
                  ? 'Идёт тест'
                  : t.active && t.check && !t.error
                  ? 'Ок'
                  : 'Ошибка'}
              </Text>
            </View>
            {t.listError.length !== 0 ? (
              <>
                {t.listError.map(err => (
                  <Text style={{color: error}} key={err}>
                    {err}
                  </Text>
                ))}
              </>
            ) : (
              <></>
            )}
          </View>
        ))}
      </View>
    );
  });

  if (auto_test_state.auto_test) {
    return (
      <View style={[styles.testingContainer, {top: state.hDisplay * top}]}>
        <Header />
        <BodyChecking />
      </View>
    );
  }
});

const styles = StyleSheet.create({
  testingContainer: {
    position: 'absolute',
    zIndex: 99,
    backgroundColor: 'white',
    borderWidth: 2,
    borderStyle: 'solid',
    borderColor: tasksGreen,
    borderRadius: 10,
    bottom: 0,
    left: 5,
    right: 5,
  },
  header: {
    width: '100%',
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    borderBottomColor: tasksGreen,
    padding: 8,
  },
  textHeader: {
    color: 'black',
  },
  btnContainer_sb: {
    // width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bodyContainer: {
    padding: 20,
  },
});
