import { resolve } from 'node:path';
import { defineConfig } from 'playwright/test';

const port = 8173;
const baseURL = process.env.APP_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
    testDir: './tests/Browser',
    outputDir: './storage/framework/testing/playwright',
    use: { baseURL },
    webServer: process.env.APP_URL
        ? undefined
        : {
              command: `php artisan migrate --database=sqlite --force && php artisan serve --host=127.0.0.1 --port=${port} --no-reload`,
              url: `${baseURL}/up`,
              env: {
                  APP_ENV: 'testing',
                  APP_URL: baseURL,
                  APP_CONFIG_CACHE:
                      'storage/framework/testing/browser-config.php',
                  DB_CONNECTION: 'sqlite',
                  DB_DATABASE: resolve(
                      'storage/framework/testing/browser.sqlite',
                  ),
                  DB_URL: '',
                  DEMO_MODE: 'false',
              },
          },
});
