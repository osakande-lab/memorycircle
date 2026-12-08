# P5 final product backlog

The demonstrated application revision is `cda606d`. Ten stories meet the local release scope, totaling **37 of 47 original points**. Two partially implemented stories account for the remaining 10 points. Counts describe backlog estimates, not test coverage.

| Story | Points | Status | Acceptance evidence or remaining work |
| --- | ---: | --- | --- |
| US-01 Account access | 3 | Complete locally | Register, sign in, expire a session and sign out. Hosted identity remains deferred. |
| US-02 Private circle | 3 | Complete | Creating a circle assigns owner membership and an initial posting schedule. |
| US-03 Invite and join | 5 | Complete | Owner issues and revokes invitations. Expiry and the eight-member cap are enforced. |
| US-04 Leave or remove | 5 | Complete locally | Departure revokes access and removes dependent photos and jobs. A later rejoin cannot publish stale output. |
| US-05 Posting schedule | 2 | Complete | Owner changes daily or weekly cadence. Members see their contribution status. |
| US-06 Upload | 5 | Complete | Validate JPEG/PNG and image dimensions, enforce per-member monthly limits and roll back failed writes. |
| US-07 Manage photos | 3 | Complete | Only the uploader edits captions or deletes a photo. Deleting a source invalidates its recap. |
| US-08 Monthly timeline | 3 | Complete | Active members see photos in upload order for the selected UTC month. |
| US-09 Select music | 2 | Incomplete | A fixed tone allowed audio encoding and playback to be verified while the team prioritized private delivery. Track preview, choice and persistence remain deferred. |
| US-10 Automatic recap | 8 | Incomplete | The worker renders on demand. The team prioritized the manual trigger for lab verification. Previous-month scheduling remains deferred. |
| US-11 Manual recap | 5 | Complete locally | Reject empty months, reuse duplicate requests, expose job status and retry failures. |
| US-12 Private MP4 delivery | 3 | Complete locally | Members can play and download their own ready video. Access is checked again on delivery. |

The [web regression cases](../tests/circles.test.mjs) cover membership, upload limits, deletion, private delivery, retries and late worker output. The [P4 walkthrough](p4-demo.md) exercises the two-account flow. The [earlier P2 backlog](p2-acceptance-and-backlog.md) records the device-local milestone.
