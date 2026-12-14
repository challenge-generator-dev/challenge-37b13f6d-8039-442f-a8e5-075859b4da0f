#!/usr/bin/env node

import { runCli } from './server';

export { runCli };
export { createApp, buildApp, createApplication } from './app';
export {
  buildApplication,
  createApplicationContext,
  createServer,
  startServer,
} from './server';
export type { AppDependencies, CreateAppOptions } from './app';
export type {
  OrdersApplicationContext,
  RunningOrdersServer,
} from './server';

function reportFatalError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[orders-api] Fallo el arranque: ${message}`);
  process.exitCode = 1;
}

if (require.main === module) {
  void runCli().catch(reportFatalError);
}