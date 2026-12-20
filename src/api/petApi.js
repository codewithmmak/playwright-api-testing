'use strict';

const { BaseApi } = require('./baseApi');

/** Service Object for the Petstore `/pet` endpoints. */
class PetApi extends BaseApi {
  createPet(pet) {
    return this.post('pet', { data: pet });
  }

  getPetById(petId, { apiKey } = {}) {
    return this.get(`pet/${petId}`, { apiKey });
  }

  updatePet(pet) {
    return this.put('pet', { data: pet });
  }

  updatePetWithForm(petId, { name, status }) {
    return this.post(`pet/${petId}`, { form: { name, status } });
  }

  findPetsByStatus(status) {
    return this.get('pet/findByStatus', { params: { status } });
  }

  /**
   * Delete a pet. Defaults to requiring the configured api_key, matching
   * the documented authorization filter. Pass { apiKey: 'none' } or an
   * invalid key value to exercise the filter's negative path.
   */
  deletePet(petId, { apiKey = 'required' } = {}) {
    return this.delete(`pet/${petId}`, { apiKey });
  }
}

module.exports = { PetApi };
