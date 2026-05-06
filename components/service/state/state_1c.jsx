import { makeAutoObservable, toJS } from 'mobx';
import state_assets from './state_assets';
import state from './state';

class state1C {
  constructor() {
    makeAutoObservable(this);
  }

  dateStart = null;
  dateEnd = null;
  documents_1c = [];
  document_1c = null;
  document_1c_comment = '';

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  groupList1C = [
    {
      name: 'secuccesse',
      list: [],
      icon: state_assets.iconSecuccesse,
      active: false,
      enabled: true,
    },
    {
      name: 'confirm',
      list: [],
      icon: state_assets.iconDatamatrixYellow,
      active: false,
      enabled: true,
    },
    {
      name: 'pending',
      list: [],
      icon: state_assets.iconPendingYellow,
      active: false,
      enabled: true,
    },
    {
      name: 'arhive',
      list: [],
      icon: state_assets.iconArhive,
      active: false,
      enabled: false,
    },
  ]; //secuccesse, pending, confirm

  updateGroupList1C = obj => {
    const nameID = this.groupList1C.find(g => g.name === obj.name);
    if (nameID) {
      nameID.list = [...nameID.list, { code: obj.code, message: obj.message }];
    }
  };

  resetActiveFlag = () => {
    for (const group of this.groupList1C) {
      group.active = false;
    }
  };

  updateActiveGroupList1C = name => {
    this.groupList1C.map(g => {
      g.active = g.name === name;
      return g;
    });
  };

  writeMsgCodeInList = code => {
    const groupID = this.groupList1C.find(g => g.active);
    if (groupID) {
      const codeID = groupID.list.find(c => c.code === code.code);
      if (codeID) {
        state.visibleMessageServer(false, codeID.message);
      }
    }
  };

  resetGroupList1C = () => {
    this.groupList1C = [
      {
        name: 'secuccesse',
        list: [],
        icon: state_assets.iconSecuccesse,
        active: false,
        enabled: true,
      },
      {
        name: 'confirm',
        list: [],
        icon: state_assets.iconDatamatrixYellow,
        active: false,
        enabled: true,
      },
      {
        name: 'pending',
        list: [],
        icon: state_assets.iconPendingYellow,
        active: false,
        enabled: true,
      },
      {
        name: 'arhive',
        list: [],
        icon: state_assets.iconArhive,
        active: false,
        enabled: false,
      },
    ];
  };

  updateCountDocument1C = prod => {
    const productID = this.document_1c.doc_products.find(
      p => p.product_uid === prod.product_uid,
    );
    if (productID) {
      productID.product_scan_count = productID.product_scan_count + prod.count;
    }
  };

  transformDate = date => {
    const d = date.toLocaleDateString().split('.');
    return `${d[2]}-${d[1]}-${d[0]}`;
  };
}

export default new state1C();
