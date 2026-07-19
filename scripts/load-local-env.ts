import nextEnvironment from "@next/env";

const { loadEnvConfig } = nextEnvironment;

export function loadLocalEnvironment() {
  loadEnvConfig(process.cwd());
}
