// Release step for changesets/action (runs on main when no changesets are pending, i.e. after the Release PR
// merges). Stages the current version on npm with `npm stage publish`: the trusted publisher for this repo only
// allows staging, so a maintainer approves each version on npmjs.com (or `npm stage approve <id>`) with 2FA
// before it goes public. A git tag v<version> marks a staged version, so later pushes don't stage it again.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { name, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const tag = `v${version}`;
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
const out = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();

if (out('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`])) {
  console.log(`${tag} is already tagged: ${name}@${version} was staged or published before. Nothing to do.`);
  process.exit(0);
}
let published = '';
try { published = out('npm', ['view', `${name}@${version}`, 'version']); } catch { /* not on npm yet */ }
if (published) console.log(`${name}@${version} is already on npm; tagging only.`);
else {
  run('npm', ['run', 'build']);
  run('npm', ['stage', 'publish', '--access', 'public']); // provenance comes from NPM_CONFIG_PROVENANCE
  console.log(`Staged ${name}@${version}. Approve it on npmjs.com (Packages > ${name} > Staged) or with: npm stage list ${name}`);
}
run('git', ['tag', tag]);
run('git', ['push', 'origin', tag]);
