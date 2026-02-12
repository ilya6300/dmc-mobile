import { makeAutoObservable } from 'mobx';

class stateWriteOff {
  constructor() {
    makeAutoObservable(this);
  }

  list_action = null;
  list_documents = null;

  write_off = {
    operationBody: {
      docNumber: '',
      documentInfo: {
        action: '',
        documentType: '',
      },
      products: [],
    },
  };

  updateWriteOff = (name, value) => {
    this.write_off.operationBody[name] = value;
  };

  updateWriteOffDocumentInfo = (name, value) => {
    delete this.write_off.operationBody.documentInfo.primaryDocumetCustomName;
    delete this.write_off.operationBody.documentInfo.withdrawalTypeOther;
    this.write_off.operationBody.documentInfo[name] = value;
    if (name === 'action' && value === 'OTHER') {
      this.write_off.operationBody.documentInfo.withdrawalTypeOther = '';
    }
    if (name === 'documentType' && value === 'OTHER') {
      this.write_off.operationBody.documentInfo.primaryDocumetCustomName = '';
    }
  };

  addGroupWriteOff = code => {
    this.write_off.operationBody.products = [
      ...this.write_off.operationBody.products,
      code,
    ];
  };

  setParameters = (name, value) => {
    this[name] = value;
  };
}
export default new stateWriteOff();
