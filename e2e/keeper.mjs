// Ends what a run started when the run itself ends, however that happens: its last line, Ctrl-C, a timeout, or SIGKILL, which no handler sees.
// A small shell outside the run's process group reads a pipe that only the run holds open. The system closes it with the run, and the shell then
// ends the browser and the server and removes the profile. It waits in one read, so it costs nothing meanwhile.
import { spawn } from 'node:child_process'

const SCRIPT = `cat >/dev/null
dir=$1 server=$2 script=$3 browser=$4
end() {
  [ -z "$dir" ] || pkill "$1" -f -- "--user-data-dir=$browser( |$)"
  ! serves || kill "$1" "$server"
}
# Still the server, and not another process that has its number by now.
serves() { [ -n "$server" ] && [ -n "$script" ] && case $(ps -ww -o command= -p "$server" 2>/dev/null) in *"$script"*) ;; *) false ;; esac; }
left() { serves || { [ -n "$dir" ] && pgrep -f -- "--user-data-dir=$browser( |$)" >/dev/null; }; }
end -TERM
n=0; while left && [ $n -lt 30 ]; do sleep 0.1; n=$((n + 1)); done
end -KILL
# The browser's helpers end a moment after it, and may still write.
n=0; while [ -n "$dir" ] && ! rm -rf -- "$dir" 2>/dev/null && [ $n -lt 10 ]; do sleep 0.2; n=$((n + 1)); done`

// pkill takes a pattern, so what means something in one is taken for itself.
const plain = s => s.replace(/[.[\]{}()*+?^$|\\]/g, '\\$&')

/// `profileDir` is the browser's own folder from mkdtemp, which also names its processes. `server` is the child process that runs `script`.
export function keep({ profileDir = '', server = null, script = '' }) {
  const p = spawn('/bin/sh', ['-c', SCRIPT, 'keeper', profileDir, String(server?.pid ?? ''), script, plain(profileDir)], { detached: true, stdio: ['pipe', 'ignore', 'ignore'] })
  p.on('error', () => { })
  p.stdin.on('error', () => { })
  p.unref(); p.stdin.unref()
}
