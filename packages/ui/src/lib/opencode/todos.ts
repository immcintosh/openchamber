import React from "react"
import { z } from "zod"
import { captureRuntimeInstance, getRuntimeKey } from "@/lib/runtime-switch"

import { opencodeClient } from "./client"

const TodoRpc = {
  id: "todo",
  methods: {
    list: {
      input: {
        type: "object",
        properties: { sessionID: { type: "string" } },
        required: ["sessionID"],
      },
      output: {
        type: "object",
        properties: { revision: { type: "number" }, todos: { type: "array" } },
        required: ["revision", "todos"],
      },
    },
  },
  events: {
    changed: {
      schema: {
        type: "object",
        properties: { sessionID: { type: "string" }, revision: { type: "number" } },
        required: ["sessionID", "revision"],
      },
    },
  },
} as const

const todoSchema = z.object({
  id: z.string(),
  content: z.string(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
  priority: z.enum(["high", "medium", "low"]).nullable().catch(null),
  position: z.number(),
})

const listSchema = z.object({
  revision: z.number(),
  todos: z.array(todoSchema),
})

const changedSchema = z.object({
  sessionID: z.string(),
  revision: z.number(),
})

export type SessionTodo = z.infer<typeof todoSchema>

export type SessionTodosState =
  | { kind: "loading" }
  | { kind: "unavailable" }
  | { kind: "ready"; revision: number; todos: readonly SessionTodo[] }

const LOADING: SessionTodosState = { kind: "loading" }

export function useSessionTodos(sessionId: string | null, directory: string | null): SessionTodosState {
  const scope = JSON.stringify([getRuntimeKey(), directory, sessionId])
  const [state, setState] = React.useState<{ scope: string; result: SessionTodosState }>()

  React.useEffect(() => {
    if (!sessionId || !directory) return

    const client = opencodeClient.getScopedSdkClient(directory).rpc(TodoRpc)
    const abort = new AbortController()
    const isCurrentRuntime = captureRuntimeInstance()
    const isCurrent = () => !abort.signal.aborted && isCurrentRuntime()

    const read = async () => {
      try {
        const parsed = listSchema.parse(await client.list({ sessionID: sessionId }, { signal: abort.signal }))
        if (!isCurrent()) return
        setState((previous) =>
          previous?.scope === scope && previous.result.kind === "ready" && previous.result.revision > parsed.revision
            ? previous
            : { scope, result: { kind: "ready", revision: parsed.revision, todos: [...parsed.todos].sort((a, b) => a.position - b.position) } },
        )
      } catch {
        if (!isCurrent()) return
        setState((previous) => (previous?.scope === scope && previous.result.kind === "ready" ? previous : { scope, result: { kind: "unavailable" } }))
      }
    }

    const stop = client.events.on(
      "changed",
      (event) => {
        const changed = changedSchema.safeParse(event.data)
        if (!isCurrent() || !changed.success || changed.data.sessionID !== sessionId) return
        void read()
      },
      { signal: abort.signal },
    )
    void read()

    return () => {
      abort.abort()
      stop()
    }
  }, [sessionId, directory, scope])

  return state?.scope === scope ? state.result : LOADING
}
