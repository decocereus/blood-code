# Video Studio

A director stays in a normal T3 thread, watches a cut, points at the thing that should change and sends precise feedback when ready. Open Studio explicitly from the right panel or Video home. Keep day-to-day Code usable with Studio closed.

## What ships in the local baseline

- The sidebar footer and All agents switch between Code and Video. Mark a group for Video without moving a thread. The home and both pickers exclude settled, archived, deleted and subordinate threads. Finishing a turn alone keeps a thread visible.
- The panel collapses the sidebar while open. It follows thread selection, and restores the previous sidebar preference on close. Choose an existing thread or start a normal T3 draft. Bind the draft only after its own launch succeeds.
- Browse the current project one directory at a time. Attach a Bloodshot source, an exported movie or both. T3 supplies the asset URL. The filename opens the file browser. The source, render request and download actions sit below the player.
- Click the picture to play or pause. Use the seek bar, playback speed, loop, audio and full-screen controls to review a shot. With the seek bar focused, Left and Right move by 100 ms. Hold Shift to move by one second.
- **Pin frame** pauses the movie and bookmarks the current moment. Select a thumbnail or timecode under **Frame notes** to return to it. Text, arrows, boxes and drawings stay visible over the picture for two seconds. Undo removes the most recent pin or annotation. The original movie stays intact.
- Use **Video home** to leave a review. During this session, **Last reviewed** returns to the same position when the thread, checkout, movie and file revision still match. Reopening an altered cut starts at the beginning.
- Add frame to chat pauses playback and adds an editable draft. Wait for the requested picture before drawing the PNG. Discard work from superseded requests and detached panels. Where the browser cannot read pixels, offer a timestamp. Sending stays in the composer.
- Group filters, unshared selections and annotations stay on this device. Review notes include a clip revision. **Share project link** explicitly saves the project references on the owning machine. Other clients discover those references when they open Video.

## Directing on the canvas

Use **Open in Studio** on a video group thread or one with a known project. With a cut open, switch on **Canvas** in the panel header. Switch it off again for focused playback. Both views keep the same player, chat draft and annotation controls.

- Drag the background to pan and a title to move a node. Arrow keys move the focused canvas or title. Use the zoom buttons, a trackpad pinch or **Fit all nodes** to navigate.
- An agent can post a project image in the thread using normal Markdown, for example `![Low angle](studies/low.png)`. Give every variation its own file. Studio adds each distinct project picture or tool output image from the loaded conversation once. Chat supplies the media URLs. Studio does no folder polling or generation.
- New images connect to the movie by default. Select the branch icon on any study to attach subsequent images there. New results fill empty positions, leaving the current zoom, placements, playback and cut intact. Click the new image count to fit the expanded canvas. Select an image to inspect it in the T3 viewer.
- Layouts live on this device, scoped to the environment, project, checkout, thread, clip and revision. The shared project catalog contains no canvas state. Stored keys and coordinates cannot start file requests. A study outside loaded chat history can occupy its saved position while its preview waits for the original image. The current budget is 1,024 nodes including the player.

## Next interface contract

| Surface | Default action | Edge case |
| --- | --- | --- |
| Video home | One row per linked project with current cut, primary thread, machine and attention state. Expand to see supporting threads. | An unlinked group thread can start with just a conversation. A settled primary leaves the active list. Offer an explicit replacement when an active collaborator opens the project. |
| Link project | Choose a connected machine, T3 project and optional folder. Show the exact target before linking an existing thread or starting a new one. | Attaching an exported movie works without source. Detach removes a reference only. Never silently replace another primary. |
| Studio | Preserve chat and composer on the left. Give the right panel roughly two thirds of the available width. Remember user resizing. | At narrow widths switch between chat and Studio without dropping either draft or playback position. Closing restores ordinary T3 layout. |
| Review | Keep the picture prominent. Show one seek bar with frame step, annotations and Add frame to chat. Offer shot jumps and comparison on request. | Keep the reviewed revision pinned when a newer cut arrives. Show distinct sources, times and the difference between a preview and an original. |
| Threads | Change the recipient in the thread header while keeping the selected take. | Drafts belong to a thread, including attachments. Switching recipients must never redirect an existing draft. |
| Notes and files | Open the exact cut, time and point from a note. Offer original download to this device and jump to the source on its host. | If the asset changed or disappeared, keep the note on the old cut. Offer relinking, never silently shift it. |
| Bloodshot | Show only published controls with actual units, ranges and defaults. Preview a still, compare with the current cut, then request a new take. | Changes are temporary until confirmed. Keep the approved cut. Show cost before a billable operation. |
| 3D | When a scene is linked, show Baku camera stills from the same scene revision. Pick one and draft a direction or confirm a scene change separately. | A flat movie has no camera controls. A static export cannot change the source rig. Offer linking when relevant. |
| Renders | Show the host, current stage, progress when known, and output revision. Render jobs stay on the host when Studio closes. | After a disconnect, check the existing job before offering a retry. Never submit twice. |
| Offline | Keep the last available image, local draft and selected position. Let the user keep writing. | Disable host actions. Reconnect through T3, check the project and cut again, and ask before moving feedback to a replacement cut. |

## Delivery order

1. **Shared identity and discovery.** Implemented in Blood on the local branch. Supporting threads in this version share one T3 project and checkout. A different client can review that project through the host connection. Physical cross-device testing remains.
2. **Transport and recovery.** Use stock T3 file and asset operations on the owner. Verify range seeks, renewed URLs, downloads, permission loss, machine switches and reconnection on a second client. Keep the last frame locally only while appropriate for that session. Match callbacks to environment, checkout, project, revision and generation. Do not persist signed URLs. Prove that the same project ID on two machines cannot redirect reads, marks or uploads.
3. **Revisioned review.** Add shared notes with stable IDs, media time, normalized image coordinates, cut identity and optional frame rate. Keep client-only drafts separate. Show changed cuts side by side before applying feedback to either. Support explicit project promotion, unlinking and source relinking. Prove that two concurrent reviewers cannot silently overwrite a note.
4. **Authoring.** Read Bloodshot parameters, layout and stills on the owner, then add preview overrides and job status. Try one linked Baku scene only after confirming the installed session, preview and revision capabilities. Where direct controls are unavailable, prepare a normal chat request. Reuse the preview and review UI. Keep engine-specific operations in their own modules.

## Shared links on stock T3

Blood Code stores a small catalog on the machine that owns the film, under the scratch workspace T3 calls **No project**. This keeps Studio metadata out of the film repository and leaves stock T3 in charge of projects, threads, access and media URLs. There is no extra service.

### User experience

1. Open **Video Studio** from a saved thread. Select a folder, a Bloodshot source or a movie. To attach both a source and a movie, select the source first. Choose **Share project link**, check the destination and confirm. Cancel keeps the selection local. Simply opening Video never creates a project.
2. Anyone with file access to the host's scratch workspace can read the link, including relative filenames. The folder is hidden for organization only. Sharing grants no new T3 permissions and makes no copies of movies or chat.
3. On another connected client, open **All agents → Video** and choose the project. Studio opens the thread and requests a fresh media URL from its host. On stock T3 the same thread and files are available normally. Refresh links or reopen Video to discover changes.
4. Choose **Project link → Supporting threads** to link another active thread in this checkout. Supporting threads start collapsed on Video home. Use **Show supporting threads** or search to find one. A supporting thread can become primary. The previous primary becomes a supporting thread.
5. A different local cut stays selected until you choose **Use saved link** or explicitly update the host from the primary thread. **Hide on this device** hides the row here. Use **Open Video Studio** on Video home to find the thread and restore the link. **Remove shared link** asks for confirmation and removes the reference for all clients. Neither action deletes a movie, source, chat or project. Scratch storage is not a backup.

### Storage contract

| Location | Data |
| --- | --- |
| Stock T3 | Authoritative environment, project, thread, group membership, checkout paths, permissions and signed asset delivery. |
| Host catalog | Schema version, owner environment ID and Studio projects. Each project has a stable UUID, T3 project ID, checkout fingerprint, one primary thread and optional supporting thread references. Each reference includes its environment ID. Store only relative folder, source and movie paths. |
| Client | Workspace choice, group filters, local links, drafts, playback position and panel layout. Keep notes local for this slice. Never upload the whole preferences object. |

Use the advertised `scratchWorkspaceRoot` from the owning environment's slim configuration. Blood already reads it in `App.menus_config`. Match it to the actual T3 project root. Never infer a writable target from a display name. Only an explicit first save may call `projects.ensureScratch`. Check the returned project ID against the current shell snapshot and root before writing.

Use `.blood-code/video/v1/catalog-<uuid>.json` relative to that root. In the common case there is one catalog per environment. On Video entry, reconnect or refresh, reuse the shell and configuration subscriptions, list only this directory with `projects.listEntries`, then read the recognized catalog with `projects.readFile`. The usual cost is one listing and one read per participating host. Code startup does no Studio discovery. Opening a project is the first action that needs its media.

Resolve every record against the live T3 environment, project, primary thread and checkout. Derive the checkout from the thread worktree or project root. The fingerprint detects path changes, not replacement of a checkout at the same path. Validate relative paths with `video_path` and check media types. A missing, settled or inaccessible thread never becomes a new thread automatically. A renamed or moved checkout needs explicit relinking. A supporting thread on another host does not change where media requests go. Keep the review host and the chat recipient separate.

### Concurrent edits and failures

- **First save.** Stock T3 rejected guarded creation of a missing file. Allocate a fresh UUID for the catalog, create it once, and read it back. If the reply is lost, reconcile that name and project ID before retrying. Never retry a blind overwrite. Two simultaneous first saves can create two catalogs. Read both, preserve independent records and surface duplicate ownership for resolution. Do not pick a primary by timestamp or file order.
- **Later saves.** Use `revision_of` from the file editor on the exact text read from disk. Supply that revision in `projects.writeFile.ifRevisions`. On `changed_on_disk`, Studio keeps the local cut and asks the user to refresh and compare. The new choice requires another explicit save. Never silently fall back to an unguarded update.
- **Permissions and compatibility.** Check the session's effective `permissions` on the owning seat. The legacy `scopes` array can omit file permissions. Keep discovery separate from writes and wait for permission resolution. Bind every request and callback to the environment, project, checkout, thread and current generation. Drop stale responses after a switch. Keep read-only, unsupported or disconnected sessions from writing. Treat incomplete listings, truncated files, unknown schemas and ambiguous access failures as unavailable. Never initialize over unreadable data.

### Verification

The isolation test used disposable stock T3 homes and synthetic footage. On nightly builds 7058 and 7071, T3 required a registered workspace for writes and guarded existing files against stale revisions. On 7071, two simultaneous initializations returned the same scratch project. Distinct first writes survived, and the test adapter withheld conflicting links. For two edits to an existing file with the same starting revision, exactly one succeeded. A byte-identical retry succeeded.

On 7071, a first Chrome profile selected a source and movie and saved the link using the compiled Studio controls. After closing that profile and restarting stock T3, a second clean profile discovered the catalog directly in Blood. Clicking the restored row reopened the original thread with its source attached, and the movie played using a fresh HTTP 206 response. No test adapter supplied the link. The film checkout stayed unchanged. A concurrent edit rejected a stale save. Refresh, compare, save again and removal all worked through the UI.

The same restart and playback test passed with an independently paired read-only session. Stock T3 denied a write to that session. A third session with thread access alone could read the thread list but could neither list nor read the catalog. Both sessions reported the same legacy scopes.

In a two-host test the client opened Video on a fixture host and selected the film on a separate stock T3 host. The fixture received no catalog paths or movie request for the film. The connection kept its read-only permissions across the switch. The `studioLinks` browser suite covers the opt-in, support thread, revision, discovery, playback and hide flows with isolated RPC fixtures.

Writes require a server reporting version `0.1.19-nightly.20261231.7058` or newer. The catalog reader bounds discovery at 16 catalogs of 128 KiB each and stops on an incomplete listing. Physical cross-device use, long-term scratch retention and older servers remain unverified. Linking a supporting thread from a different checkout or host, syncing notes, and live authoring controls remain future work.

## Performance and verification

- Code startup must not fetch video, scenes or thumbnails, enumerate files or require the deferred WASM module. Measure the initial module and compressed shell delta separately from media. Run the delayed-module and long-list suites with Studio first to catch leaked state.
- Keep one player mounted during review. The browser supplies decoded pixels for pins and the last review poster. No separate video or thumbnail requests are needed. On return, the browser can reuse up to 24 small previews from that review. Image pixels stay in memory. After a reload, saved timecodes remain and selecting a note redraws its thumbnail. Playback ticks update the clock region without repainting the conversation.
- Bound preview work to the newest request per target. Coalesce pointer painting to display rate, keep local interaction feedback under 100 ms and measure host render time separately. Capture a PNG only on request with a maximum width of 1600 pixels.
- Reserve picture geometry and numeric slots. Target layout shift at most 0.01 on tab or cut changes. Check both looks, both appearances, enhanced contrast, reduced motion, touch targets, keyboard operation and narrow panes. Use real pointer input for linking, playback, annotation, draft inspection and close.
- Keep experimental dependencies optional. A useful first experiment is shot suggestions on the host for movies with no shot list. Compare against authored markers and manual jumps before adding a dependency.
