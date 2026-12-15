import { useEffect, useRef } from 'react'
import { jsx } from '../../jsx'
import type { Args, SetArg, Story } from '../../types'
import { FileUpload, type UploadStatus } from './FileUpload'

/** Pretends to upload. The chosen file never leaves the browser. */
function FileUploadDemo({ args, set }: { args: Args; set: SetArg }) {
  const progress = Number(args.progress)
  const sending = useRef(false)
  useEffect(() => {
    if (!sending.current || args.status !== 'uploading') return
    const timer = setTimeout(() => {
      if (progress >= 100) {
        sending.current = false
        set('status', 'done')
      } else set('progress', Math.min(100, progress + 6))
    }, 110)
    return () => clearTimeout(timer)
  })
  const send = () => {
    sending.current = true
    set('progress', 0)
    set('status', 'uploading')
  }
  return (
    <FileUpload
      status={args.status as UploadStatus}
      progress={progress}
      fileName={String(args.fileName)}
      error="The connection dropped."
      maxSize={Number(args.maxSize)}
      disabled={Boolean(args.disabled)}
      onPick={(file) => {
        set('fileName', file.name)
        send()
      }}
      onRetry={send}
      onClear={() => {
        sending.current = false
        set('status', 'empty')
      }}
    />
  )
}

const base = { status: 'empty', progress: 0, fileName: '', maxSize: 25, disabled: false }
const file = 'holiday-photos.zip'

export const fileUpload: Story = {
  id: 'upload',
  name: 'File upload',
  about: 'Drop a file on it, or click. The upload is simulated, so nothing leaves your browser.',
  uses: ['card', 'icon', 'badge', 'progress', 'button', 'icon-button'],
  controls: [
    {
      name: 'status',
      label: 'Status',
      type: 'choice',
      options: ['empty', 'uploading', 'done', 'error'],
    },
    { name: 'progress', label: 'Progress', type: 'range', min: 0, max: 100, unit: '%', when: (a) => a.status === 'uploading' },
    { name: 'maxSize', label: 'Largest file', type: 'range', min: 1, max: 100, unit: ' MB', when: (a) => a.status === 'empty' },
    { name: 'fileName', label: 'File name', type: 'text', maxLength: 60, when: (a) => a.status !== 'empty' },
    { name: 'disabled', label: 'Disabled', type: 'toggle', when: (a) => a.status === 'empty' },
  ],
  states: {
    Empty: base,
    Uploading: { ...base, status: 'uploading', progress: 64, fileName: file },
    Done: { ...base, status: 'done', progress: 100, fileName: file },
    Error: { ...base, status: 'error', progress: 38, fileName: file },
  },
  render: (a, set) => <FileUploadDemo args={a} set={set} />,
  code: (a) => jsx('FileUpload', a),
}
