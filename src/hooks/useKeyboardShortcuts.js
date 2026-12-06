import { useEffect, useRef } from 'react'

function isEditableTarget(target) {
  if (!target) return false
  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable === true
  )
}

export default function useKeyboardShortcuts(handlers = {}) {
  const ref = useRef(handlers)
  ref.current = handlers

  useEffect(() => {
    const onKeyDown = (event) => {
      const mod = event.ctrlKey || event.metaKey
      const editing = isEditableTarget(event.target)
      const h = ref.current

      if (mod && event.key.toLowerCase() === 's') {
        event.preventDefault()
        h.onSave?.()
        return
      }
      if (mod && event.key.toLowerCase() === 'z') {
        if (editing) return
        event.preventDefault()
        if (event.shiftKey) h.onRedo?.()
        else h.onUndo?.()
        return
      }
      if (mod && event.key.toLowerCase() === 'y') {
        if (editing) return
        event.preventDefault()
        h.onRedo?.()
        return
      }
      if (mod && event.key.toLowerCase() === 'd') {
        if (editing) return
        event.preventDefault()
        h.onDuplicate?.()
        return
      }
      if (editing) return
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        h.onDelete?.()
        return
      }
      if (event.key === 'Escape') {
        h.onEscape?.()
        return
      }
      if (event.key.toLowerCase() === 'v') h.onSelectMode?.()
      if (event.key.toLowerCase() === 'b') h.onBrushMode?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
