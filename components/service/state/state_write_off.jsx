import { makeAutoObservable } from 'mobx';

class stateWriteOff {
  constructor() {
    makeAutoObservable(this);
  }

  list_action = null; // Все типы списания
  list_documents_all = null; // Все причины списания
  list_documents = null; // Список списаний у выбраного типа
  write_off_menu_visible = false; // Видимость пункта «Списание» в меню (интеграция UT)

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

  setParameters = (name, value) => {
    this[name] = value;
  };

  resetDataWriteOff = () => {
    this.write_off = {
      operationBody: {
        docNumber: '',
        documentInfo: {
          action: '',
          documentType: '',
        },
        products: [],
      },
    };
    this.list_documents = null;
  };

  updateWriteOff = (name, value) => {
    this.write_off.operationBody[name] = value;
  };

  updateWriteOffDocumentInfo = (name, value) => {
    this.write_off.operationBody.documentInfo[name] = value;
    if (name === 'action' && value === 'OTHER') {
      this.write_off.operationBody.documentInfo.withdrawalTypeOther = '';
    }
    if (name === 'documentType' && value === 'OTHER') {
      this.write_off.operationBody.documentInfo.primaryDocumentCustomName = '';
    }

    if (this.write_off.operationBody.documentInfo.action !== 'OTHER') {
      delete this.write_off.operationBody.documentInfo.withdrawalTypeOther;
    }

    if (this.write_off.operationBody.documentInfo.documentType !== 'OTHER') {
      delete this.write_off.operationBody.documentInfo
        .primaryDocumentCustomName;
    }
  };

  addGroupWriteOff = code => {
    this.write_off.operationBody.products = [
      ...this.write_off.operationBody.products,
      code,
    ];
  };
}
export default new stateWriteOff();
