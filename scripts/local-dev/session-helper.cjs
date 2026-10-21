const http = require('node:http');
const path = require('node:path');

/** Accepts only the explicitly named isolated ERP database. @param {string} value @returns {void} */
function assertLocalDatabase(value) {
  const database = new URL(value);
  if (
    database.hostname !== 'postgres' ||
    database.pathname !== '/sep_erp_local_20260819'
  ) {
    throw new Error('Local auto login requires the isolated ERP database');
  }
}

/** Requires an explicit opt-in and the known isolated database. @param {Record<string, string | undefined>} environment @returns {void} */
function assertLocalEnvironment(environment) {
  if (
    environment.LOCAL_DEVELOPMENT_AUTO_LOGIN !== 'true' ||
    environment.NODE_ENV === 'production'
  )
    throw new Error('Local auto login is disabled');
  assertLocalDatabase(environment.DATABASE_URL);
}

/** Rejects other origins and spoofed non-local hosts. @param {string | undefined} origin @param {string | undefined} host @returns {boolean} */
function isAllowedOriginAndHost(origin, host) {
  try {
    const url = new URL(origin);

    return (
      url.protocol === 'http:' &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) &&
      url.port === '8080' &&
      host === url.host
    );
  } catch {
    return false;
  }
}

/** Reuses ERP token generation and profile validation without changing the user or password. @param {import('pg').Pool} database @returns {Promise<Record<string, unknown>>} */
async function createSession(database) {
  const result = await database.query(
    'SELECT id, tabel, login, "rolesId", remote_work, "createdAt", ban FROM users WHERE tabel=$1 AND ban=false',
    [process.env.LOCAL_DEVELOPMENT_USER_TABEL || '001']
  );
  if (result.rowCount !== 1)
    throw new Error('Local development user is unavailable');
  const actor = result.rows[0];
  const appRoot = process.cwd();
  const { AuthService } = require(
    path.join(appRoot, 'dist/src/modules/auth/auth.service.js')
  );
  const { JwtService } = require(
    path.join(appRoot, 'node_modules/@nestjs/jwt')
  );
  const { ConfigService } = require(
    path.join(appRoot, 'node_modules/@nestjs/config')
  );
  const config = new ConfigService({
    PRIVATE_KEY: process.env.PRIVATE_KEY,
    auth: { accessTokenTtl: '15m', refreshTokenTtl: '15m' }
  });
  const authentication = new AuthService(
    undefined,
    undefined,
    new JwtService(),
    undefined,
    config,
    undefined
  );
  // The local-only adapter invokes the existing ERP implementation rather than duplicating token claims.
  const { accessToken } = await authentication.getTokens(actor);
  const response = await fetch('http://127.0.0.1:5000/api/auth/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: accessToken }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('ERP rejected the local session');
  const profile = await response.json();
  if (
    !profile.ok ||
    profile.user?.id !== actor.id ||
    profile.user.ban ||
    typeof profile.user.role !== 'string'
  )
    throw new Error('ERP returned an unavailable local profile');

  const { ActionEntityTypes, ActionEntityTypesDB } = require(
    path.join(appRoot, 'node_modules/@pksep/zod-shared')
  );
  const roleTable = ActionEntityTypesDB[ActionEntityTypes.role].name.replace(
    /"/g,
    '""'
  );
  const roles = await database.query(
    `SELECT to_jsonb(r) AS role FROM "${roleTable}" r WHERE id=$1`,
    [actor.rolesId]
  );
  if (roles.rowCount !== 1 || roles.rows[0].role.name !== profile.user.role)
    throw new Error('Local user role changed during session creation');

  return {
    ...profile.user,
    rolesId: actor.rolesId,
    role: roles.rows[0].role,
    token: accessToken
  };
}

/** Starts an unpublished helper inside the existing isolated ERP container. @returns {Promise<void>} */
async function start() {
  assertLocalEnvironment(process.env);
  const { Pool } = require(path.join(process.cwd(), 'node_modules/pg'));
  const database = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10000
  });
  const server = http.createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Type', 'application/json');
    if (
      request.method !== 'POST' ||
      request.url !== '/session' ||
      !isAllowedOriginAndHost(request.headers.origin, request.headers.host)
    ) {
      response
        .writeHead(403)
        .end('{"message":"Local development session is unavailable"}');
      return;
    }
    request.resume();

    try {
      const session = await createSession(database);
      response.setHeader(
        'Set-Cookie',
        `access_token=${session.token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=900`
      );
      response.end(JSON.stringify(session));
    } catch {
      response
        .writeHead(503)
        .end('{"message":"Could not create local development session"}');
    }
  });

  server.listen(5015, '0.0.0.0');
  console.log('Isolated local development session helper started');
}

module.exports = {
  assertLocalDatabase,
  assertLocalEnvironment,
  isAllowedOriginAndHost
};

if (require.main === module) {
  start().catch(() => {
    console.error('Local session helper could not start in this environment');
    process.exitCode = 1;
  });
}
