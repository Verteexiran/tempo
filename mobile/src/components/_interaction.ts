// Shared touch/press interaction state and style helpers used by kit controls.
// Keeps press/focus visual feedback consistent across the UI kit.
import * as React from 'react'
import { ViewStyle } from 'react-native'

export interface InteractionState {
  pressed: boolean
  focused: boolean
}

export interface InteractionStyleArgs {
  disabled?: boolean
  selected?: boolean
  pressed?: boolean
  focused?: boolean
  error?: boolean
}

export function useInteractionState(): {
  state: InteractionState
  bind: Record<string, unknown>
} {
  const [state, setState] = React.useState<InteractionState>({ pressed: false, focused: false })

  const bind = {
    onPressIn: () => setState((s) => ({ ...s, pressed: true })),
    onPressOut: () => setState((s) => ({ ...s, pressed: false })),
    onFocusIn: () => setState((s) => ({ ...s, focused: true })),
    onFocusOut: () => setState((s) => ({ ...s, focused: false })),
  }

  return { state, bind }
}

export function interactionStyles(args: InteractionStyleArgs): ViewStyle[] {
  const { disabled, pressed, focused, error } = args
  const styles: ViewStyle[] = []

  if (disabled) {
    styles.push({ opacity: 0.5 })
  }
  if (pressed) {
    styles.push({ opacity: 0.7 })
  }
  if (focused) {
    styles.push({ borderWidth: 2 })
  }
  if (error) {
    styles.push({ borderColor: undefined })
  }

  return styles
}
