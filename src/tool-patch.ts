import { applyHunks, parsePatch, type PatchOperation } from '@deepseek-ai/dsh-fs-patch'
import { normalizeDiffText } from './tool-diff.js'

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

/** Derive a candidate, never a disk write. Revert must also check the actual result. */
export function patchedText(op: PatchOperation, before: string | undefined): string | undefined {
  if (op.kind === 'add') return op.content
  if (op.kind !== 'update' || before === undefined || before.startsWith('\uFEFF')) return undefined
  const result = applyHunks(normalizeDiffText(before), op.hunks)
  if (!result.ok) return undefined
  const sample = before.slice(0, 4096)
  const crlf = sample.split('\r\n').length - 1
  return crlf > sample.split('\n').length - 1 - crlf ? result.after.replaceAll('\n', '\r\n') : result.after
}

/** A stopped batch commits a prefix. Later steps are failed, unknown or skipped. */
export function completedPatchCount(text: string, count: number): number {
  const match = /^Patch stopped after (\d+) of (\d+) operations\.(?:\n|$)/.exec(text)
  return match && Number(match[2]) === count && Number(match[1]) <= count ? Number(match[1]) : 0
}
