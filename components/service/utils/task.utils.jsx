import state from '../state/state';
class taskUtils {
  productsFromTheTask = product => {
    try {
      const productID = state.supported_product_groups.find(
        p => p.name === product,
      );
      if (productID) {
        return productID.pg_data.burnout_days;
      }
    } catch (e) {
      console.error(e);
    }
  };
}

export default new taskUtils();
