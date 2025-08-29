import state from './state';

class stateScanCode {
  checkSSCC = value => {
    if (/^\d{18}$/.test(value)) {
      return `00${value}`;
    } else {
      return value;
    }
  };

  scaningCode = value => {
    let dm_id;
    let dm_id_fnc1;
    const tail = String(value.match(/.*/));
    state.setParameters('dm', value);
    const fnc1 = String(value).match(/^./);
    if (
      String(fnc1).charCodeAt(0) === 29 ||
      String(fnc1).charCodeAt(0) === 232
    ) {
      dm_id_fnc1 = String(value).replace(/^./, '');
    } else {
      dm_id_fnc1 = String(value);
    }
    // if (!props.aggregat_check_print) {
    dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
    // } else {
    //   dm_id = dm_id_fnc1;
    // }
    // const liderZeros = String(dm_id.match(/^00/));
    // if (dm_id.length === 20 && liderZeros !== null) {
    //   dm_id = dm_id.replace(/^00/, '');
    // }
    return {dm: this.checkSSCC(dm_id), tail: tail, all_dm: value};
  };
}
export default new stateScanCode();
