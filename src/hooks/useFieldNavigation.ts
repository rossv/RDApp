import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'

export const autoAdvanceDelay = 1000

export function useFieldNavigation<Key extends string>(
  order: readonly Key[],
  autoAdvance: boolean,
) {
  const elements = useRef(new Map<Key, HTMLElement>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function cancel() {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }

  useEffect(() => {
    window.addEventListener('blur', cancel)
    return () => {
      cancel()
      window.removeEventListener('blur', cancel)
    }
  }, [autoAdvance])

  function focus(key: Key) {
    cancel()
    const element = elements.current.get(key)
    if (!element || element.hasAttribute('disabled') || !element.getClientRects().length) return
    element.focus()
    if (element instanceof HTMLInputElement) element.select()
  }

  function next(key: Key, backwards = false) {
    const index = order.indexOf(key) + (backwards ? -1 : 1)
    const destination = order[index]
    if (destination) focus(destination)
  }

  function queue(key: Key, valid: boolean) {
    cancel()
    if (!autoAdvance || !valid) return
    const element = elements.current.get(key)
    timer.current = setTimeout(() => {
      // A click, Tab, view change, or window switch must not steal focus back.
      if (document.activeElement === element) next(key)
    }, autoAdvanceDelay)
  }

  function onKeyDown(event: KeyboardEvent, key: Key, valid: boolean) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey)
      return
    if (event.target instanceof HTMLSelectElement && !(event.target as HTMLSelectElement).value)
      return
    event.preventDefault()
    cancel()
    if (event.shiftKey || valid) next(key, event.shiftKey)
  }

  return {
    cancel,
    focus,
    next,
    queue,
    onKeyDown,
    register: (key: Key) => (element: HTMLElement | null) => {
      if (element) elements.current.set(key, element)
      else elements.current.delete(key)
    },
  }
}
