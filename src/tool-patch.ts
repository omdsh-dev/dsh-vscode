import { parsePatch, type PatchOperation } from '@deepseek-ai/dsh-fs-patch'

/** Parse the same syntax as the official filesystem tool, without doing I/O. */
export function patchOperations(input: unknown): PatchOperation[] {
  if (typeof input !== 'string') return []
  try { return parsePatch(input) } catch { return [] }
}

export function patchPaths(operations: readonly PatchOperation[]): string[] {
  const paths = new Set<string>()
  for (const op of operations) {
    paths.add(op.path)
    if (op.kind === 'update' && op.moveTo !== undefined) paths.add(op.moveTo)
  }
  return [...paths]
}
