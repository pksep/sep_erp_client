if (!/pnpm/.test(process.env.npm_execpath || '')) {
  console.error('> Используйте pnpm для установки зависимостей.');
  process.exit(1);
}
