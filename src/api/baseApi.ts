import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ApiKeyOption, ApiResult, AppConfig } from '../types';

/**
 * Base class for Service Objects (the API-testing equivalent of the
 * Page Object Model: endpoints and HTTP details live here, tests express
 * behaviour only). See docs/adr/0001-service-object-model.md.
 *
 * Every method returns a normalised ApiResult<T>: { status, ok, headers,
 * body }. Tests assert on that shape instead of Playwright response
 * internals. T is the caller's contract claim for the body; the JSON
 * Schema assertions in src/utils/assertions.ts are the runtime guard
 * behind it, which is why the single body cast lives here and nowhere
 * else in the Service Object layer.
 */

/** Playwright multipart file part: { name, mimeType, buffer }. */
export interface MultipartFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

export interface SendOptions {
  apiKey?: ApiKeyOption;
  data?: unknown;
  form?: Record<string, string | number | boolean>;
  multipart?: Record<string, string | number | boolean | MultipartFile>;
  params?: Record<string, string | number | boolean>;
}

type HttpMethod = 'get' | 'post' | 'put' | 'delete';

export class BaseApi {
  protected readonly request: APIRequestContext;
  protected readonly config: Readonly<AppConfig>;

  constructor(request: APIRequestContext, config: Readonly<AppConfig>) {
    this.request = request;
    this.config = config;
  }

  /**
   * Resolve the api_key header for a call.
   * - undefined (default): send the configured key if one is set
   * - 'none': send no api_key header (authorization-filter tests)
   * - any other string: send that value (e.g. an invalid key)
   * - 'required': send the configured key, fail clearly if it is missing
   */
  protected authHeaders(apiKeyOption: ApiKeyOption): Record<string, string> {
    if (apiKeyOption === 'none') {
      return {};
    }
    if (apiKeyOption === 'required') {
      if (!this.config.apiKey) {
        throw new Error(
          'PETSTORE_API_KEY is not set. Copy .env.example to .env ' +
            '(the public Petstore demo key is documented there) or export ' +
            'PETSTORE_API_KEY in your shell/CI secrets.'
        );
      }
      return { api_key: this.config.apiKey };
    }
    if (typeof apiKeyOption === 'string') {
      return { api_key: apiKeyOption };
    }
    return this.config.apiKey ? { api_key: this.config.apiKey } : {};
  }

  private async parseBody(response: APIResponse): Promise<unknown> {
    const text = await response.text();
    if (!text) {
      return null;
    }
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return text;
    }
  }

  protected async send<T>(
    method: HttpMethod,
    path: string,
    { apiKey, data, form, multipart, params }: SendOptions = {}
  ): Promise<ApiResult<T>> {
    const startedAt = Date.now();
    const response = await this.request.fetch(path, {
      method: method.toUpperCase(),
      headers: {
        Accept: 'application/json',
        ...this.authHeaders(apiKey),
      },
      data,
      form,
      multipart,
      params,
    });
    return {
      status: response.status(),
      ok: response.ok(),
      headers: response.headers(),
      // The one deliberate cast in this layer: T is the endpoint's
      // documented body contract, enforced at runtime by the schema
      // assertions, not by the compiler.
      body: (await this.parseBody(response)) as T,
      durationMs: Date.now() - startedAt,
    };
  }

  protected get<T>(path: string, options?: SendOptions): Promise<ApiResult<T>> {
    return this.send<T>('get', path, options);
  }

  protected post<T>(path: string, options?: SendOptions): Promise<ApiResult<T>> {
    return this.send<T>('post', path, options);
  }

  protected put<T>(path: string, options?: SendOptions): Promise<ApiResult<T>> {
    return this.send<T>('put', path, options);
  }

  protected delete<T>(path: string, options?: SendOptions): Promise<ApiResult<T>> {
    return this.send<T>('delete', path, options);
  }
}
