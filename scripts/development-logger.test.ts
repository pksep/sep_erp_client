import { describe, expect, it, mock } from 'bun:test';
import { createLogger } from 'vite';
import { createDevelopmentLogger } from './development-logger';

describe('development proxy logging', () => {
  it.each([
    'http proxy error: /api/activity/task-feed/counts',
    'http proxy error: /api/socket.io/?EIO=4&transport=polling',
    'ws proxy error:',
    'ws proxy socket error:',
    '\u001b[31mws proxy error:\u001b[39m'
  ])('silences refused connections for %s', (message): void => {
    const error = mock();
    const logger = createDevelopmentLogger('development', {
      ...createLogger(),
      error
    });

    logger.error(`${message}\nAggregateError [ECONNREFUSED]: stack`);
    expect(error).not.toHaveBeenCalled();
  });

  it.each([
    'http proxy error: /api/test\nError: ECONNRESET',
    'ws proxy error:\nError: ETIMEDOUT',
    'Build failed: ECONNREFUSED',
    'Internal server error: syntax error'
  ])('preserves other errors: %s', (message): void => {
    const error = mock();
    const options = { timestamp: true };
    const logger = createDevelopmentLogger('development', {
      ...createLogger(),
      error
    });

    logger.error(message, options);
    expect(error).toHaveBeenCalledWith(message, options);
  });

  it.each(['production', 'test', 'staging'])(
    'preserves the original logger in %s',
    (mode): void => {
      const logger = createLogger();

      expect(createDevelopmentLogger(mode, logger)).toBe(logger);
    }
  );
});
