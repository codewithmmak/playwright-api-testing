/**
 * Response contract schemas (JSON Schema draft-07 subset), validated by
 * src/utils/schemaValidator.js. Each schema records in its description
 * how it was verified against the live Petstore instance and any spec
 * deviation it pins. See docs/adr/0003-schema-contracts-without-ajv.md.
 *
 * First TypeScript file in the Phase 3 migration (Phase 0 toolchain
 * spike): proves Playwright resolves mixed JS -> TS imports and JSON
 * module imports under CommonJS before the remaining layers convert.
 */
import petSchemaJson from './pet.schema.json';
import orderSchemaJson from './order.schema.json';
import userSchemaJson from './user.schema.json';
import apiResponseSchemaJson from './apiResponse.schema.json';
import inventorySchemaJson from './inventory.schema.json';

export const petSchema = petSchemaJson;
export const orderSchema = orderSchemaJson;
export const userSchema = userSchemaJson;
export const apiResponseSchema = apiResponseSchemaJson;
export const inventorySchema = inventorySchemaJson;
