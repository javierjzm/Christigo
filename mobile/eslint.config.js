const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expo,
  { ignores: ["dist/*", "src/data/*", ".expo/*"] },
  // Esquema de zod y tipo con el mismo nombre: es a propósito.
  { files: ["**/*.ts"], rules: { "@typescript-eslint/no-redeclare": "off" } },
]);
