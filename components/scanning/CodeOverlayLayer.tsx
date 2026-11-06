import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tasksGreen } from '../../style/var_style';

export type OverlayPresentation = {
  color: string;
  label?: string;
};

export type CodeOverlayFrame = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type CodeOverlayLayerItem = CodeOverlayFrame & {
  presentation: OverlayPresentation;
  payload?: unknown;
};

type CodeOverlayLayerProps = {
  overlays: CodeOverlayLayerItem[];
  fallbackColor?: string;
  onOverlayPress?: (payload: unknown) => void;
};

const CodeOverlayLayer = ({
  overlays,
  fallbackColor = '#28ad0d',
  onOverlayPress,
}: CodeOverlayLayerProps) => (
  <View style={styles.layer} pointerEvents="box-none">
    {overlays.map(item => {
      const color =
        item.presentation?.label !== 'ок' && item.presentation?.color
          ? item.presentation?.color
          : item.presentation?.label === 'ок' && item.presentation?.color
          ? tasksGreen
          : fallbackColor;
      const label = item.presentation?.label;
      return (
        <Pressable
          key={item.id}
          testID={`code-overlay-${item.id}`}
          onPress={() => {
            if (item.payload !== undefined) {
              onOverlayPress?.(item.payload);
            }
          }}
          style={[
            styles.frame,
            {
              borderColor: color,
              left: item.x - 5,
              top: item.y - 5,
              width: item.w + 10,
              height: item.h + 10,
            },
          ]}
        >
          {label ? (
            <View style={styles.labelWrap} pointerEvents="none">
              <Text style={[styles.label, { color }]} numberOfLines={1}>
                {label}
              </Text>
            </View>
          ) : null}
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  frame: {
    position: 'absolute',
    borderWidth: 2,
    borderStyle: 'solid',
    overflow: 'hidden',
  },
  labelWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default CodeOverlayLayer;
