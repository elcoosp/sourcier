import { spawnSync } from 'node:child_process';

// `astro check` exits 0 when it finds nothing to inspect, so a tsconfig that
// no longer includes this site (see docs/decisions/0008) would report a clean
// gate while checking none of our files. Require a non-zero file count.
const result = spawnSync('astro', ['check', '--minimumFails', 'error'], { encoding: 'utf8' });
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const checked = /Result \((\d+) files?\)/.exec(result.stdout ?? '');
const fileCount = checked ? Number(checked[1]) : 0;
if (fileCount === 0) {
  console.error('typecheck gate inspected 0 files — refusing to report success');
  process.exit(1);
}
console.log(`typecheck gate: ${fileCount} files inspected`);
