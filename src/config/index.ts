import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { environments } from './environments';
import type { AppConfig, EnvName } from '../types';

export const SUPPORTED_ENVS = Object.keys(environments) as EnvName[];
const DEFAULT_ENV: EnvName = 'dev';

function isEnvName(value: string): value is EnvName {
  return (SUPPORTED_ENVS as string[]).includes(value);
}

function loadEnvFile(testEnv: EnvName): string | null {
  // Prefer an environment-specific file (.env.qa), fall back to .env.
  // Real environment variables (CI secrets, shell exports) always win
  // because dotenv does not overwrite variables that are already set.
  const candidates = [`.env.${testEnv}`, '.env'];
  for (const candidate of candidates) {
    const envPath = path.resolve(process.cwd(), candidate);
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
      return candidate;
    }
  }
  return null;
}

function withTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}

/**
 * Resolve and validate runtime configuration.
 *
 * - TEST_ENV: dev | qa | staging | prod (default: dev)
 * - API_BASE_URL: overrides the profile base URL
 * - PETSTORE_API_KEY: sent as the `api_key` header on authorized calls.
 *   For the public Petstore demo the documented value is `special-key`
 *   (see .env.example). It is read from the environment, never hard-coded
 *   in tests. It may be empty at config-load time so that tooling such as
 *   `playwright test --list` works without secrets; authorized calls fail
 *   with a clear error if it is missing when they run.
 *
 * Runtime validation is unchanged by the TypeScript conversion: types
 * narrow TEST_ENV at compile time, the guard below still rejects
 * unknown values from the actual environment.
 */
export function loadConfig(): Readonly<AppConfig> {
  const rawTestEnv = (process.env.TEST_ENV || DEFAULT_ENV).toLowerCase();
  if (!isEnvName(rawTestEnv)) {
    throw new Error(
      `Unknown TEST_ENV "${rawTestEnv}". Supported environments: ${SUPPORTED_ENVS.join(', ')}.`
    );
  }
  const testEnv: EnvName = rawTestEnv;

  loadEnvFile(testEnv);

  const baseUrl = process.env.API_BASE_URL || environments[testEnv].baseUrl;
  let parsed: URL;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error(`API base URL "${baseUrl}" is not a valid URL.`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`API base URL "${baseUrl}" must use http or https.`);
  }

  return Object.freeze({
    testEnv,
    // Trailing slash matters: Playwright resolves relative request paths
    // against baseURL, and "pet" against ".../v2/" keeps the /v2 prefix.
    baseUrl: withTrailingSlash(baseUrl),
    apiKey: process.env.PETSTORE_API_KEY || '',
    isCi: Boolean(process.env.CI),
  });
}
