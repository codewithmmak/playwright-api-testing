'use strict';

/**
 * Response contract schemas (JSON Schema draft-07 subset), validated by
 * src/utils/schemaValidator.js. Each schema records in its description
 * how it was verified against the live Petstore instance and any spec
 * deviation it pins. See docs/adr/0003-schema-contracts-without-ajv.md.
 */
module.exports = {
  petSchema: require('./pet.schema.json'),
  orderSchema: require('./order.schema.json'),
  userSchema: require('./user.schema.json'),
  apiResponseSchema: require('./apiResponse.schema.json'),
  inventorySchema: require('./inventory.schema.json'),
};
