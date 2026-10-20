import { parseGs1Weight } from '../service/utils/gs1Weight';

export const MSG_WRITE_OFF_NO_PRODUCT = gtin =>
  `Продукция с GTIN ${gtin} не найдена. Чтобы списать код, заведите продукцию на сервере`;

export const MSG_WRITE_OFF_ONLY_PIECE =
  'Для кодов, отсутствующих в базе данных, разрешено списывать только штучные коды маркировки';

export const MSG_POST_DM_FAILED =
  'Не удалось добавить код маркировки в базу данных. Повторите сканирование или обратитесь к администратору';

export const extractWriteOffGtin = (_code, { identifyCode, checkDmCode }) => {
  const scanDm = _code.all_dm || _code.dm;
  const identifyResult = identifyCode(scanDm, {
    dbKind: 'missing',
    task: null,
    fnc1: _code.fnc1,
  });
  const parsedGtin = identifyResult?.parsed?.gtin;
  if (parsedGtin) {
    return parsedGtin;
  }
  return checkDmCode(_code)?.gtin || null;
};

/** @see SetNew.jsx — типографский postDM */
export const buildWriteOffDmPostPayload = (_code, gtin) => {
  const tail = _code.tail ?? '';
  const parsedWeight = parseGs1Weight(
    _code.all_dm ?? `${_code.dm}${tail}`,
  );
  if (parsedWeight.found && !parsedWeight.valid) {
    return null;
  }
  const numberTail91 = String(tail.match(/\x1d91.*/));
  const numberTail92 = String(tail.match(/\x1d92.*/));
  const numberTail93 = String(tail.match(/\x1d93.*/)).replace(/\x1d310.*/, '');

  return {
    status: 80,
    gtin,
    insert_by: 'tsd',
    crpt_state: 80,
    dm_tail: tail && tail !== 'null' ? tail.replace(/^\x1d/, '') : '',
    taskid: null,
    verification_device: 'T',
    volume: 0,
    weight: parsedWeight.found ? parsedWeight.grams : 0,
    dm_91:
      numberTail91 && numberTail91 !== 'null'
        ? `${numberTail91.replace(/^\x1d/, '').replace(/\x1d92.*/, '')}`
        : null,
    dm_92:
      numberTail92 && numberTail92 !== 'null'
        ? `${numberTail92.replace(/^\x1d/, '').replace(/\x1d93.*/, '')}`
        : null,
    dm_93:
      numberTail93 && numberTail93 !== 'null'
        ? `${numberTail93.replace(/^\x1d/, '').replace(/\x1d$/gm, '')}`
        : null,
    crpt_template_idx: 0,
    dm: _code.dm,
    aggregate: null,
  };
};

/**
 * Код не найден ни как штучный КМ, ни как агрегат в БД.
 * @returns {Promise<string|null>} dm для списка списания или null
 */
export const resolveUnknownWriteOffCode = async (
  _code,
  { getGtin, postDM, checkDmCode, identifyCode, visibleMessageServer },
) => {
  const parsedWeight = parseGs1Weight(
    _code.all_dm ?? `${_code.dm}${_code.tail ?? ''}`,
  );
  if (parsedWeight.found && !parsedWeight.valid) {
    visibleMessageServer(false, MSG_WRITE_OFF_ONLY_PIECE);
    return null;
  }

  const gtin = extractWriteOffGtin(_code, { identifyCode, checkDmCode });
  const isDM = checkDmCode(_code)?.isDM === true;

  if (!gtin) {
    visibleMessageServer(false, MSG_WRITE_OFF_ONLY_PIECE);
    return null;
  }

  const production = await getGtin(gtin);
  if (production) {
    if (!isDM) {
      visibleMessageServer(false, MSG_WRITE_OFF_ONLY_PIECE);
      return null;
    }
    const payload = buildWriteOffDmPostPayload(_code, gtin);
    const created = await postDM(payload);
    if (created) {
      return _code.dm;
    }
    visibleMessageServer(false, MSG_POST_DM_FAILED);
    return null;
  }

  if (isDM) {
    visibleMessageServer(false, MSG_WRITE_OFF_NO_PRODUCT(gtin));
    return null;
  }

  visibleMessageServer(false, MSG_WRITE_OFF_ONLY_PIECE);
  return null;
};
