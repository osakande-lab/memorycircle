# MemoryCircle — Team FrameFour

## Final release (P5)

The final system is a local Node.js and SQLite service. Members join private circles by invitation, share photos on a monthly timeline, and generate, play or download a personal MP4 containing only their own photos. Removing a member revokes access. Deleting a source photo invalidates the affected recap.

Ten of the twelve original stories are complete for the local demo (37 of 47 points). Selectable music and automatic month-end generation remain incomplete. The release uses a default audio track and a manual Generate action. Hosted access and integration with the earlier Expo client remain deferred.

Team: Oluwatolayomi Akande, Daniel Seriki, Nimo Usman and Franklin Uba.

### Run the final system

Requires Node.js 24, Python 3.11+, Pillow and FFmpeg with H.264/AAC encoding. Run from the repository root:

```sh
npm ci
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r circles/requirements.txt
npm run circles
```

On Windows, use `py -3 -m venv .venv` and activate with
`.venv\Scripts\Activate.ps1` in PowerShell. The server invokes `python3` by
default. If that executable is unavailable on your system, set
`CIRCLES_PYTHON=python` (PowerShell: `$env:CIRCLES_PYTHON = 'python'`) after
activation. Keep the Python environment active for tests as well. Put FFmpeg on
PATH or set CIRCLES_FFMPEG to the full path of the executable.

Open **http://127.0.0.1:8787**. Use a regular and a private window for separate
accounts. The server stores data under the ignored `.circles-data/` folder.
Use synthetic photos from `demo-assets/`. This lab build binds to loopback.
See [P4 demo and verification](docs/p4-demo.md) for the new recap and photo
management flows. The [P3 walkthrough](docs/p3-demo.md) covers the earlier
sharing and membership flows.

### Verify the release

With the Python environment active and FFmpeg available, run `npm test`. The suite covers 24 local-memory cases, five shared-circle cases and four photo/recap cases. For just the browser service, run `node --test tests/circles.test.mjs`. The release workflow also runs type checking, lint and the Expo web export.

- [Final product backlog and acceptance evidence](docs/acceptance-and-backlog.md)
- [Release architecture and two-account walkthrough](docs/p4-demo.md)
- [Tested application revision](https://github.com/osakande-lab/memorycircle/tree/cda606d0aa6b2e22524a40afa12c03949ac2c2f7)

## Earlier baseline (P2) — Expo / React Native

Daniel Seriki worked independently on the original MemoryCircle app and shared it with FrameFour as the starting point for P2. The team worked from that baseline to integrate, review and test the local memory workflow: save and reopen a memory, attach photos, select a collage, and play a reel with audio. FrameFour subsequently built the shared-circle service and personal recap worker delivered in the final release.

To run the earlier client, use Node.js 24, run `npm ci`, then `npm run web`. The local client stores metadata in AsyncStorage and uses platform-specific photo storage. Its playback is a local reel. Use the final system above for shared accounts, invitations and private video downloads.

Historical records: [P2 backlog](docs/p2-acceptance-and-backlog.md), [P2 architecture](docs/architecture.md), [P2 team review](docs/team-review.md).
