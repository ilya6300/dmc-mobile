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
  if (!flag) return null; // Если не активно, вообще ничего не рендерим
  return (
    <View
      style={styles.rootOverlay}
      pointerEvents="box-none" // ВАЖНО: пропускает клики сквозь прозрачную зону
    >
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.animatedWrapper,
          { height: height, transform: [{ translateY: transleteY }] },
        ]}
      >
        <Pressable
          onPress={() => {
            setFlag(false);
          }}
          // style={styles.modalContainer}
        >
          <Pressable
            // {...panResponder.panHandlers}
            style={[styles.modalVisibleContainer, { height: height }]}
          >
            {children}
          </Pressable>
        </Pressable>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  rootOverlay: {
    ...StyleSheet.absoluteFillObject, // Растягиваем на весь экран
    zIndex: 1000,
    justifyContent: 'flex-end', // Прижимаем контент к низу
  },
  animatedWrapper: {
    width: state.wDisplay,
    alignItems: 'center',
  },
  // modalContainer: {
  //   flex: 1,
  //   alignItems: 'center',
  //   justifyContent: 'flex-end',
  //   zIndex: 10,
  // },
  modalVisibleContainer: {
    // height: 250,
    width: '100%',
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
