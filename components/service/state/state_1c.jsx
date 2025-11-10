import { makeAutoObservable, toJS } from 'mobx';

class state1C {
  constructor() {
    makeAutoObservable(this);
  }

  dateStart = null;
  dateEnd = null;
  documents_1c = [];
  document_1c = null;
  scan_product = null;

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  updateCountDocument1C = prod => {
    console.log('updateCountDocument1C', this.document_1c.doc_products, prod);
    const productID = this.document_1c.doc_products.find(
      p => p.product_uid === prod.product_uid,
    );
    if (productID) {
      productID.product_scan_count = productID.product_scan_count + prod.count;
    }
  };

  addProductToList = _product => {
    const product = _product;
    product.product_scan_count = _product.count;
    this.document_1c.doc_products = [...this.document_1c.doc_products, product];
  };

  addDMtoListDoc = dm => {
    this.document_1c.listDM = [...this.document_1c.listDM, dm];
  };

  transformDate = date => {
    const d = date.toLocaleDateString().split('.');
    return `${d[2]}-${d[1]}-${d[0]}`;
  };
}

export default new state1C();
