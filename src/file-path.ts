import * as fs from 'node:fs'
import * as path from 'node:path'

/** Resolve an existing path to its filesystem identity without guessing case semantics. */
export function comparableFilePath(filePath: string): string {
  const normalized = path.normalize(filePath)
  try {
    return path.normalize(fs.realpathSync.native(normalized))
  } catch {
    // A patch may create or delete the leaf between observations. Resolve
    // existing parents (e.g. /var -> /private/var) but never fold missing names.
    let parent = path.dirname(normalized)
    while (parent !== path.dirname(parent)) {
      try { return path.join(fs.realpathSync.native(parent), path.relative(parent, normalized)) }
      catch { parent = path.dirname(parent) }
    }
    return normalized
  }
}
