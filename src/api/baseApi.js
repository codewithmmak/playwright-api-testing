'use strict';

/**
 * Base class for Service Objects (the API-testing equivalent of the
 * Page Object Model: endpoints and HTTP details live here, tests express
 * behaviour only). See docs/adr/0001-service-object-model.md.
 *
 * Every method returns a normalised result: { status, ok, headers, body }.
 * Tests assert on that shape instead of Playwright response internals.
 */
class BaseApi {
  constructor(request, config) {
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
  authHeaders(apiKeyOption) {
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

  async parseBody(response) {
    const text = await response.text();
    if (!text) {
      return null;
    }
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  async send(method, path, { apiKey, data, form, multipart, params } = {}) {
    const response = await this.request[method](path, {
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
      body: await this.parseBody(response),
    };
  }

  get(path, options) {
    return this.send('get', path, options);
  }

  post(path, options) {
    return this.send('post', path, options);
  }

  put(path, options) {
    return this.send('put', path, options);
  }

  delete(path, options) {
    return this.send('delete', path, options);
  }
}

module.exports = { BaseApi };
