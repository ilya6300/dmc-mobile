import React from 'react';
import { Text } from 'react-native';
import TestRenderer, { act } from 'react-test-renderer';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));

jest.mock('../service/api/api.request', () => ({
  __esModule: true,
  default: {
    getAggregationID: jest.fn(),
  },
}));

jest.mock('../service/state/state', () => ({
  __esModule: true,
  default: {
    wDisplay: 360,
  },
}));

jest.mock('../service/state/async_state', () => ({
  __esModule: true,
  default: {
    black_theme: false,
    big_font_my_text: false,
  },
}));

jest.mock('../service/state/state_status', () => ({
  __esModule: true,
  default: {
    status_dm_info: [{ status: 30, info: 'Верифицирован' }],
  },
}));

jest.mock('./parentChainUtils', () => ({
  fetchParentChain: jest.fn(),
}));

import { AggrResultStructura } from './AggrResultStructura';
import { ParentAggregateChainTable } from './ParentAggregateChainTable';
import { fetchParentChain } from './parentChainUtils';
import apiRequest from '../service/api/api.request';
import state_status from '../service/state/state_status';

const collectText = node => {
  if (node == null || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(collectText).join('');
  }
  if (node.props?.children !== undefined) {
    return collectText(node.props.children);
  }
  return '';
};

const getRenderedText = renderer =>
  renderer.root
    .findAllByType(Text)
    .map(t => collectText(t.props.children))
    .join(' ');

describe('AggrResultStructura', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetchParentChain.mockResolvedValue([]);
  });

  it.each([null, undefined, '', 'Не в агрегате'])(
    'должен отображать блок «Не в агрегате» и не вызывать fetchParentChain при result.aggregate = %p',
    async aggregateValue => {
      const result = {
        code: '00460000000000000001',
        aggregate: aggregateValue,
        unit: 'шт',
      };
      let renderer;

      await act(async () => {
        renderer = TestRenderer.create(<AggrResultStructura result={result} />);
      });

      const renderedText = getRenderedText(renderer);
      expect(renderedText).toContain('Не в агрегате');
      expect(renderedText).toContain('00460000000000000001');
      expect(fetchParentChain).not.toHaveBeenCalled();

      act(() => {
        renderer.unmount();
      });
    },
  );

  it('должен скрывать блок «Не в агрегате», вызывать fetchParentChain и рендерить ParentAggregateChainTable с полученными строками при заданном result.aggregate', async () => {
    const parentRows = [
      {
        level: 1,
        code: '00460000000000000099',
        taskid: 100,
        number_in_task: 1,
        weight: 1500,
        status: 'Верифицирован',
        statusCode: 30,
      },
    ];
    fetchParentChain.mockResolvedValue(parentRows);
    const result = {
      code: '00460000000000000001',
      aggregate: '00460000000000000099',
      unit: 'г',
    };
    let renderer;

    await act(async () => {
      renderer = TestRenderer.create(<AggrResultStructura result={result} />);
      await Promise.resolve();
    });

    expect(fetchParentChain).toHaveBeenCalledTimes(1);
    expect(fetchParentChain).toHaveBeenCalledWith(
      '00460000000000000099',
      apiRequest.getAggregationID,
      expect.any(Set),
      state_status.status_dm_info,
    );

    const renderedText = getRenderedText(renderer);
    expect(renderedText).not.toContain('Не в агрегате');
    expect(renderedText).toContain('00460000000000000099');

    const table = renderer.root.findByType(ParentAggregateChainTable);
    expect(table.props.rows).toEqual(parentRows);
    expect(table.props.showWeight).toBe(true);

    act(() => {
      renderer.unmount();
    });
  });
});
