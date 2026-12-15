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
      // The list follows every mouse move on the page while it is dragged. Only the cursor's
      // own moves count, so the visitor's real mouse elsewhere can't pull the row away.
      const shield = (e: PointerEvent) => {
        if (e.isTrusted) e.stopImmediatePropagation()
      }
      addEventListener('pointermove', shield, true)
      send('pointerdown', handle)
      letGo = () => {
        letGo = null
        send('pointerup', window)
        removeEventListener('pointermove', shield, true)
      }
      await rest(120)
      await glide(at.x, at.y + rows * 64, 520 + Math.abs(rows) * 260, () =>
        send('pointermove', window),
      )
      await rest(160)
      letGo()
      await rest(900)
    }

    const tour = async () => {
      await rest(700)
      for (;;) {
        await press('[data-sample=button] button')
        await rest(1500)
        await press('[data-sample=rating] input[aria-label^="5 "]')
        await rest(1000)
        await drag(0, 2)
        await choose('size', 2)
        await choose('language', 0)
        await press('[data-sample=rating] input[aria-label^="3 "]')
        await rest(1000)
        await drag(3, -1)
        await choose('theme', 2)
        await press('[data-sample=rating] input[aria-label^="4 "]')
        await rest(900)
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
