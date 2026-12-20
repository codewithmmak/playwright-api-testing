import { BaseApi } from './baseApi';
import type { MultipartFile } from './baseApi';
import type { ApiKeyOption, ApiResponse, ApiResult, Pet, PetStatus } from '../types';

export interface PetImageUpload {
  additionalMetadata: string;
  file: MultipartFile;
}

/** Service Object for the Petstore `/pet` endpoints. */
export class PetApi extends BaseApi {
  createPet(pet: Pet): Promise<ApiResult<Pet>> {
    return this.post<Pet>('pet', { data: pet });
  }

  getPetById(
    petId: number | string,
    { apiKey }: { apiKey?: ApiKeyOption } = {}
  ): Promise<ApiResult<Pet>> {
    return this.get<Pet>(`pet/${petId}`, { apiKey });
  }

  updatePet(pet: Pet): Promise<ApiResult<Pet>> {
    return this.put<Pet>('pet', { data: pet });
  }

  updatePetWithForm(
    petId: number,
    { name, status }: { name: string; status: PetStatus }
  ): Promise<ApiResult<ApiResponse>> {
    return this.post<ApiResponse>(`pet/${petId}`, { form: { name, status } });
  }

  /**
   * Upload a pet image (multipart/form-data). `file` is a Playwright
   * multipart file part: { name, mimeType, buffer } — see
   * makePetImage() in the data layer; no binary fixture is committed.
   * Verified live 2026-12-20: returns the ApiResponse envelope whose
   * message echoes the metadata, file name, and byte count. The public
   * demo does not validate that the pet exists or that a file was sent
   * (both return 200); only a non-integer pet ID is rejected (404),
   * which is why petId also accepts string for the negative case.
   */
  uploadPetImage(
    petId: number | string,
    { additionalMetadata, file }: PetImageUpload
  ): Promise<ApiResult<ApiResponse>> {
    return this.post<ApiResponse>(`pet/${petId}/uploadImage`, {
      multipart: { additionalMetadata, file },
    });
  }

  findPetsByStatus(status: PetStatus | string): Promise<ApiResult<Pet[]>> {
    return this.get<Pet[]>('pet/findByStatus', { params: { status } });
  }

  /**
   * Delete a pet. Defaults to requiring the configured api_key, matching
   * the documented authorization filter. Pass { apiKey: 'none' } or an
   * invalid key value to exercise the filter's negative path.
   */
  deletePet(
    petId: number,
    { apiKey = 'required' }: { apiKey?: ApiKeyOption } = {}
  ): Promise<ApiResult<ApiResponse>> {
    return this.delete<ApiResponse>(`pet/${petId}`, { apiKey });
  }
}
