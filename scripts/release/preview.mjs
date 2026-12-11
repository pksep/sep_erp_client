import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { editorialDraft, generateNotes } from './collect.mjs';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version) || !process.env.ERP_RELEASE_READ_TOKEN) {
  throw new Error(
    'Provide the next release version and ERP_RELEASE_READ_TOKEN'
  );
}
const gitHead = execFileSync('git', ['rev-parse', 'HEAD'], {
  encoding: 'utf8'
}).trim();
const notes = await generateNotes(
  { preview: true },
  { env: process.env, nextRelease: { version, gitHead } }
);
await writeFile(
  'editorial.json',
  JSON.stringify(editorialDraft(), null, 2) + '\n'
);
const report = '## ERP ' + version + '\n\n' + notes + '\n';
if (process.env.GITHUB_STEP_SUMMARY)
  await writeFile(process.env.GITHUB_STEP_SUMMARY, report, { flag: 'a' });
else process.stdout.write(report);
