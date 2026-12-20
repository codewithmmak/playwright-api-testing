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

  /**
   * Upload a pet image (multipart/form-data). `file` is a Playwright
   * multipart file part: { name, mimeType, buffer } — see
   * makePetImage() in the data layer; no binary fixture is committed.
   * Verified live 2026-12-20: returns the ApiResponse envelope whose
   * message echoes the metadata, file name, and byte count. The public
   * demo does not validate that the pet exists or that a file was sent
   * (both return 200); only a non-integer pet ID is rejected (404).
   */
  uploadPetImage(petId, { additionalMetadata, file }) {
    return this.post(`pet/${petId}/uploadImage`, {
      multipart: { additionalMetadata, file },
    });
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
