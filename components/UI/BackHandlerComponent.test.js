import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { BackHandler, Text } from 'react-native';
import { BackHandlerComponent } from './BackHandlerComponent';

describe('BackHandlerComponent', () => {
  let addListenerSpy;
  let backPressHandler;

  beforeEach(() => {
    addListenerSpy = jest
      .spyOn(BackHandler, 'addEventListener')
      .mockImplementation((_event, handler) => {
        backPressHandler = handler;
        return { remove: jest.fn() };
      });
  });

  afterEach(() => {
    addListenerSpy.mockRestore();
    jest.useRealTimers();
  });

  it('registers hardwareBackPress listener on mount', () => {
    act(() => {
      TestRenderer.create(<BackHandlerComponent />);
    });
    expect(addListenerSpy).toHaveBeenCalledWith(
      'hardwareBackPress',
      expect.any(Function),
    );
  });

  it('returns true from back action and shows message', () => {
    let renderer;
    act(() => {
      renderer = TestRenderer.create(<BackHandlerComponent />);
    });
    let result;
    act(() => {
      result = backPressHandler();
    });
    expect(result).toBe(true);
    const message = renderer.root.findAllByType(Text)[0];
    expect(message.props.children).toContain('выход из приложения запрещён');
  });

  it('removes listener on unmount', () => {
    const removeMock = jest.fn();
    addListenerSpy.mockImplementation((_event, handler) => {
      backPressHandler = handler;
      return { remove: removeMock };
    });
    let renderer;
    act(() => {
      renderer = TestRenderer.create(<BackHandlerComponent />);
    });
    act(() => {
      renderer.unmount();
    });
    expect(removeMock).toHaveBeenCalled();
  });

  it('hides message after timeout', () => {
    jest.useFakeTimers();
    let renderer;
    act(() => {
      renderer = TestRenderer.create(<BackHandlerComponent />);
    });
    act(() => {
      backPressHandler();
    });
    expect(renderer.root.findAllByType(Text).length).toBeGreaterThan(0);
    act(() => {
      jest.advanceTimersByTime(3000);
    });
    expect(renderer.root.findAllByType(Text).length).toBe(0);
  });
});
