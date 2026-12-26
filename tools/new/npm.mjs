// oxlint and jscpd, in the versions and with the hashes of package-lock.json beside this file. The first use downloads them.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const here = import.meta.dirname, lock = join(here, 'package-lock.json'), kept = join(here, 'node_modules/.package-lock.json')

export const installed = () => ['oxlint', 'jscpd'].every(n => existsSync(join(here, 'node_modules/.bin', n))) && existsSync(kept) && statSync(kept).mtimeMs >= statSync(lock).mtimeMs
/** The command that installs them, once, before the checks run side by side. Two at once would delete each other's files, so it holds a lock on `file`,
    which the kernel lets go of when the command ends, however it ends. */
export const installing = file => ['perl', ['-MFcntl=:flock', '-e', '$^F = 99; open my $f, ">>", shift or die "$!\n"; flock $f, LOCK_EX; exec @ARGV or die "$!\n"', file, process.execPath, import.meta.filename]]
if (import.meta.main && !installed()) {
  console.error('Installing oxlint and jscpd into tools/new/node_modules')
  execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: here, stdio: ['ignore', 'ignore', 'inherit'] })
}
export const fromNpm = name => {
  const p = join(here, 'node_modules/.bin', name)
  if (!existsSync(p)) throw Error(`${name} ${JSON.parse(readFileSync(join(here, 'package.json'), 'utf8')).devDependencies[name]} is not installed: npm ci --prefix tools/new --ignore-scripts`)
  return p
}
