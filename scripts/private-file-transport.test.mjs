import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { Reqi } from '@pksep/reqi';

/** Исполняет настоящий TS-модуль с настройками отдельного окружения. */
function loadModule(path, dependencies = {}) {
  const module = { exports: {} };
  const source = ts.transpileModule(readFileSync(path, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;

  runInNewContext(source, {
    module,
    exports: module.exports,
    URL,
    AbortSignal,
    require: name => {
      assert.ok(name in dependencies, `Unexpected import: ${name}`);
      return dependencies[name];
    }
  });

  return module.exports;
}

for (const prefix of ['', '/dev-erp-api']) {
  test(`GET/HEAD preserve ERP prefix '${prefix}' and session; external URLs omit credentials`, async () => {
    const requests = [];
    const received = [];
    const server = createServer((request, response) => {
      received.push([request.method, request.url]);
      if (request.method === 'POST') {
        let body = '';
        request.on('data', chunk => { body += chunk; });
        request.on('end', () => {
          assert.deepEqual(JSON.parse(body), { bucket: 'erp', keys: ['avatar.jpg'] });
          response.writeHead(200, { 'Content-Type': 'application/json' });
          response.end(JSON.stringify([{ key: 'avatar.jpg', state: 'missing' }]));
        });

        return;
      }

      response.writeHead(200, { 'Content-Type': 'image/jpeg' });
      response.end('fixture');
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const storage = `${origin}/s3/erp//`;
    const read = `${origin}${prefix}/api/s3/erp//`;
    // Node использует стандартный Request.credentials; Bun 1.2.10 всегда читает include.
    class CapturingReqi extends Reqi {
      constructor(base) {
        super(base);
        this.request.use(request => {
          requests.push([request.method, request.url, request.credentials]);
          return request;
        });
      }
    }
    const paths = { PATH_TO_FILE_CDN: read, PATH_TO_FILE_STORAGE: storage };
    const helpers = loadModule('src/utils/file-url.ts');
    const sources = loadModule('src/utils/file-source.ts', {
      './path': paths,
      './file-url': helpers
    });
    const api = loadModule('src/utils/api/image-api.ts', {
      '@/utils/path': paths,
      '@/utils/file-source': sources,
      '@pksep/reqi': { Reqi: CapturingReqi }
    }).default;

    try {
      assert.equal((await api.head('avatar.jpg')).status, 200);
      assert.equal(
        await (await api.get(`${storage}avatar.jpg`)).text(),
        'fixture'
      );
      await (await api.get(`${origin}/external/file.pdf`)).arrayBuffer();
      assert.deepEqual(await api.availability('erp', ['avatar.jpg']), [
        { key: 'avatar.jpg', state: 'missing' }
      ]);
      assert.deepEqual(requests, [
        ['HEAD', `${read}avatar.jpg`, 'include'],
        ['GET', `${read}avatar.jpg`, 'include'],
        ['GET', `${origin}/external/file.pdf`, 'omit'],
        ['POST', `${origin}${prefix}/api/s3/availability`, 'include']
      ]);
      assert.deepEqual(received, [
        ['HEAD', `${prefix}/api/s3/erp//avatar.jpg`],
        ['GET', `${prefix}/api/s3/erp//avatar.jpg`],
        ['GET', '/external/file.pdf'],
        ['POST', `${prefix}/api/s3/availability`]
      ]);
    } finally {
      server.closeAllConnections();
      await new Promise(resolve => server.close(resolve));
    }
  });
}

test('dev CDN configuration uses one separator before the actual object key', () => {
  for (const prefix of ['', '/dev-erp-api']) {
    const env = {
      PROD: true,
      VITE_IS_SERVER: prefix ? 'false' : 'true',
      VITE_PATH_TO_SERVER: prefix,
      VITE_PATH_TO_FILE_CDN: 'https://dev.pksep.ru/s3/erp/'
    };
    const module = { exports: {} };
    const source = readFileSync('src/utils/path.ts', 'utf8').replaceAll(
      'import.meta.env',
      JSON.stringify(env)
    );
    const script = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022
      }
    }).outputText;
    runInNewContext(script, {
      module,
      exports: module.exports,
      window: { location: new URL('https://dev.pksep.ru/') },
      URL,
      console: { log: () => {} },
      require: name => {
        assert.equal(name, './file-url');
        return loadModule('src/utils/file-url.ts');
      }
    });

    assert.equal(
      module.exports.PATH_TO_FILE_STORAGE,
      'https://dev.pksep.ru/s3/erp/'
    );
    assert.equal(
      module.exports.PATH_TO_FILE_CDN,
      `https://dev.pksep.ru${prefix}/api/s3/erp/`
    );
  }
});
