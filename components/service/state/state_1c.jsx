import { makeAutoObservable, toJS } from 'mobx';
import state_assets from './state_assets';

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
    },
    {
      name: 'pending',
      list: [],
      icon: state_assets.iconPendingYellow,
    },
    {
      name: 'confirm',
      list: [],
      icon: state_assets.iconDatamatrixYellow,
    },
    {
      name: 'arhive',
      list: [],
      icon: state_assets.iconArhive,
    },
  ]; //secuccesse, pending, confirm

  updateGroupList1C = obj => {
    const nameID = this.groupList1C.find(g => g.name === obj.name);
    if (nameID) {
      nameID.list = [...nameID.list, obj.code];
    }
    // this.groupList1C = [...this.groupList1C, obj];
    console.log('!groupList1C', this.groupList1C);
  };

  resetGroupList1C = () => {
    this.groupList1C = [
      {
        name: 'secuccesse',
        list: [],
        icon: state_assets.iconSecuccesse,
      },
      {
        name: 'pending',
        list: [],
        icon: state_assets.iconPendingYellow,
      },
      {
        name: 'confirm',
        list: [],
        icon: state_assets.iconDatamatrixYellow,
      },
      {
        name: 'arhive',
        list: [],
        icon: state_assets.iconArhive,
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
