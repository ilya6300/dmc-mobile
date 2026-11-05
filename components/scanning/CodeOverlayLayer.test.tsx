import React from 'react';
import { Text } from 'react-native';
import TestRenderer, {
  act,
  type ReactTestRenderer,
} from 'react-test-renderer';
import CodeOverlayLayer from './CodeOverlayLayer';
import { tasksGreen } from '../../style/var_style';

describe('CodeOverlayLayer', () => {
  it('renders border and centered label with same color', () => {
    let tree: ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <CodeOverlayLayer
          overlays={[
            {
              id: 'a',
              x: 10,
              y: 20,
              w: 100,
              h: 50,
              presentation: { color: tasksGreen, label: 'ст 30' },
              payload: { dm: 'd1' },
            },
          ]}
          onOverlayPress={jest.fn()}
        />,
      );
    });
    if (!tree) {
      throw new Error('renderer was not created');
    }
    const renderer = tree;
    const text = renderer.root.findByType(Text);
    expect(text.props.children).toBe('ст 30');
    expect(text.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ color: tasksGreen }),
      ]),
    );
    const pressable = renderer.root.findByProps({ testID: 'code-overlay-a' });
    expect(pressable.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ borderColor: tasksGreen }),
      ]),
    );
    const labelWrap = renderer.root.findAllByProps({
      pointerEvents: 'none',
    })[0];
    expect(labelWrap.props.style).toEqual(
      expect.objectContaining({
        alignItems: 'center',
        justifyContent: 'center',
      }),
    );
  });

  it('calls onOverlayPress with payload', () => {
    const onOverlayPress = jest.fn();
    const payload = { dm: 'code-1' };
    let tree: ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <CodeOverlayLayer
          overlays={[
            {
              id: 'b',
              x: 0,
              y: 0,
              w: 40,
              h: 40,
              presentation: { color: '#000', label: 'Нет' },
              payload,
            },
          ]}
          onOverlayPress={onOverlayPress}
        />,
      );
    });
    if (!tree) {
      throw new Error('renderer was not created');
    }
    const renderer = tree;
    act(() => {
      renderer.root.findByProps({ testID: 'code-overlay-b' }).props.onPress();
    });
    expect(onOverlayPress).toHaveBeenCalledWith(payload);
  });

  it('keeps square dimensions after visual padding', () => {
    let tree: ReactTestRenderer | undefined;
    act(() => {
      tree = TestRenderer.create(
        <CodeOverlayLayer
          overlays={[
            {
              id: 'square',
              x: 10,
              y: 20,
              w: 60,
              h: 60,
              presentation: { color: tasksGreen },
            },
          ]}
        />,
      );
    });
    if (!tree) {
      throw new Error('renderer was not created');
    }
    const renderer = tree;

    const pressable = renderer.root.findByProps({
      testID: 'code-overlay-square',
    });
    expect(pressable.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ width: 70, height: 70 }),
      ]),
    );
  });
});
