// Toast/StatusBanner system.
//
// Contract: toasts are only triggered from *confirmed* outcomes — never from
// pending or in-flight operations. A toast announces a result the backend /
// native layer has already confirmed (saved, sent, deleted, ...). Use
// `StatusBanner` to render the current toasts.
import { create } from 'zustand'

export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface Toast {
  id: string
  type: ToastType
  message: string
  durationMs?: number
}

interface ToastState {
  toasts: Toast[]
  show: (toast: Omit<Toast, 'id'>) => void
  dismiss: (id: string) => void
  dismissAll: () => void
}

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  show: (toast) => {
    const id = generateId()
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }))
    // Auto-dismiss after the provided duration (default 4s).
    const duration = toast.durationMs ?? 4000
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, duration)
  },
  dismiss: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
  },
  dismissAll: () => {
    set({ toasts: [] })
  },
}))

export function useToast() {
  return useToastStore((state) => ({
    toasts: state.toasts,
    show: state.show,
    dismiss: state.dismiss,
    dismissAll: state.dismissAll,
  }))
}
