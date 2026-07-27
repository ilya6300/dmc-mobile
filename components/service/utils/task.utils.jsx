import state from '../state/state';
class taskUtils {
  productsFromTheTask = product => {
    const productID = state.supported_product_groups.find(
      p => p.name === product,
    );
    if (productID) {
      return productID.pg_data.burnout_days;
    }
  };
}

export default new taskUtils();
