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

  moveToArchive = (code, message) => {
    const pendingGroup = this.groupList1C.find(g => g.name === 'pending');
    const archiveGroup = this.groupList1C.find(g => g.name === 'arhive');
    const pendingCodeID = pendingGroup.list.find(el => el.code === code);
    if (message) {
      pendingCodeID.message = message;
    }
    const index = pendingGroup.list.indexOf(pendingCodeID);
    if (index !== -1) {
      pendingGroup.list.splice(index, 1);
      archiveGroup.list.push(pendingCodeID);
    }
  };

  updateCountDocument1C = prod => {
    try {
      for (const product of prod.counters) {
        const productID = this.document_1c.doc_products.find(
          p => p.product_uid === product.product_uid,
        );
        if (productID) {
          // Флаг сортировки
          const sortFlag =
            productID.product_scan_count !== product.product_scan_count;
          // меняем счётчик
          productID.product_scan_count = product.product_scan_count;
          // применяем сортировку
          if (sortFlag) {
            this.document_1c.doc_products.sort((a, b) => {
              if (a?.product_uid === product?.product_uid) return -1; // a идет перед b
              if (b?.product_uid === product?.product_uid) return 1; // b идет перед a
              return 0; // остальные остаются на местах
            });
          }
        } else {
          this.document_1c.doc_products = [
            ...this.document_1c.doc_products,
            {
              product_uid: prod.mark_info.product_uid,
              product_name: prod.mark_info.product_name,
              product_count: prod.mark_info.count,
              product_scan_count: prod.mark_info.count,
              product_package: prod.mark_info.pack,
            },
          ];
        }
      }
      // const counterID = prod.counters.find(
      //   c => c.product_uid === prod.mark_info.product_uid,
      // );
    } catch (e) {
      console.error('updateCountDocument1C error', e);
    }
  };

  createStructureListDoc1C = async _data => {
    const data = _data;
    for (const item of data) {
      const tsdID = item.tsd.find(tsd => tsd.id === state.device_id);
      if (tsdID) {
        item.tsd_status_client = tsdID.status;
      } else {
        item.tsd_status_client = 'none';
      }
    }
    this.setParameters('documents_1c', data);
  };

  transformDate = date => {
    const d = date.toLocaleDateString().split('.');
    return `${d[2]}-${d[1]}-${d[0]}`;
  };
}

export default new state1C();
