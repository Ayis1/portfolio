import { Toasts } from '../storybook/components/Toasts/Toasts'
import { actOnToast, dismissToast, useToasts } from '../toast'

/** Where toasts from anywhere on the site show: just under the header, at its right end. */
export function ToastHost() {
  const toasts = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[5.25rem] z-47">
      <div className="mx-auto flex w-[min(100%-2.5rem,83rem)] justify-end md:w-[min(100%-5rem,83rem)]">
        <div className="pointer-events-auto w-full max-w-sm">
          <Toasts toasts={toasts} onDismiss={dismissToast} onAction={actOnToast} />
        </div>
      </div>
    </div>
  )
}
