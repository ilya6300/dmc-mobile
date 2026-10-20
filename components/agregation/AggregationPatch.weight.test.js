const GS = '\x1D';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  Modal: 'Modal',
  Pressable: 'Pressable',
  StyleSheet: {
    create: styles => styles,
  },
}));
jest.mock('../service/state/state_aggregation', () => ({
  aggregation_counter: 0,
  save_ignor_tasks: false,
  saveCollectionGroup: [],
  modal_printer_flag: false,
  aggregationCollection: {
    aggr_gtin: 'PARENT',
    size: 10,
    group: [],
    level: 0,
    task: 14,
  },
  addDMGroup: jest.fn(),
  editDMGroup: jest.fn(),
  resetCountAggr: jest.fn(),
  setParameters: jest.fn(),
  filterActiveGroupAggregation: jest.fn(),
}));
jest.mock('../service/state/async_state', () => ({
  mode_scan_unit: false,
  scan_camera: false,
  getStoreData: jest.fn(),
}));
jest.mock('../service/api/api.request', () => ({}));
jest.mock('../service/state/audio_state', () => ({
  soundSeccess: jest.fn(),
  soundError: jest.fn(),
}));
jest.mock('../service/state/state', () => ({
  modal_60_80: false,
  loadingPage: true,
  hDisplay: 800,
  wDisplay: 400,
  setStatusBar: jest.fn(),
  setScanAllowed: jest.fn(),
  setParameters: jest.fn(),
}));
jest.mock('../service/state/state_scan_code', () => ({
  checkSsccOr: jest.fn(),
}));
jest.mock('../service/state/state_status', () => ({
  status_dm: { error: false, message: '' },
}));
jest.mock('./check.dm', () => ({
  checkResultCodeAggregate: jest.fn(),
}));
jest.mock('../service/utils/data.utils', () => ({
  cloneStucture: jest.fn((source, target) => {
    if (typeof target === 'function') {
      target([...source]);
    }
  }),
}));
jest.mock('../scanning/BroadcastReceiverScaner', () => {
  const React = require('react');
  return {
    BroadcastReceiverScaner: props =>
      React.createElement('BroadcastReceiverScaner', props),
  };
});
jest.mock('../scanning/QRScan', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../UI/MyText', () => ({
  MyText: () => null,
}));
jest.mock('../UI/BackHandlerComponent', () => ({
  BackHandlerComponent: () => null,
}));
jest.mock('../UI/ProgressBarSeccess', () => ({
  ProgressBarSeccess: () => null,
}));
jest.mock('./ListChecAgrDm', () => ({
  ListChecAgrDm: () => null,
}));
jest.mock('./ModeAgregationComponent', () => ({
  ModeAgregationComponent: () => null,
}));
jest.mock('../UI/Modal6080on', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../UI/buttons/BtnStyle', () => ({
  BtnStyle: () => null,
}));
jest.mock('./IgnorTasksModal', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./IgnoreTasks', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../../style/PublicCss', () => ({
  styles: {},
}));
jest.mock('../../style/var_style', () => ({
  error: 'red',
  mastBlue: 'blue',
  tasksGreen: 'green',
}));

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import checkDm from './check.dm';
import audioState from '../service/state/audio_state';
import stateAggregation from '../service/state/state_aggregation';
import stateStatus from '../service/state/state_status';
import { AggregationPatch } from './AggregationPatch';

const renderAggregationPatch = async () => {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <AggregationPatch setAgregationPatch={jest.fn()} />,
    );
  });
  return renderer.root.findByType('BroadcastReceiverScaner').props.scanFunc;
};

describe('AggregationPatch responsHandler: tail и backend weight', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    stateAggregation.aggregationCollection.group = [];
    stateStatus.status_dm.error = false;
  });

  it('передаёт tail и валидный backend weight в addDMGroup', async () => {
    checkDm.checkResultCodeAggregate.mockResolvedValue({
      _dm: {
        dm: 'DM-1',
        status: 60,
        weight: 640,
      },
    });
    const scan = await renderAggregationPatch();
    const tail = `${GS}17271231${GS}3103000640`;

    await act(async () => {
      await scan({ dm: 'DM-1', tail });
    });

    expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
      {
        dm: 'DM-1',
        check: true,
        new: true,
        status: 60,
        weight: 640,
      },
      tail,
    );
    expect(audioState.soundSeccess).toHaveBeenCalledTimes(1);
    expect(audioState.soundError).not.toHaveBeenCalled();
  });

  it('не подменяет неизвестный backend weight нулём', async () => {
    checkDm.checkResultCodeAggregate.mockResolvedValue({
      _dm: {
        dm: 'DM-2',
        status: 60,
        weight: null,
      },
    });
    const scan = await renderAggregationPatch();
    const tail = `${GS}17271231${GS}93ABCD`;

    await act(async () => {
      await scan({ dm: 'DM-2', tail });
    });

    expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
      {
        dm: 'DM-2',
        check: true,
        new: true,
        status: 60,
      },
      tail,
    );
  });

  it.each([
    `${GS}3104001231`,
    `${GS}3105012301`,
  ])(
    'показывает scan-error и не сообщает success для invalid tail %s',
    async tail => {
      checkDm.checkResultCodeAggregate.mockResolvedValue({
        _dm: {
          dm: 'DM-INVALID',
          status: 60,
          weight: null,
        },
      });
      stateAggregation.addDMGroup.mockResolvedValue(false);
      const scan = await renderAggregationPatch();

      await act(async () => {
        await scan({ dm: 'DM-INVALID', tail });
      });

      expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
        {
          dm: 'DM-INVALID',
          check: true,
          new: true,
          status: 60,
        },
        tail,
      );
      expect(audioState.soundError).toHaveBeenCalledTimes(1);
      expect(audioState.soundSeccess).not.toHaveBeenCalled();
    },
  );
});
