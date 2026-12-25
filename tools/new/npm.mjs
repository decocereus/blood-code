// oxlint and jscpd, in the versions and with the hashes of package-lock.json beside this file. The first use downloads them.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const here = import.meta.dirname, lock = join(here, 'package-lock.json'), kept = join(here, 'node_modules/.package-lock.json')

/** Called once before the checks run side by side. */
export function install() {
  if (existsSync(kept) && statSync(kept).mtimeMs >= statSync(lock).mtimeMs) return
  console.log('Installing oxlint and jscpd into tools/new/node_modules')
  execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: here, stdio: ['ignore', 'ignore', 'inherit'] })
}
export const fromNpm = name => {
  const p = join(here, 'node_modules/.bin', name)
  if (!existsSync(p)) throw Error(`${name} ${JSON.parse(readFileSync(join(here, 'package.json'), 'utf8')).devDependencies[name]} is not installed: npm ci --prefix tools/new --ignore-scripts`)
  return p
}
