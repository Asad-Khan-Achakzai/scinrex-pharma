import { promises as fs } from 'node:fs';
import path from 'node:path';

/** Size in bytes of a file under /public, or `null` if it cannot be read. Build-time only. */
export async function getPublicFileSize(publicPath: string): Promise<number | null> {
  try {
    const stats = await fs.stat(path.join(process.cwd(), 'public', publicPath));
    return stats.size;
  } catch {
    return null;
  }
}
