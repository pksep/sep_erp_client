import { defineConfig } from 'cypress';

export default defineConfig({
  projectId: 'vxhwoe',
  e2e: {
    baseUrl: 'http://dev.npoamotiv.ru',
    experimentalRunAllSpecs: true
  },
  viewportHeight: 900,
  viewportWidth: 1800
});
