import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';

const exec = promisify(execFile);
const encoder = fileURLToPath(new URL('./render-recap.py', import.meta.url));

export async function renderRecap(photos, signal) {
  const directory = await mkdtemp(join(tmpdir(), 'memorycircle-recap-'));
  try {
    const sources = [];
    for (const [index, photo] of photos.entries()) {
      const source = join(directory, String(index));
      await writeFile(source, photo);
      sources.push(source);
    }
    const output = join(directory, 'recap.mp4');
    await exec(process.env.CIRCLES_PYTHON || 'python3', [encoder, output, ...sources], {
      signal, timeout: 5 * 60_000, windowsHide: true,
    });
    return await readFile(output);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export function createRecapQueue({ db, get, all, run, render }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS recap_jobs (
      id TEXT PRIMARY KEY, circle_id TEXT NOT NULL, user_id TEXT NOT NULL,
      month TEXT NOT NULL, status TEXT NOT NULL,
      sources TEXT NOT NULL, bytes BLOB,
      UNIQUE (circle_id, user_id, month),
      FOREIGN KEY (circle_id, user_id) REFERENCES members(circle_id, user_id) ON DELETE CASCADE
    );
    UPDATE recap_jobs SET status = 'failed' WHERE status = 'processing';
  `);

  const controller = new AbortController();
  let working = false;
  const key = 'circle_id = ? AND user_id = ? AND month = ?';

  async function drain() {
    if (working || controller.signal.aborted) return;
    working = true;
    try {
      while (!controller.signal.aborted) {
        const job = get("SELECT id, circle_id, user_id, sources FROM recap_jobs WHERE status = 'queued' ORDER BY rowid LIMIT 1");
        if (!job) break;
        run("UPDATE recap_jobs SET status = 'processing' WHERE id = ?", job.id);
        try {
          const photos = JSON.parse(job.sources).map((id) => get(
            'SELECT bytes FROM photos WHERE id = ? AND circle_id = ? AND user_id = ?', id, job.circle_id, job.user_id)?.bytes);
          if (photos.some((photo) => !photo)) throw new Error('A recap source is unavailable.');
          const bytes = await render(photos, controller.signal);
          // Photo deletion and member departure remove the job atomically. An old
          // render can only publish to its original job, even after rejoining.
          if (!controller.signal.aborted) {
            run("UPDATE recap_jobs SET status = 'ready', bytes = ? WHERE id = ? AND status = 'processing'", bytes, job.id);
          }
        } catch (error) {
          if (!controller.signal.aborted) {
            console.error('Recap rendering failed:', error.message);
            run("UPDATE recap_jobs SET status = 'failed' WHERE id = ?", job.id);
          }
        }
      }
    } finally {
      working = false;
    }
  }

  const wake = () => setImmediate(() => {
    void drain().catch((error) => console.error('Recap queue failed:', error.message));
  });
  wake();

  return {
    hasPhotos(circle, user, month) {
      return Boolean(get('SELECT 1 FROM photos WHERE ' + key, circle, user, month));
    },
    status(circle, user, month) {
      return get('SELECT id, status FROM recap_jobs WHERE ' + key, circle, user, month) ?? { status: 'idle' };
    },
    enqueue(circle, user, month) {
      const existing = this.status(circle, user, month);
      if (['queued', 'processing', 'ready'].includes(existing.status)) return existing;
      const id = randomUUID();
      const sources = all('SELECT id FROM photos WHERE ' + key + ' ORDER BY uploaded, id LIMIT 30', circle, user, month);
      run('DELETE FROM recap_jobs WHERE ' + key, circle, user, month);
      run("INSERT INTO recap_jobs VALUES (?, ?, ?, ?, 'queued', ?, NULL)",
        id, circle, user, month, JSON.stringify(sources.map((photo) => photo.id)));
      wake();
      return { id, status: 'queued' };
    },
    invalidate(circle, user, month, photoId) {
      const job = get('SELECT id, sources FROM recap_jobs WHERE ' + key, circle, user, month);
      if (job && JSON.parse(job.sources).includes(photoId)) run('DELETE FROM recap_jobs WHERE id = ?', job.id);
    },
    video(circle, user, month) {
      const row = get("SELECT bytes FROM recap_jobs WHERE status = 'ready' AND " + key, circle, user, month);
      return row ? Buffer.from(row.bytes) : null;
    },
    close() {
      controller.abort();
    },
  };
}
