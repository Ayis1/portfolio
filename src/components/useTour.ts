import { useEffect, type RefObject } from 'react'

class Stopped extends Error {}

/**
 * Moves a cursor around a stage and uses what it finds there. It presses and drags the real
 * elements, so the stories behave exactly as they do for a visitor.
 */
export function useTour(
  stage: RefObject<HTMLElement | null>,
  cursor: RefObject<HTMLElement | null>,
  playing: boolean,
) {
  useEffect(() => {
    const box = stage.current
    const pointer = cursor.current
    if (!playing || !box || !pointer) return

    let stopped = false
    let letGo: (() => void) | null = null
    // Nobody using a screen reader asked to hear about this
    const quiet = [...box.querySelectorAll('[aria-live], [role=status]')].map(
      (region) => [region, region.getAttribute('aria-live')] as const,
    )
    quiet.forEach(([region]) => region.setAttribute('aria-live', 'off'))

    const frame = () =>
      new Promise<number>((resolve, reject) =>
        requestAnimationFrame((now) => (stopped ? reject(new Stopped()) : resolve(now))),
      )
    const rest = async (ms: number) => {
      const end = performance.now() + ms
      while ((await frame()) < end);
    }

    // Kept on the element, so a new tour starts where the last one ended
    const at = { x: Number(pointer.dataset.x ?? 60), y: Number(pointer.dataset.y ?? 90) }
    const place = (scale = 1) => {
      pointer.dataset.x = String(at.x)
      pointer.dataset.y = String(at.y)
      pointer.style.transform = `translate(${at.x}px, ${at.y}px) scale(${scale})`
    }
    place()

    const glide = async (x: number, y: number, ms: number, onMove?: () => void) => {
      const from = { ...at }
      const start = performance.now()
      for (let part = 0; part < 1; ) {
        part = Math.min(1, Math.max(0, (await frame()) - start) / ms)
        const eased = part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2
        at.x = from.x + (x - from.x) * eased
        at.y = from.y + (y - from.y) * eased
        place()
        onMove?.()
      }
    }
    const goTo = async (target: Element, side = 0.5) => {
      const area = box.getBoundingClientRect()
      const { left, top, width, height } = target.getBoundingClientRect()
      const x = left - area.left + width * side
      const y = top - area.top + height * 0.6
      await glide(x, y, 420 + Math.hypot(x - at.x, y - at.y) * 1.1)
    }
    const onScreen = (target: Element) => {
      const { top, bottom } = target.getBoundingClientRect()
      return top > 70 && bottom < innerHeight
    }
    const press = async (selector: string, side?: number) => {
      const target = box.querySelector<HTMLElement>(selector)
      if (!target || !onScreen(target)) return false
      await goTo(target, side)
      await rest(140)
      place(0.82)
      await rest(110)
      place()
      target.click()
      return true
    }

    /** Finds its way to one choice in the submenu, wherever the menu was left. */
    const choose = async (item: string, option: number) => {
      const menu = '[data-sample=submenu]'
      if (!box.querySelector(`${menu} [data-level="${item}"]`)) {
        if (!box.querySelector(`${menu} [data-level=""]`)) {
          if (!(await press(`${menu} [data-level] button`, 0.3))) return
          await rest(700)
        }
        if (!(await press(`${menu} [data-item="${item}"]`, 0.6))) return
        await rest(800)
      }
      // The first button in a level is the way back
      await press(`${menu} [data-level="${item}"] button:nth-of-type(${option + 2})`)
      await rest(1300)
    }

    const drag = async (row: number, rows: number) => {
      const handle = box.querySelectorAll('[data-sample=sortable] [data-handle]')[row]
      if (!handle || !onScreen(handle)) return
      await goTo(handle)
      await rest(160)
      const send = (type: string, target: EventTarget) => {
        const area = box.getBoundingClientRect()
        target.dispatchEvent(
          new PointerEvent(type, {
            // Without a view, the event has no idea that the page is scrolled
            view: window,
            bubbles: true,
            cancelable: true,
            isPrimary: true,
            pointerId: 1,
            pointerType: 'mouse',
            button: type === 'pointermove' ? -1 : 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: area.left + at.x,
            clientY: area.top + at.y,
          }),
        )
      }
      // The list follows every mouse move on the page while it is dragged, the visitor's real mouse
      // too, from anywhere. So when that mouse moves, the cursor lets go at once. Only that one move
      // is held back, so it can't pull the row: holding back more would freeze the rest of the page.
      const shield = (e: PointerEvent) => {
        if (!e.isTrusted) return
        e.stopImmediatePropagation()
        letGo?.()
      }
      addEventListener('pointermove', shield, true)
      send('pointerdown', handle)
      letGo = () => {
        letGo = null
        removeEventListener('pointermove', shield, true)
        send('pointerup', window)
      }
      await rest(120)
      await glide(at.x, at.y + rows * 64, 520 + Math.abs(rows) * 260, () => {
        if (letGo) send('pointermove', window)
      })
      await rest(160)
      letGo?.()
      await rest(900)
    }

    /** Takes hold of the slider's thumb and drags it, so the value follows the cursor the whole way. */
    const slide = async (to: number) => {
      const input = box.querySelector<HTMLInputElement>('[data-sample=slider] input[type=range]')
      if (!input || !onScreen(input)) return
      const min = Number(input.min)
      const max = Number(input.max)
      const step = Number(input.step) || 1
      // The middle of the thumb stops half a thumb (24px) short of each end
      const spot = (value: number) => {
        const area = box.getBoundingClientRect()
        const track = input.getBoundingClientRect()
        return {
          x: track.left - area.left + 12 + ((value - min) / (max - min)) * (track.width - 24),
          y: track.top - area.top + track.height / 2,
        }
      }
      const start = spot(Number(input.value))
      await glide(start.x, start.y, 420 + Math.hypot(start.x - at.x, start.y - at.y) * 1.1)
      await rest(140)
      place(0.82)
      await rest(110)
      // React hears about a new value through the input event, the same as from a real drag
      const write = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      const follow = () => {
        const area = box.getBoundingClientRect()
        const track = input.getBoundingClientRect()
        const part = Math.min(1, Math.max(0, (area.left + at.x - track.left - 12) / (track.width - 24)))
        const value = String(min + Math.round((part * (max - min)) / step) * step)
        if (value === input.value) return
        write.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
      const end = spot(to)
      await glide(end.x, end.y, 500 + Math.abs(end.x - start.x) * 4, () => {
        // Still held down while it moves
        place(0.82)
        follow()
      })
      await rest(120)
      place()
      await rest(900)
    }

    const tour = async () => {
      await rest(700)
      for (;;) {
        await press('[data-sample=button] button')
        await rest(1500)
        await slide(48)
        await drag(0, 2)
        await choose('size', 2)
        await choose('language', 0)
        await slide(0)
        await drag(3, -1)
        await choose('theme', 2)
        await slide(20)
        await choose('language', 1)
        await choose('size', 1)
      }
    }
    tour().catch((reason) => {
      if (!(reason instanceof Stopped)) throw reason
    })

    return () => {
      stopped = true
      letGo?.()
      place()
      quiet.forEach(([region, live]) =>
        live === null
          ? region.removeAttribute('aria-live')
          : region.setAttribute('aria-live', live),
      )
    }
  }, [stage, cursor, playing])
}
