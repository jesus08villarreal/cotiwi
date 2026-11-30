"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

type EmptyDraftEditorContextValue = {
  emptyDraftId: string | null
  setEmptyDraftEditor: (id: string | null) => void
}

const EmptyDraftEditorContext = createContext<EmptyDraftEditorContextValue>({
  emptyDraftId: null,
  setEmptyDraftEditor: () => {},
})

export function EmptyDraftEditorProvider({ children }: { children: ReactNode }) {
  const [emptyDraftId, setEmptyDraftId] = useState<string | null>(null)
  const setEmptyDraftEditor = useCallback((id: string | null) => {
    setEmptyDraftId(id)
  }, [])
  const value = useMemo(
    () => ({ emptyDraftId, setEmptyDraftEditor }),
    [emptyDraftId, setEmptyDraftEditor]
  )
  return (
    <EmptyDraftEditorContext.Provider value={value}>{children}</EmptyDraftEditorContext.Provider>
  )
}

export function useEmptyDraftEditor() {
  return useContext(EmptyDraftEditorContext)
}

export function useRegisterEmptyDraftEditor(id: string, empty: boolean) {
  const { setEmptyDraftEditor } = useEmptyDraftEditor()
  useEffect(() => {
    setEmptyDraftEditor(empty ? id : null)
    return () => setEmptyDraftEditor(null)
  }, [empty, id, setEmptyDraftEditor])
}
