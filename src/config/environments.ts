import type { EnvName, EnvironmentProfile } from '../types';

/**
 * Environment profiles.
 *
 * Swagger Petstore exposes a single public instance, so every profile
 * currently points at the same base URL. The profiles exist so the exact
 * same suite can target a real dev/qa/staging/prod deployment by changing
 * only configuration: set API_BASE_URL (or edit the profile URL) per
 * environment, never edit tests.
 *
 * Note: the suite creates and deletes data. Point the `prod` profile at a
 * production system only if that is explicitly intended and approved.
 */
export const environments = {
  dev: { baseUrl: 'https://petstore.swagger.io/v2' },
  qa: { baseUrl: 'https://petstore.swagger.io/v2' },
  staging: { baseUrl: 'https://petstore.swagger.io/v2' },
  prod: { baseUrl: 'https://petstore.swagger.io/v2' },
} as const satisfies Record<EnvName, EnvironmentProfile>;
