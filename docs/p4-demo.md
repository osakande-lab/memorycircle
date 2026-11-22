# P4 working increment

Run the shared-circle browser app using the root README. Open two browser
sessions (one normal and one private). Use test accounts and the synthetic
photos in demo-assets.

1. Create a circle as the owner. Invite a second account and upload a different
   photo from each account in the current UTC month.
2. Edit a caption from its uploader's account and refresh the other session.
   Only the uploader sees edit and delete controls.
3. Generate the member's recap. Show the job status, play the completed
   recap and download the MP4. It contains only that member's photo.
   Open the same play route in the owner session before the owner generates
   a recap. It returns no video for that session.
4. Delete the member's source photo. Refresh the timeline and try its previous
   download URL. The recap was invalidated in the same transaction.
5. Upload another member photo and generate a new recap. Remove the member as
   owner, then reload the member's prior recap link to show access denied.

## Verification

Run npm test for both increments. Run node --test tests/circles.test.mjs for
the web tests. The P4 cases exercise photo ownership and recap invalidation,
a real FFmpeg encode with personal source filtering and duplicate requests,
MP4 byte ranges, cross-account and signed-out checks, failed job retry,
queued cancellation, and discarding a stale render after leaving and
rejoining. A deliberate storage failure in a P3 case and an injected encoder
failure in a P4 case are expected log entries.

## Design

The existing Node/SQLite browser app keeps recap jobs and MP4 bytes private.
A single worker processes queued jobs. It uses each job's photo IDs in upload
order, Pillow to fit the images into 720p frames, and FFmpeg to encode
H.264/AAC with a quiet generated default tone. Each photo is shown for two
seconds, up to 30 photos. The opaque job ID gates publication. Deleting a
source invalidates its job and membership deletion cascades through photos
and jobs. Interrupted jobs are marked failed on startup so a member can retry.

The lab server still binds to localhost. Month-end scheduling, selectable
music, hosted access and shared-circle integration into Expo remain open.
