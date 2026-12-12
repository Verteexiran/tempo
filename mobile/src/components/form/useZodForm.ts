import { useMemo } from 'react'
import {
  useForm,
  type DefaultValues,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type ResolverResult,
  type UseFormReturn,
} from 'react-hook-form'

interface SchemaIssue {
  path: ReadonlyArray<PropertyKey>
  message: string
  code: string
}

export interface SchemaLike<T> {
  safeParse(
    data: unknown,
  ): { success: true; data: T } | { success: false; error: { issues: ReadonlyArray<SchemaIssue> } }
}

interface FieldIssue {
  type: string
  message: string
}

function setIssue(target: Record<string, unknown>, path: string[], issue: FieldIssue): void {
  let cursor = target
  for (let i = 0; i < path.length - 1; i += 1) {
    const key = path[i]
    if (key === undefined) return
    const next = cursor[key]
    if (typeof next === 'object' && next !== null) {
      cursor = next as Record<string, unknown>
    } else {
      const created: Record<string, unknown> = {}
      cursor[key] = created
      cursor = created
    }
  }
  const last = path[path.length - 1]
  if (last !== undefined && cursor[last] === undefined) cursor[last] = issue
}

export function createZodResolver<TValues extends FieldValues>(
  schema: SchemaLike<TValues>,
): Resolver<TValues> {
  return async (values): Promise<ResolverResult<TValues>> => {
    const parsed = schema.safeParse(values)
    if (parsed.success) return { values: parsed.data, errors: {} }
    const errors: Record<string, unknown> = {}
    for (const issue of parsed.error.issues) {
      const path = issue.path.length > 0 ? issue.path.map((part) => String(part)) : ['root']
      setIssue(errors, path, { type: issue.code, message: issue.message })
    }
    return { values: {}, errors: errors as FieldErrors<TValues> }
  }
}

export function useZodForm<TValues extends FieldValues>(
  schema: SchemaLike<TValues>,
  defaultValues: DefaultValues<TValues>,
): UseFormReturn<TValues> {
  const resolver = useMemo(() => createZodResolver(schema), [schema])
  return useForm<TValues>({ resolver, defaultValues })
}
