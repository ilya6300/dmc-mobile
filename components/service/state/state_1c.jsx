import {makeAutoObservable, toJS} from 'mobx';

class state1C {
  constructor() {
    makeAutoObservable(this);
  }

  dateStart = null;
  dateEnd = null;
  documets_1c = [];
  document_1c = null;

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };
}

export default new state1C();
