import { useEffect, useState } from 'react'
import { jsx } from '../../jsx'
import type { Args, Story } from '../../types'
import { LoginForm, type LoginStatus } from './LoginForm'

/** Stands in for a server. Nothing typed here is sent or kept. */
function LoginDemo({ args }: { args: Args }) {
  const [status, setStatus] = useState<LoginStatus>('idle')
  const [error, setError] = useState(String(args.error))
  const [password, setPassword] = useState('')
  const [forgot, setForgot] = useState(false)

  useEffect(() => {
    if (status !== 'loading') return
    const timer = setTimeout(() => {
      const wrong = password === 'wrong'
      setError(wrong ? "That password doesn't match." : '')
      setStatus(wrong ? 'idle' : 'done')
    }, 1200)
    return () => clearTimeout(timer)
  }, [status, password])

  return (
    <div className="grid w-full grid-cols-1 justify-items-center">
      <LoginForm
        title={String(args.title || 'Sign in')}
        status={args.status === 'idle' ? status : (args.status as LoginStatus)}
        error={error}
        remember={Boolean(args.remember)}
        onForgot={args.forgot ? () => setForgot(true) : undefined}
        initialEmail={String(args.email)}
        initialPassword={String(args.password)}
        autoFill={false}
        onSubmit={(login) => {
          setPassword(login.password)
          setError('')
          setStatus('loading')
        }}
        onSignOut={() => setStatus('idle')}
      />
      <p role="status" className="mt-5 text-center text-soft empty:hidden">
        {forgot && 'This is a sample, so no reset link was sent.'}
      </p>
    </div>
  )
}

const loginArgs = {
  title: 'Welcome back',
  status: 'idle',
  remember: true,
  forgot: true,
  email: '',
  password: '',
  error: '',
}

export const loginForm: Story = {
  id: 'login',
  name: 'Login form',
  about:
    'Make up an email and a password, or use "wrong" as the password to see it fail. Nothing is sent anywhere.',
  uses: ['card', 'field', 'switch', 'button', 'badge'],
  controls: [
    { name: 'title', label: 'Title', type: 'text', maxLength: 28 },
    { name: 'status', label: 'Status', type: 'choice', options: ['idle', 'loading', 'done'] },
    { name: 'remember', label: 'Offer to stay signed in', type: 'toggle' },
    { name: 'forgot', label: 'Forgotten password', type: 'toggle' },
  ],
  states: {
    Empty: loginArgs,
    'Filled in': { ...loginArgs, email: 'sam@example.com', password: 'example' },
    'Wrong password': {
      ...loginArgs,
      email: 'sam@example.com',
      password: 'wrong',
      error: "That password doesn't match.",
    },
    'Signing in': {
      ...loginArgs,
      email: 'sam@example.com',
      password: 'example',
      status: 'loading',
    },
    'Signed in': { ...loginArgs, email: 'sam@example.com', status: 'done' },
  },
  render: (a) => <LoginDemo args={a} />,
  code: ({ title, status, remember, forgot, error }) =>
    jsx('LoginForm', {
      title,
      status,
      error,
      remember,
      onForgot: forgot ? '{sendResetLink}' : '',
      onSubmit: '{signIn}',
      onSignOut: '{signOut}',
    }),
}
