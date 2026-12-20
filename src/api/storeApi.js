'use strict';

const { BaseApi } = require('./baseApi');

/** Service Object for the Petstore `/store` endpoints. */
class StoreApi extends BaseApi {
  /** Inventory carries api_key security in the spec, so require the key. */
  getInventory({ apiKey = 'required' } = {}) {
    return this.get('store/inventory', { apiKey });
  }

  createOrder(order) {
    return this.post('store/order', { data: order });
  }

  getOrderById(orderId) {
    return this.get(`store/order/${orderId}`);
  }

  deleteOrder(orderId) {
    return this.delete(`store/order/${orderId}`);
  }
}

module.exports = { StoreApi };
