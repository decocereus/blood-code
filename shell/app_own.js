// Settings of the desktop app itself: its `t3` command, its server on this computer, the network and the frontend it shows. What they mean is decided in src/app_own.blood.
// Every call is made only when the installed app has it. In a plain browser nothing here runs.
import { extra, hello } from './main.js'
import { wsl } from './wsl.js'
const app = window.bloodCode, bridge = window.desktopBridge, KEPT = 't3code:ui-state:v1', has = (...n) => n.every(n => typeof bridge?.[n] === 'function')
const kept = () => { try { return JSON.parse(localStorage.getItem(KEPT)) ?? {} } catch { return {} } }, words = e => String(e?.message ?? e ?? '').replace(/^Error invoking remote method '[^']*': (?:\w*Error: )?/, '')
const cli = async () => app.event('mac-cli', '', JSON.stringify(await bridge.cliCommand.getState()))
const net = async () => { const [net, ends] = await Promise.all([bridge.getServerExposureState(), bridge.getAdvertisedEndpoints()]); app.event('mac-heard', '', JSON.stringify({ net, ends })) }
const does = {
  cli: async (_, how) => { await bridge.cliCommand[how](); await cli() }, local: ({ on }) => bridge.setLocalEnvironmentEnabled(on), net: async ({ mode }) => { await bridge.setServerExposureMode(mode); await net() },
  tail: async ({ port }, how) => { await bridge.setTailscaleServeEnabled({ enabled: how === 'on', port }); await net() },
}
if (bridge) {
  const can = [typeof bridge.cliCommand?.getState === 'function' && 'cli', has('setLocalEnvironmentEnabled') && 'local', has('getServerExposureState', 'getAdvertisedEndpoints', 'setServerExposureMode', 'setTailscaleServeEnabled') && 'net', has('chooseCustomFrontend', 'restoreBundledFrontend') && 'front', has('setUpdateChannel') && 'track', wsl && 'wsl'].filter(Boolean).join(' ')
  Object.assign(extra, {
    'mac-theme': to => has('setTheme') && bridge.setTheme(to).catch(e => console.warn('theme', e)),
    'mac-notes': async url => { let ok; try { ok = await bridge.openExternal(url) } catch { } if (!ok) app.event('desk-cannot', '', 'Unable to open release notes') },
    'mac-read': what => (what === 'cli' ? cli() : net()).catch(e => app.event('mac-wrong', what + ' read', words(e))),
    'mac-do': async v => { const d = JSON.parse(v), [what, how] = d.do.split(' '); try { await does[what](d, how); app.event('mac-done', what) } catch (e) { app.event('mac-wrong', d.do, words(e)) } },
    'mac-track': async v => { const { channel, version } = JSON.parse(v); try { app.event('mac-track-set', '', JSON.stringify(await bridge.setUpdateChannel(channel, version ?? undefined))) } catch (e) { app.event('mac-track-not', '', words(e)) } },
    'mac-usual': key => { try { localStorage.setItem(KEPT, JSON.stringify({ ...kept(), defaultAdvertisedEndpointKey: key })) } catch { } },
    'mac-front': back => { const p = back ? bridge.restoreBundledFrontend() : bridge.chooseCustomFrontend(); p?.catch?.(e => app.event('say', 'error', `Unable to run command\n${words(e) || 'An unexpected error occurred.'}`)) },
  })
  const start = () => app.event('mac-on', '', JSON.stringify({ can, local: bridge.getLocalEnvironmentEnabled?.() !== false, custom: bridge.isCustomFrontend?.() === true, usual: kept().defaultAdvertisedEndpointKey ?? '' })); hello.push(start); start()
}
