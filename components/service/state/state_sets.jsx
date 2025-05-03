import {makeAutoObservable} from 'mobx';

class stateSets {
  constructor() {
    makeAutoObservable(this);
  }

  type_sets = '';

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };
}
export default new stateSets();
