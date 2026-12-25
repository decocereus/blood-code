// Ends what a run started when the run itself ends, however that happens: its last line, Ctrl-C, a timeout, or SIGKILL, which no handler sees.
// A small shell outside the run's process group reads a pipe that only the run holds open. The system closes it with the run, and the shell then
// ends the browser and the server and removes the profile. It waits in one read, so it costs nothing meanwhile.
import { spawn } from 'node:child_process'

const SCRIPT = `cat >/dev/null
dir=$1 server=$2 script=$3
end() {
  [ -z "$dir" ] || pkill "$1" -f -- "--user-data-dir=$dir"
  case $(ps -o command= -p "\${server:-0}" 2>/dev/null) in *"$script"*) kill "$1" "$server" ;; esac
}
end -TERM
n=0; while [ -n "$dir" ] && pgrep -f -- "--user-data-dir=$dir" >/dev/null && [ $n -lt 30 ]; do sleep 0.1; n=$((n + 1)); done
end -KILL
[ -z "$dir" ] || rm -rf -- "$dir"`

/// `profileDir` is the browser's own folder from mkdtemp, which also names its processes. `server` is the child process that runs `script`.
export function keep({ profileDir = '', server = null, script = '' }) {
  const p = spawn('/bin/sh', ['-c', SCRIPT, 'keeper', profileDir, String(server?.pid ?? ''), script], { detached: true, stdio: ['pipe', 'ignore', 'ignore'] })
  p.on('error', () => { })
  p.stdin.on('error', () => { })
  p.unref(); p.stdin.unref()
}
