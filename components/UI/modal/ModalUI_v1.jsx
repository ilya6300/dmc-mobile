import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  Animated,
  PanResponder,
} from 'react-native';
import state from '../../service/state/state';
import { observer } from 'mobx-react-lite';

export const ModalUI_v1 = observer(({ children, flag, setFlag, height }) => {
  // const topConst = state.hDisplay - height;
  const topConst = 0;

  const transleteY = new Animated.Value(topConst);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      // Активируем только при движении пальца более чем на 5 пикселей
      return Math.abs(gestureState.dy) > 5;
    },
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dy > topConst) {
        transleteY.setValue(gestureState.dy);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dy > height / 10) {
        // Если свайпнули вниз достаточно сильно — закрываем
        Animated.timing(transleteY, {
          toValue: state.hDisplay,
          duration: 100,
          useNativeDriver: true,
        }).start(() => {
          setFlag(false);
          transleteY.setValue(topConst); // Сбрасываем для следующего открытия
        });
      } else {
        Animated.spring(transleteY, {
          toValue: topConst,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  return (
    <Modal
      transparent={true}
      visible={flag}
      onRequestClose={() => setFlag(false)}
      animationType="none" // Анимацию вы контролируете сами через Animated.View
    >
      <View style={styles.rootOverlay}>
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            styles.animatedWrapper,
            { height: height, transform: [{ translateY: transleteY }] },
          ]}
        >
          <Pressable style={[styles.modalVisibleContainer, { height: height }]}>
            {children}
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  rootOverlay: {
    ...StyleSheet.absoluteFillObject, // Растягиваем на весь экран
    zIndex: 9999,
    justifyContent: 'flex-end', // Прижимаем контент к низу
    pointerEvents: 'box-none',
    backgroundColor: '#381cd480',
  },
  animatedWrapper: {
    zIndex: 9998,
    width: state.wDisplay,
    alignItems: 'center',
    bottom: 0,
  },
  modalVisibleContainer: {
    zIndex: 9998,
    width: state.wDisplay,
    backgroundColor: '#000000cb',
    justifyContent: 'center',
    gap: state.hDisplay * 0.02,
    paddingLeft: 15,
    paddingRight: 15,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    paddingBottom: 0,
  },
});
