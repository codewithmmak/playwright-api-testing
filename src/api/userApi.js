'use strict';

const { BaseApi } = require('./baseApi');

/** Service Object for the Petstore `/user` endpoints. */
class UserApi extends BaseApi {
  createUser(user) {
    return this.post('user', { data: user });
  }

  getUserByUsername(username) {
    return this.get(`user/${encodeURIComponent(username)}`);
  }

  login(username, password) {
    return this.get('user/login', { params: { username, password } });
  }

  logout() {
    return this.get('user/logout');
  }

  deleteUser(username) {
    return this.delete(`user/${encodeURIComponent(username)}`);
  }
}

module.exports = { UserApi };
