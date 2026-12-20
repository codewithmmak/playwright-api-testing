/**
 * Response contract schemas (JSON Schema draft-07 subset), validated by
 * src/utils/schemaValidator.ts. Each schema records in its description
 * how it was verified against the live Petstore instance and any spec
 * deviation it pins. See docs/adr/0003-schema-contracts-without-ajv.md.
 *
 * Exports are asserted to the JsonSchema subset type: JSON module
 * imports widen literal fields such as `type: "object"` to string, so
 * direct annotation does not typecheck. The assertion is the one
 * deliberate cast in this layer; src/utils/schemaValidator.ts still
 * throws at runtime on any keyword outside the subset, and the
 * contract tests exercise every schema. The compile-time interface
 * mirrors live in src/types/; schema and interface change in the
 * same PR.
 */
import type { JsonSchema } from '../types';
import petSchemaJson from './pet.schema.json';
import orderSchemaJson from './order.schema.json';
import userSchemaJson from './user.schema.json';
import apiResponseSchemaJson from './apiResponse.schema.json';
import inventorySchemaJson from './inventory.schema.json';

export const petSchema = petSchemaJson as JsonSchema;
export const orderSchema = orderSchemaJson as JsonSchema;
export const userSchema = userSchemaJson as JsonSchema;
export const apiResponseSchema = apiResponseSchemaJson as JsonSchema;
export const inventorySchema = inventorySchemaJson as JsonSchema;
