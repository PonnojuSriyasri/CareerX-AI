import fs from 'fs';
import path from 'path';
import type { CareerWorkspaceState } from '../src/types/career.ts';
import { isValidSessionId } from './validation.ts';

export interface WorkspaceStore {
  get(sessionId: string): Promise<CareerWorkspaceState | null>;
  set(sessionId: string, state: CareerWorkspaceState): Promise<void>;
  delete(sessionId: string): Promise<void>;
}

export function createFileWorkspaceStore(baseDataDir: string): WorkspaceStore {
  const resolvedBaseDir = path.resolve(baseDataDir);
  const sessionsDir = path.resolve(resolvedBaseDir, 'sessions');
  const legacyStoreFile = path.resolve(resolvedBaseDir, 'workspaces.json');
  const writeQueues = new Map<string, Promise<void>>();

  function resolveSessionFile(sessionId: string): string {
    if (!isValidSessionId(sessionId)) {
      const err = new Error('Invalid session identifier.') as Error & { statusCode?: number };
      err.statusCode = 400;
      throw err;
    }
    const targetPath = path.resolve(sessionsDir, `${sessionId}.json`);
    if (!targetPath.startsWith(sessionsDir + path.sep)) {
      const err = new Error('Invalid workspace storage path.') as Error & { statusCode?: number };
      err.statusCode = 400;
      throw err;
    }
    return targetPath;
  }

  function enqueue<T>(sessionId: string, op: () => Promise<T>): Promise<T> {
    const prev = writeQueues.get(sessionId) ?? Promise.resolve();
    const next = prev.catch(() => undefined).then(op);
    const tail = next.then(
      () => undefined,
      () => undefined
    );
    writeQueues.set(sessionId, tail);
    tail.finally(() => {
      if (writeQueues.get(sessionId) === tail) {
        writeQueues.delete(sessionId);
      }
    });
    return next;
  }

  return {
    async get(sessionId: string): Promise<CareerWorkspaceState | null> {
      const targetPath = resolveSessionFile(sessionId);
      try {
        const raw = await fs.promises.readFile(targetPath, 'utf-8');
        const parsed = JSON.parse(raw) as CareerWorkspaceState;
        return {
          ...parsed,
          interviewEvaluations: parsed.interviewEvaluations ?? {},
        };
      } catch (err: unknown) {
        const code = (err as NodeJS.ErrnoException)?.code;
        if (code !== 'ENOENT') {
          return null;
        }
      }

      // Seamless fallback read from legacy single-file store if present
      try {
        const rawLegacy = await fs.promises.readFile(legacyStoreFile, 'utf-8');
        const legacyMap = JSON.parse(rawLegacy) as Record<string, CareerWorkspaceState>;
        if (legacyMap && Object.hasOwn(legacyMap, sessionId)) {
          const entry = legacyMap[sessionId];
          return {
            ...entry,
            interviewEvaluations: entry.interviewEvaluations ?? {},
          };
        }
      } catch {
        // Ignore missing/invalid legacy file
      }
      return null;
    },

    async set(sessionId: string, state: CareerWorkspaceState): Promise<void> {
      const targetPath = resolveSessionFile(sessionId);
      await enqueue(sessionId, async () => {
        await fs.promises.mkdir(sessionsDir, { recursive: true });
        const tempPath = `${targetPath}.${process.pid}.${Date.now()}.${Math.random()
          .toString(36)
          .slice(2, 8)}.tmp`;
        const payload = JSON.stringify({ ...state, sessionId }, null, 2);
        await fs.promises.writeFile(tempPath, payload, 'utf-8');
        await fs.promises.rename(tempPath, targetPath);
      });
    },

    async delete(sessionId: string): Promise<void> {
      const targetPath = resolveSessionFile(sessionId);
      await enqueue(sessionId, async () => {
        try {
          await fs.promises.unlink(targetPath);
        } catch (err: unknown) {
          if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
            throw err;
          }
        }
      });
    },
  };
}
