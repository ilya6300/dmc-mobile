import state from '../state/state';
class taskUtils {
  productsFromTheTask = product => {
    console.log(
      '!productsFromTheTask',
      product,
      state.supported_product_groups,
    );
    if (!product || !Array.isArray(state.supported_product_groups)) {
      console.warn(
        'productsFromTheTask: supported_product_groups не загружен или не указан продукт',
        product,
      );
      return null;
    }
    const productID = state.supported_product_groups.find(
      p => p.name === product,
    );
    if (productID?.pg_data?.burnout_days != null) {
      return productID.pg_data.burnout_days;
    }
    console.warn(
      'productsFromTheTask: burnout_days не найден для продукта',
      product,
    );
    return null;
  };
}

export default new taskUtils();
