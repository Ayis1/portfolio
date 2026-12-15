import { useRef, useState, type FormEvent } from 'react'
import { Button } from '../../tokens/Button/Button'
import { Card } from '../../tokens/Card/Card'
import { StatusBadge } from '../../tokens/StatusBadge/StatusBadge'
import { Switch } from '../../tokens/Switch/Switch'
import { TextField } from '../../tokens/TextField/TextField'

export type LoginStatus = 'idle' | 'loading' | 'done'
export type Login = { email: string; password: string; remember: boolean }

type Props = {
  onSubmit: (login: Login) => void
  onSignOut: () => void
  onForgot?: () => void
  title?: string
  status?: LoginStatus
  /** What the server said, shown with the password. */
  error?: string
  initialEmail?: string
  initialPassword?: string
  /** Offers to keep the visitor signed in. */
  remember?: boolean
  /** Turn off for demos, so browsers don't offer to save anything. */
  autoFill?: boolean
}

type Problems = { email?: string; password?: string }

/** Checks the fields when it is sent, then again on every change until they are right. */
export function LoginForm({
  onSubmit,
  onSignOut,
  onForgot,
  title = 'Sign in',
  status = 'idle',
  error,
  initialEmail = '',
  initialPassword = '',
  remember: canRemember,
  autoFill = true,
}: Props) {
  const form = useRef<HTMLFormElement>(null)
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState(initialPassword)
  const [remember, setRemember] = useState(true)
  const [tried, setTried] = useState(false)
  // The server's answer is about what was sent, so it goes away when that changes
  const [edited, setEdited] = useState(false)

  const problems: Problems = {}
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    problems.email = email ? 'That email looks incomplete.' : 'Enter your email.'
  }
  if (!password) problems.password = 'Enter your password.'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (status !== 'idle') return
    setTried(true)
    setEdited(false)
    if (!problems.email && !problems.password) return onSubmit({ email, password, remember })
    form.current
      ?.querySelector<HTMLInputElement>(problems.email ? '[name=email]' : '[name=password]')
      ?.focus()
  }

  if (status === 'done') {
    return (
      <Card
        data-part="login"
        role="status"
        tone="raised"
        className="grid w-full max-w-sm justify-items-center p-6 text-center sm:p-7"
      >
        <StatusBadge tone="success" size="large" />
        <p className="mt-4 text-2xl font-semibold tracking-tight">You're signed in</p>
        <p className="mt-1 mb-6 max-w-full truncate text-soft">{email}</p>
        <Button variant="secondary" onClick={onSignOut}>
          Sign out
        </Button>
      </Card>
    )
  }

  return (
    <Card
      as="form"
      data-part="login"
      ref={form}
      noValidate
      onSubmit={submit}
      tone="raised"
      className="w-full max-w-sm space-y-5 p-6 sm:p-7"
    >
      <p className="text-2xl font-semibold tracking-tight">{title}</p>
      <TextField
        label="Email"
        type="email"
        name="email"
        icon="mail"
        autoComplete={autoFill ? 'username' : 'off'}
        placeholder="you@example.com"
        value={email}
        onChange={(text) => {
          setEmail(text)
          setEdited(true)
        }}
        error={tried ? problems.email : undefined}
      />
      <TextField
        label="Password"
        type="password"
        name="password"
        icon="lock"
        placeholder="Your password"
        autoComplete={autoFill ? 'current-password' : 'one-time-code'}
        value={password}
        onChange={(text) => {
          setPassword(text)
          setEdited(true)
        }}
        error={(tried && problems.password) || (edited ? undefined : error)}
      />
      {canRemember && (
        <Switch size="small" label="Keep me signed in" checked={remember} onChange={setRemember} />
      )}
      <div className="space-y-2 pt-1">
        <Button type="submit" status={status} fullWidth>
          Sign in
        </Button>
        {onForgot && (
          <Button variant="quiet" size="small" fullWidth onClick={onForgot}>
            Forgot your password?
          </Button>
        )}
      </div>
    </Card>
  )
}
