import { BaseApi } from './baseApi';
import type { ApiResponse, ApiResult, User } from '../types';

/** Service Object for the Petstore `/user` endpoints. */
export class UserApi extends BaseApi {
  /** Returns the ApiResponse envelope, not the created user. */
  createUser(user: User): Promise<ApiResult<ApiResponse>> {
    return this.post<ApiResponse>('user', { data: user });
  }

  getUserByUsername(username: string): Promise<ApiResult<User>> {
    return this.get<User>(`user/${encodeURIComponent(username)}`);
  }

  login(username: string, password: string): Promise<ApiResult<ApiResponse>> {
    return this.get<ApiResponse>('user/login', { params: { username, password } });
  }

  logout(): Promise<ApiResult<ApiResponse>> {
    return this.get<ApiResponse>('user/logout');
  }

  deleteUser(username: string): Promise<ApiResult<ApiResponse>> {
    return this.delete<ApiResponse>(`user/${encodeURIComponent(username)}`);
  }
}
