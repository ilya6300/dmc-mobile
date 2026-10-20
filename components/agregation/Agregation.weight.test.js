const GS = '\x1D';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  StyleSheet: {
    create: styles => styles,
  },
}));
jest.mock('../service/state/state_aggregation', () => ({
  aggregation_counter: 0,
  weight: 0,
  save_ignor_tasks: false,
  ignor_tasks: false,
  modal_printer_flag: false,
  aggregationCollection: {
    aggr_gtin: 'PARENT',
    size: 10,
    group: [],
    groupParent: [],
    level: 0,
    task: 14,
    inWork: true,
    amount: 10,
    pack_name: 'pack',
    type_product: 'UNIT',
  },
  structure_list_aggregation: [{ size: 10, verified: 0 }],
  isParallelBuildActive: jest.fn(() => false),
  addDMGroup: jest.fn(),
  printCodeAggregation: jest.fn(),
  setParameters: jest.fn(),
  setModalPrinterFlag: jest.fn(),
  resetCountAggr: jest.fn(),
  setAggregationBuildActiveLvl: jest.fn(),
}));
jest.mock('../service/state/async_state', () => ({
  aggr_tipografiya: false,
  scan_camera: false,
  package_weight_controll: false,
  control_print_aggregation: false,
}));
jest.mock('../service/api/api.request', () => ({
  updateTask: jest.fn(),
}));
jest.mock('../service/state/audio_state', () => ({
  soundSeccess: jest.fn(),
  soundError: jest.fn(),
}));
jest.mock('../service/state/state', () => ({
  scan_allowed: true,
  modal_60_80: false,
  loadingPage: true,
  visibleSetting: false,
  hDisplay: 800,
  wDisplay: 400,
  setStatusBar: jest.fn(),
  setScanAllowed: jest.fn(),
  setParameters: jest.fn(),
  setParamrtersRetry: jest.fn(),
  visibleMessageServer: jest.fn(),
}));
jest.mock('../service/state/state_scan_code', () => ({
  type_tipografiya: {},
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
jest.mock('../UI/GrayInfo', () => ({
  GrayInfo: () => null,
}));
jest.mock('./ListChecAgrDm', () => ({
  ListChecAgrDm: () => null,
}));
jest.mock('./ModeAggregatePrinter', () => ({
  ModeAggregatePrinter: () => null,
}));
jest.mock('./ModalPrinting', () => ({
  ModalPrinting: () => null,
}));
jest.mock('./InputBruttoPackage', () => ({
  InputBruttoPackage: () => null,
}));
jest.mock('./TipografiyaAggrInfo', () => ({
  TipografiyaAggrInfo: () => null,
}));
jest.mock('./ParallelBuildParentPanel', () => ({
  ParallelBuildParentPanel: () => null,
}));
jest.mock('./parallelBuildAfterUnit', () => ({
  runParallelBuildAfterUnit: jest.fn(),
}));
jest.mock('./aggregationBuild.utils', () => ({
  formatDiscrepancyFinishModalText: value => value,
  formatIncompleteParentAggregateModalText: value => value,
  getStructureByLevel: jest.fn(() => ({ size: 10, verified: 0 })),
}));
jest.mock('../UI/Modal6080on', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../UI/modal/ModalUI_noAbs_v1', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../UI/buttons/BtnStyle', () => ({
  BtnStyle: () => null,
}));
jest.mock('../UI/buttons/BtnTimer', () => ({
  BtnTimer: () => null,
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
  tasksGreen: 'green',
  my_lite_grey: 'grey',
}));

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import checkDm from './check.dm';
import audioState from '../service/state/audio_state';
import stateAggregation from '../service/state/state_aggregation';
import stateStatus from '../service/state/state_status';
import { Agregation } from './Agregation';

const renderAgregation = async () => {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <Agregation setAgregationNew={jest.fn()} />,
    );
  });
  return renderer.root.findByType('BroadcastReceiverScaner').props.scanFunc;
};

const runScan = async (scan, payload) => {
  await act(async () => {
    await scan(payload);
    await new Promise(resolve => setImmediate(resolve));
  });
};

describe('Agregation addOk: tail и backend weight', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    stateAggregation.aggregationCollection.group = [];
    stateAggregation.aggregation_counter = 0;
    stateAggregation.aggregationCollection.size = 10;
    stateAggregation.isParallelBuildActive.mockReturnValue(false);
    stateAggregation.addDMGroup.mockResolvedValue(true);
    stateAggregation.printCodeAggregation.mockResolvedValue(true);
    stateStatus.status_dm.error = false;
    stateStatus.status_dm.message = '';
  });

  it('передаёт tail и валидный backend weight в addDMGroup', async () => {
    checkDm.checkResultCodeAggregate.mockResolvedValue({
      _dm: {
        dm: 'DM-1',
        status: 60,
        weight: 640,
      },
    });
    const scan = await renderAgregation();
    const tail = `${GS}17271231${GS}3103000640`;

    await runScan(scan, { dm: 'DM-1', tail });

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
    const scan = await renderAgregation();
    const tail = `${GS}17271231${GS}93ABCD`;

    await runScan(scan, { dm: 'DM-2', tail });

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
    'addDMGroup false для invalid tail %s: scan-error без success и complete',
    async tail => {
      checkDm.checkResultCodeAggregate.mockResolvedValue({
        _dm: {
          dm: 'DM-INVALID',
          status: 60,
          weight: null,
        },
      });
      stateAggregation.addDMGroup.mockImplementation(async () => {
        stateAggregation.aggregation_counter =
          stateAggregation.aggregationCollection.size;
        return false;
      });
      const scan = await renderAgregation();

      await runScan(scan, { dm: 'DM-INVALID', tail });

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
      expect(stateAggregation.printCodeAggregation).not.toHaveBeenCalled();
    },
  );
});
