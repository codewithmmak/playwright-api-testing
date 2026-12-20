'use strict';

const { expect } = require('@playwright/test');

/**
 * Minimal JSON Schema (draft-07 subset) validator for response contract
 * assertions. No new dependency: the subset below covers every schema in
 * src/schemas/, and anything outside it throws instead of silently
 * passing, so a schema can never claim a check that does not run.
 * See docs/adr/0003-schema-contracts-without-ajv.md.
 *
 * Supported keywords: type (string/number/integer/boolean/object/array),
 * required, properties, additionalProperties (boolean or schema), items,
 * enum, pattern, minimum, minLength. Annotation keywords ($schema, title,
 * description) are ignored. Any other keyword is an error.
 */

const SUPPORTED = new Set([
  '$schema',
  'title',
  'description',
  'type',
  'required',
  'properties',
  'additionalProperties',
  'items',
  'enum',
  'pattern',
  'minimum',
  'minLength',
]);

function typeOf(value) {
  if (Array.isArray(value)) {
    return 'array';
  }
  if (value === null) {
    return 'null';
  }
  return typeof value;
}

function matchesType(type, value) {
  if (type === 'integer') {
    return typeof value === 'number' && Number.isInteger(value);
  }
  if (type === 'number') {
    return typeof value === 'number' && Number.isFinite(value);
  }
  return typeOf(value) === type;
}

/**
 * Validate `value` against `schema`.
 * Returns an array of human-readable error strings (empty when valid),
 * each prefixed with the JSON path of the offending value.
 */
function validateSchema(schema, value, path = '$') {
  for (const keyword of Object.keys(schema)) {
    if (!SUPPORTED.has(keyword)) {
      throw new Error(
        `Unsupported JSON Schema keyword "${keyword}" at ${path}. ` +
          'Extend src/utils/schemaValidator.js (with tests) or remove it from the schema.'
      );
    }
  }

  const errors = [];

  if (schema.enum && !schema.enum.includes(value)) {
    errors.push(
      `${path}: expected one of ${JSON.stringify(schema.enum)}, got ${JSON.stringify(value)}`
    );
  }

  if (schema.type && !matchesType(schema.type, value)) {
    errors.push(`${path}: expected type ${schema.type}, got ${typeOf(value)}`);
    return errors;
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${path}: expected length >= ${schema.minLength}, got ${value.length}`);
    }
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) {
      errors.push(`${path}: ${JSON.stringify(value)} does not match /${schema.pattern}/`);
    }
  }

  if (typeof value === 'number' && schema.minimum !== undefined && value < schema.minimum) {
    errors.push(`${path}: expected >= ${schema.minimum}, got ${value}`);
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((item, index) => {
      errors.push(...validateSchema(schema.items, item, `${path}[${index}]`));
    });
  }

  if (typeOf(value) === 'object') {
    const properties = schema.properties || {};
    for (const key of schema.required || []) {
      if (!(key in value)) {
        errors.push(`${path}: missing required property "${key}"`);
      }
    }
    for (const [key, propertyValue] of Object.entries(value)) {
      if (key in properties) {
        errors.push(...validateSchema(properties[key], propertyValue, `${path}.${key}`));
      } else if (schema.additionalProperties === false) {
        errors.push(`${path}: unexpected additional property "${key}"`);
      } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        errors.push(
          ...validateSchema(schema.additionalProperties, propertyValue, `${path}.${key}`)
        );
      }
    }
  }

  return errors;
}

/** Assert a response body satisfies its contract schema. */
function expectSchema(schema, value, label = schema.title || 'response') {
  const errors = validateSchema(schema, value);
  expect(errors, `${label} contract violations:\n${errors.join('\n')}`).toEqual([]);
}

module.exports = { validateSchema, expectSchema };
