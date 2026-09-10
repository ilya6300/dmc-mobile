import {
  View,
  StyleSheet,
  Pressable,
  Animated,
  PanResponder,
  ScrollView,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import state from '../../service/state/state';
import { observer } from 'mobx-react-lite';

export const ModalUI_v1 = observer(
  ({ children, flag, setFlag, blocking = true }) => {
  const swipeZoneHeight = 30;
  const slideAnim = useRef(new Animated.Value(state.hDisplay)).current;

  useEffect(() => {
    if (flag) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      slideAnim.setValue(state.hDisplay);
    }
  }, [flag]);

  const scrollViewRef = useRef(null);
  const [isScrollAtTop, setIsScrollAtTop] = useState(true);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Активируем свайп только если скролл вверху и движение вниз
        return isScrollAtTop && gestureState.dy > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          slideAnim.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > swipeZoneHeight * 3) {
          Animated.timing(slideAnim, {
            toValue: state.hDisplay,
            duration: 100,
            useNativeDriver: true,
          }).start(() => setFlag(false));
        } else {
          Animated.spring(slideAnim, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  return flag ? (
    <View
      style={styles.rootOverlay}
      pointerEvents={blocking ? 'auto' : 'box-none'}
    >
      {blocking && (
        <Pressable
          style={styles.overlayBackground}
          onPress={() => setFlag(false)}
        />
      )}

      {/* Модалка */}
      <Animated.View
        style={[
          styles.modalWrapper,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Контент со свайпом на всей области */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.modalContent}
          nestedScrollEnabled={true}
          {...panResponder.panHandlers}
          onScroll={e => {
            setIsScrollAtTop(e.nativeEvent.contentOffset.y <= 0);
          }}
          scrollEventThrottle={16}
        >
          {/* Зона свайпа с ручкой */}
          <View style={styles.swipeZoneContainer}>
            <View style={styles.swipeHandle} />
          </View>

          {children}
        </ScrollView>
      </Animated.View>
    </View>
  ) : null;
  },
);

const styles = StyleSheet.create({
  rootOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
    justifyContent: 'flex-end',
  },
  overlayBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  modalWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100000,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    width: '100%',
  },
  swipeZoneContainer: {
    height: 20,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor: '#000000cb',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    marginBottom: 5,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#000000cb',
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 15,
    paddingBottom: 10,
    maxHeight: state.hDisplay * 0.85,
  },
  swipeHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#ffffff60',
    borderRadius: 2,
  },
});
