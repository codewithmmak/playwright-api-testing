/**
 * Compile-time mirrors of the JSON Schema contracts in src/schemas/.
 *
 * The schemas remain the runtime contract (validated against live
 * responses by src/utils/schemaValidator.ts); these interfaces are the
 * compile-time mirror used by config, factories, and Service Objects
 * as the TypeScript migration proceeds. A schema change must update
 * the matching interface in the same PR, and vice versa — see
 * docs/TESTING_STANDARDS.md. Code generation was rejected: an extra
 * dependency and generation step to maintain ~80 lines of interfaces.
 *
 * Required vs optional fields follow each schema's `required` list,
 * which pins the verified live contract, not just the spec.
 */

// --- Environment / configuration -------------------------------------------

export type EnvName = 'dev' | 'qa' | 'staging' | 'prod';

export interface EnvironmentProfile {
  baseUrl: string;
}

/** Resolved runtime configuration returned by src/config loadConfig(). */
export interface AppConfig {
  testEnv: EnvName;
  /** Normalised to end with `/` so relative paths keep the /v2 prefix. */
  baseUrl: string;
  /** From PETSTORE_API_KEY; may be empty until an authorized call runs. */
  apiKey: string;
  isCi: boolean;
}

// --- Petstore resources (mirror src/schemas/*.schema.json) ------------------

export type PetStatus = 'available' | 'pending' | 'sold';

export interface Category {
  id?: number;
  name?: string;
}

export interface Tag {
  id?: number;
  name?: string;
}

export interface Pet {
  id: number;
  category?: Category;
  name: string;
  photoUrls: string[];
  tags?: Tag[];
  status?: PetStatus;
}

export type OrderStatus = 'placed' | 'approved' | 'delivered';

export interface Order {
  id: number;
  petId: number;
  quantity: number;
  /** Absent when not sent; normalised to +00:00 offset form when present. */
  shipDate?: string;
  status: OrderStatus;
  complete: boolean;
}

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  phone?: string;
  userStatus?: number;
}

/** Envelope returned by delete/error operations; only shape is contracted. */
export interface ApiResponse {
  code: number;
  type: string;
  message: string;
}

/** GET /store/inventory: status name to non-negative count. Keys arbitrary. */
export type Inventory = Record<string, number>;

// --- Service Object plumbing -------------------------------------------------

/**
 * Normalised result returned by every Service Object method. The body
 * type parameter is the caller's contract claim; the JSON Schema tests
 * are the runtime guard behind it.
 */
export interface ApiResult<T> {
  status: number;
  ok: boolean;
  headers: Record<string, string>;
  body: T;
  /** Wall-clock request duration in milliseconds, measured around fetch(). */
  durationMs: number;
}

/**
 * api_key header selection for a call:
 * - undefined (default): send the configured key if one is set
 * - 'none': send no api_key header (authorization-filter tests)
 * - 'required': send the configured key, fail clearly if it is missing
 * - any other string: send that value (e.g. an invalid key)
 *
 * The `(string & {})` member keeps literal autocomplete for
 * 'none'/'required' without forbidding arbitrary keys.
 */
export type ApiKeyOption = 'none' | 'required' | (string & {}) | undefined;

// --- JSON Schema subset -------------------------------------------------------

/**
 * The draft-07 subset src/utils/schemaValidator.ts supports. Unsupported
 * keywords throw at runtime instead of silently passing; this type
 * keeps schema files inside the supported subset at compile time.
 */
export interface JsonSchema {
  $schema?: string;
  title?: string;
  description?: string;
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array';
  required?: string[];
  properties?: Record<string, JsonSchema>;
  additionalProperties?: boolean | JsonSchema;
  items?: JsonSchema;
  enum?: unknown[];
  pattern?: string;
  minimum?: number;
  minLength?: number;
}
