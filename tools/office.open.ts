// Runs in a worker of its own: checks an Office file, opens it with its password, and hands over what the engines may read. T3 Code's officePreview.worker.ts without the kinds Blood reads itself.
import { isCompoundOfficeFile } from "@files/officeEncryptedStreams"
import { decryptOffice } from "@files/officeEncryption"
import { prepareOffice } from "@files/officeArchive"
import { previewUnlock } from "@files/previewUnlock"
const reply = (r: any) => self.postMessage(r, { transfer: "bytes" in r ? [r.bytes] : [] })
const receive = previewUnlock(async (q: any, word?: string) => reply({ type: q.kind, ...(await prepareOffice(isCompoundOfficeFile(q.bytes) ? decryptOffice(q.bytes, word) : q.bytes, q.kind, word)) }), reply, "parse-failed")
self.addEventListener("message", e => void receive(e.data))
