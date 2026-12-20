import { BaseApi } from './baseApi';
import type { ApiKeyOption, ApiResponse, ApiResult, Inventory, Order } from '../types';

/** Service Object for the Petstore `/store` endpoints. */
export class StoreApi extends BaseApi {
  /** Inventory carries api_key security in the spec, so require the key. */
  getInventory({ apiKey = 'required' }: { apiKey?: ApiKeyOption } = {}): Promise<
    ApiResult<Inventory>
  > {
    return this.get<Inventory>('store/inventory', { apiKey });
  }

  /**
   * Create an order. The payload type is the documented contract;
   * negative tests pass deliberately malformed payloads from JS specs
   * (still unchecked until Phase 3) to pin the live rejection behaviour.
   */
  createOrder(order: Order): Promise<ApiResult<Order>> {
    return this.post<Order>('store/order', { data: order });
  }

  getOrderById(orderId: number): Promise<ApiResult<Order>> {
    return this.get<Order>(`store/order/${orderId}`);
  }

  deleteOrder(orderId: number): Promise<ApiResult<ApiResponse>> {
    return this.delete<ApiResponse>(`store/order/${orderId}`);
  }
}
