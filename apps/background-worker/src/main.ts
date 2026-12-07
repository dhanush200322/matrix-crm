import 'dotenv/config';
import { env } from './config/env';
import { logger } from './lib/logger';
import { startBackgroundWorkers } from './workers/background-worker';

async function bootstrap(): Promise<void> {
  const runtime = await startBackgroundWorkers(env.REDIS_URL);

  let shuttingDown = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    logger.info({ event: 'worker.shutdown', signal });
    await runtime.close();
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

void bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Fatal startup error';
  logger.error({ event: 'worker.fatal', message });
  process.exit(1);
});
