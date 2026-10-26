const GS = '\x1D';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  Button: 'Button',
  StyleSheet: {
    create: styles => styles,
  },
}));
jest.mock('../service/state/state_aggregation', () => ({
  save_ignor_tasks: false,
  ignor_tasks: false,
  modal_printer_flag: false,
  status_scan_dm: 0,
  aggregationCollection: {
    aggr_gtin: 'PARENT',
    size: 10,
    group: [],
    level: 0,
    task: 14,
  },
  addDMGroup: jest.fn(),
  removeDMGroup: jest.fn(),
  resetCountAggr: jest.fn(),
  setParameters: jest.fn(),
  resolveItemDeltaWeight: jest.fn().mockResolvedValue(null),
  captureParentWeightChain: jest.fn().mockResolvedValue([]),
  applyWeightDeltaToChainSnapshot: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../service/state/async_state', () => ({
  scan_camera: false,
  check_modal_speed_aggr: false,
}));
jest.mock('../service/api/api.request', () => ({
  patchDM: jest.fn(),
  upDateAggregationID: jest.fn(),
  getAggregationID: jest.fn(),
}));
jest.mock('../service/state/audio_state', () => ({
  soundSeccess: jest.fn(),
  soundError: jest.fn(),
}));
jest.mock('../service/state/state', () => ({
  scan_allowed: true,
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
jest.mock('../UI/Modal6080on', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: props => React.createElement('Modal6080on', props),
  };
});
jest.mock('../UI/buttons/BtnStyle', () => {
  const React = require('react');
  return {
    BtnStyle: props => React.createElement('BtnStyle', props),
  };
});
jest.mock('./IgnorTasksModal', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: props => React.createElement('IgnorTasksModal', props),
  };
});
jest.mock('./IgnoreTasks', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../../style/PublicCss', () => ({
  styles: {},
}));
jest.mock('../../style/var_style', () => ({
  error: 'red',
  tasksGreen: 'green',
}));

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import checkDm from './check.dm';
import apiRequest from '../service/api/api.request';
import asyncState from '../service/state/async_state';
import audioState from '../service/state/audio_state';
import state from '../service/state/state';
import stateAggregation from '../service/state/state_aggregation';
import stateStatus from '../service/state/state_status';
import { AgregationSpeed } from './AgregationSpeed';

const AGR_CODE = 'AGR-1';

const renderAgregationSpeed = async () => {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <AgregationSpeed setAgregationSpeed={jest.fn()} agrCode={AGR_CODE} />,
    );
  });
  return {
    renderer,
    scan: renderer.root.findByType('BroadcastReceiverScaner').props.scanFunc,
  };
};

const pressAddInModal = async renderer => {
  const addBtn = renderer.root
    .findAllByType('BtnStyle')
    .find(node => node.props.title === 'Добавить');
  await act(async () => {
    await addBtn.props.onPress();
  });
};

describe('AgregationSpeed: tail и backend weight', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    asyncState.check_modal_speed_aggr = false;
    state.modal_60_80 = false;
    state.scan_allowed = true;
    stateAggregation.status_scan_dm = 0;
    stateAggregation.aggregationCollection.group = [];
    stateAggregation.aggregationCollection.size = 10;
    stateAggregation.aggregationCollection.level = 0;
    stateAggregation.ignor_tasks = false;
    stateAggregation.save_ignor_tasks = false;
    stateAggregation.addDMGroup.mockResolvedValue(true);
    apiRequest.patchDM.mockResolvedValue(200);
    apiRequest.upDateAggregationID.mockResolvedValue(200);
    stateStatus.status_dm.error = false;
    stateStatus.status_dm.message = 'add failed';
  });

  describe('direct', () => {
    it('передаёт tail и валидный backend weight в addDMGroup', async () => {
      checkDm.checkResultCodeAggregate.mockResolvedValue({
        _dm: {
          dm: 'DM-1',
          status: 60,
          weight: 640,
        },
      });
      const { scan } = await renderAgregationSpeed();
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
      const { scan } = await renderAgregationSpeed();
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

    it.each([`${GS}3104001231`, `${GS}3105012301`])(
      'addDMGroup false для invalid tail %s: scan-error без success и updateParent',
      async tail => {
        checkDm.checkResultCodeAggregate.mockResolvedValue({
          _dm: {
            dm: 'DM-INVALID',
            status: 60,
            weight: null,
          },
        });
        stateAggregation.addDMGroup.mockResolvedValue(false);
        const { scan } = await renderAgregationSpeed();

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
        expect(apiRequest.patchDM).not.toHaveBeenCalled();
        expect(apiRequest.upDateAggregationID).not.toHaveBeenCalled();
        expect(
          stateAggregation.applyWeightDeltaToChainSnapshot,
        ).not.toHaveBeenCalled();
      },
    );
  });

  describe('modal', () => {
    beforeEach(() => {
      asyncState.check_modal_speed_aggr = true;
    });

    it('передаёт tail и валидный backend weight в addDMGroup', async () => {
      checkDm.checkResultCodeAggregate.mockResolvedValue({
        _dm: {
          dm: 'DM-1',
          status: 60,
          weight: 640,
        },
      });
      const { renderer, scan } = await renderAgregationSpeed();
      const tail = `${GS}17271231${GS}3103000640`;

      await act(async () => {
        await scan({ dm: 'DM-1', tail });
      });
      await pressAddInModal(renderer);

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
      const { renderer, scan } = await renderAgregationSpeed();
      const tail = `${GS}17271231${GS}93ABCD`;

      await act(async () => {
        await scan({ dm: 'DM-2', tail });
      });
      await pressAddInModal(renderer);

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

    it.each([`${GS}3104001231`, `${GS}3105012301`])(
      'addDMGroup false для invalid tail %s: scan-error без success и updateParent',
      async tail => {
        checkDm.checkResultCodeAggregate.mockResolvedValue({
          _dm: {
            dm: 'DM-INVALID',
            status: 60,
            weight: null,
          },
        });
        stateAggregation.addDMGroup.mockResolvedValue(false);
        const { renderer, scan } = await renderAgregationSpeed();

        await act(async () => {
          await scan({ dm: 'DM-INVALID', tail });
        });
        await pressAddInModal(renderer);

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
        expect(apiRequest.patchDM).not.toHaveBeenCalled();
        expect(apiRequest.upDateAggregationID).not.toHaveBeenCalled();
        expect(
          stateAggregation.applyWeightDeltaToChainSnapshot,
        ).not.toHaveBeenCalled();
      },
    );
  });

  describe('alien', () => {
    it('передаёт original tail и backend weight через checkDMnextAdd', async () => {
      asyncState.check_modal_speed_aggr = true;
      stateAggregation.ignor_tasks = true;
      stateAggregation.save_ignor_tasks = true;
      checkDm.checkResultCodeAggregate.mockResolvedValue({
        _dm: {
          dm: 'DM-ALIEN',
          status: 60,
          weight: 123,
        },
      });
      const { renderer, scan } = await renderAgregationSpeed();
      const tail = `${GS}91ABCD${GS}3103000123`;

      await act(async () => {
        await scan({ dm: 'DM-ALIEN', tail });
      });
      expect(stateAggregation.addDMGroup).not.toHaveBeenCalled();

      state.modal_60_80 = true;
      stateAggregation.status_scan_dm = 60;
      await act(async () => {
        renderer.update(
          <AgregationSpeed
            setAgregationSpeed={jest.fn()}
            agrCode={AGR_CODE}
          />,
        );
      });

      const modal = renderer.root.findByType('Modal6080on');
      await act(async () => {
        await modal.props.ok();
      });

      expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
        {
          dm: 'DM-ALIEN',
          check: true,
          new: true,
          status: 60,
          weight: 123,
        },
        tail,
      );
    });
  });
});
