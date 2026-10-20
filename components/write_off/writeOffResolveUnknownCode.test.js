import {
  buildWriteOffDmPostPayload,
  extractWriteOffGtin,
  MSG_POST_DM_FAILED,
  MSG_WRITE_OFF_NO_PRODUCT,
  MSG_WRITE_OFF_ONLY_PIECE,
  resolveUnknownWriteOffCode,
} from './writeOffResolveUnknownCode';

const scanCode = {
  dm: '0107665585002196215TEST',
  all_dm: '0107665585002196215TEST',
  tail: '\x1d93dGVz',
  fnc1: false,
};

const makeDeps = overrides => ({
  getGtin: jest.fn(),
  postDM: jest.fn(),
  checkDmCode: jest.fn(() => ({ gtin: '07665585002196', isDM: true })),
  identifyCode: jest.fn(() => ({
    parsed: { gtin: '07665585002196' },
  })),
  visibleMessageServer: jest.fn(),
  ...overrides,
});

describe('extractWriteOffGtin', () => {
  it('должен вернуть GTIN из identifyCode.parsed', () => {
    const identifyCode = jest.fn(() => ({
      parsed: { gtin: '07665585002196' },
    }));
    const checkDmCode = jest.fn(() => ({ gtin: 'other' }));

    expect(
      extractWriteOffGtin(scanCode, { identifyCode, checkDmCode }),
    ).toBe('07665585002196');
    expect(checkDmCode).not.toHaveBeenCalled();
  });

  it('должен использовать checkDmCode если parsed пуст', () => {
    const identifyCode = jest.fn(() => ({ parsed: null }));
    const checkDmCode = jest.fn(() => ({ gtin: '07665585002196' }));

    expect(
      extractWriteOffGtin(scanCode, { identifyCode, checkDmCode }),
    ).toBe('07665585002196');
  });
});

describe('buildWriteOffDmPostPayload', () => {
  it('должен собрать payload как в SetNew для списания без задания', () => {
    const payload = buildWriteOffDmPostPayload(scanCode, '07665585002196');

    expect(payload).toMatchObject({
      status: 80,
      gtin: '07665585002196',
      insert_by: 'tsd',
      crpt_state: 80,
      taskid: null,
      dm: scanCode.dm,
      aggregate: null,
      crpt_template_idx: 0,
    });
    expect(payload.dm_93).toBe('93dGVz');
  });

  it('передаёт integer grams и полный dm_tail без начального GS', () => {
    const weightedCode = {
      ...scanCode,
      all_dm: `${scanCode.dm}\x1d93dGVz\x1d3104001230\x1d91ABCD`,
      tail: '\x1d93dGVz\x1d3104001230\x1d91ABCD',
    };

    const payload = buildWriteOffDmPostPayload(
      weightedCode,
      '07665585002196',
    );

    expect(payload.weight).toBe(123);
    expect(payload.dm_tail).toBe('93dGVz\x1d3104001230\x1d91ABCD');
  });

  it('не создаёт payload для дробного веса', () => {
    const invalidCode = {
      ...scanCode,
      all_dm: `${scanCode.dm}\x1d3105000001`,
      tail: '\x1d3105000001',
    };

    expect(
      buildWriteOffDmPostPayload(invalidCode, '07665585002196'),
    ).toBeNull();
  });
});

describe('resolveUnknownWriteOffCode', () => {
  it('должен вызвать postDM и вернуть dm при найденной продукции', async () => {
    const deps = makeDeps({
      getGtin: jest.fn().mockResolvedValue({ name: 'Вода' }),
      postDM: jest.fn().mockResolvedValue({ dm: scanCode.dm }),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBe(scanCode.dm);
    expect(deps.getGtin).toHaveBeenCalledWith('07665585002196');
    expect(deps.postDM).toHaveBeenCalledWith(
      expect.objectContaining({
        gtin: '07665585002196',
        dm: scanCode.dm,
        taskid: null,
      }),
    );
    expect(deps.visibleMessageServer).not.toHaveBeenCalled();
  });

  it('должен сообщить об ошибке если postDM не вернул данные', async () => {
    const deps = makeDeps({
      getGtin: jest.fn().mockResolvedValue({ name: 'Вода' }),
      postDM: jest.fn().mockResolvedValue(undefined),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBeNull();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_POST_DM_FAILED,
    );
  });

  it('не должен вызывать postDM если продукция найдена но код не DataMatrix', async () => {
    const deps = makeDeps({
      getGtin: jest.fn().mockResolvedValue({ name: 'Вода' }),
      checkDmCode: jest.fn(() => ({ gtin: '07665585002196', isDM: false })),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBeNull();
    expect(deps.postDM).not.toHaveBeenCalled();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_WRITE_OFF_ONLY_PIECE,
    );
  });

  it('должен сообщить о заведении продукции если getGtin пуст и код DataMatrix', async () => {
    const deps = makeDeps({
      getGtin: jest.fn().mockResolvedValue(undefined),
      checkDmCode: jest.fn(() => ({ gtin: '07665585002196', isDM: true })),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBeNull();
    expect(deps.postDM).not.toHaveBeenCalled();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_WRITE_OFF_NO_PRODUCT('07665585002196'),
    );
  });

  it('должен сообщить о только штучных кодах если getGtin пуст и не DataMatrix', async () => {
    const deps = makeDeps({
      getGtin: jest.fn().mockResolvedValue(undefined),
      checkDmCode: jest.fn(() => ({ gtin: '07665585002196', isDM: false })),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBeNull();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_WRITE_OFF_ONLY_PIECE,
    );
  });

  it('должен сообщить о только штучных кодах если GTIN не извлечён', async () => {
    const deps = makeDeps({
      identifyCode: jest.fn(() => ({ parsed: null })),
      checkDmCode: jest.fn(() => ({ gtin: null, isDM: false })),
    });

    const result = await resolveUnknownWriteOffCode(scanCode, deps);

    expect(result).toBeNull();
    expect(deps.getGtin).not.toHaveBeenCalled();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_WRITE_OFF_ONLY_PIECE,
    );
  });

  it('не вызывает API для невалидного весового AI', async () => {
    const invalidCode = {
      ...scanCode,
      all_dm: `${scanCode.dm}\x1d3104001231`,
      tail: '\x1d3104001231',
    };
    const deps = makeDeps();

    const result = await resolveUnknownWriteOffCode(invalidCode, deps);

    expect(result).toBeNull();
    expect(deps.getGtin).not.toHaveBeenCalled();
    expect(deps.postDM).not.toHaveBeenCalled();
    expect(deps.visibleMessageServer).toHaveBeenCalledWith(
      false,
      MSG_WRITE_OFF_ONLY_PIECE,
    );
  });
});

