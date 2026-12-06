import { create } from 'zustand'

let counter = 0
const timers = new Map()

export const useToastStore = create((set, get) => ({
  toasts: [],
  add: (toast) => {
    counter += 1
    const id = toast.id || `toast_${counter}`
    const duration = toast.duration ?? 3800
    set((state) => ({
      toasts: [...state.toasts.filter((t) => t.id !== id), { ...toast, id }].slice(-4),
    }))
    if (duration > 0) {
      const timer = setTimeout(() => get().remove(id), duration)
      timers.set(id, timer)
    }
    return id
  },
  remove: (id) => {
    const timer = timers.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.delete(id)
    }
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
  },
}))

export const toast = {
  success(title, description) {
    useToastStore.getState().add({ type: 'success', title, description })
  },
  error(title, description) {
    useToastStore.getState().add({ type: 'error', title, description, duration: 5200 })
  },
  info(title, description) {
    useToastStore.getState().add({ type: 'info', title, description })
  },
}
