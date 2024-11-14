import { Page } from '@playwright/test';

export const waitOptionalResponse = (
  page: Page,
  path: RegExp
): Promise<any> => {
  return new Promise<any>(resolve => {
    page.on('response', async response => {
      const url = response.url();
      if (url.match(path)) {
        resolve(response);
      }
    });
  });
};

export const timeoutOptionalResponse = (timeout: number): Promise<null> => {
  return new Promise<null>(resolve => {
    setTimeout(() => resolve(null), timeout);
  });
};

/**
 *
 * @param page
 * @param path
 * @param timeout
 * @returns
 */
export const optionalResponse = (
  page: Page,
  path: RegExp,
  timeout: number
): Promise<any> => {
  return Promise.race([
    waitOptionalResponse(page, path),
    timeoutOptionalResponse(timeout)
  ]);
};
