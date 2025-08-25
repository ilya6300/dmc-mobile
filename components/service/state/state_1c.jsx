import {makeAutoObservable, toJS} from 'mobx';

class state1C {
  constructor() {
    makeAutoObservable(this);
  }

  documets_1c = [];

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };
}

export default new state1C();
