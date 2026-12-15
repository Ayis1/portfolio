import { useId, useState, type DragEvent } from 'react'
import { Button } from '../../tokens/Button/Button'
import { Card } from '../../tokens/Card/Card'
import { Icon } from '../../tokens/Icon/Icon'
import { IconButton } from '../../tokens/IconButton/IconButton'
import { ProgressBar } from '../../tokens/ProgressBar/ProgressBar'
import { StatusBadge } from '../../tokens/StatusBadge/StatusBadge'

export type UploadStatus = 'empty' | 'uploading' | 'done' | 'error'

type Props = {
  status: UploadStatus
  /** From 0 to 100. */
  progress?: number
  fileName?: string
  error?: string
  /** The largest file to accept, in megabytes. */
  maxSize?: number
  disabled?: boolean
  onPick: (file: File) => void
  onRetry: () => void
  onClear: () => void
}

/** Drop a file on it, or use it as an ordinary file field. Sizes are checked before anything is sent. */
export function FileUpload({
  status,
  progress = 0,
  fileName = '',
  error = 'The upload failed.',
  maxSize,
  disabled,
  onPick,
  onRetry,
  onClear,
}: Props) {
  const id = useId()
  const [over, setOver] = useState(false)
  const [tooBig, setTooBig] = useState('')

  const pick = (file?: File) => {
    if (!file) return
    const refuse = maxSize !== undefined && file.size > maxSize * 1024 * 1024
    setTooBig(refuse ? file.name : '')
    if (!refuse) onPick(file)
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    if (!disabled) pick(e.dataTransfer.files[0])
  }

  if (status === 'empty') {
    return (
      <div data-part="upload" className={`w-full max-w-md ${disabled ? 'pointer-events-none opacity-40' : ''}`}>
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
          className={`group relative grid place-items-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition duration-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent ${over ? 'scale-[1.02] border-accent bg-sunken' : 'border-line hover:border-soft hover:bg-sunken/60'}`}
        >
          <span
            className={`grid size-14 place-items-center rounded-2xl transition duration-200 ease-out ${over ? '-translate-y-1.5 bg-accent text-on-accent shadow-lift' : 'bg-sunken group-hover:-translate-y-1 group-hover:bg-raised group-hover:shadow-lift'}`}
          >
            <Icon name="upload" className="size-6" />
          </span>
          <span className="mt-4 text-lg font-medium">
            {over ? 'Let go to add it' : 'Drop a file here'}
          </span>
          <span className="mt-0.5 text-soft">
            or click to choose one{maxSize !== undefined && `, up to ${maxSize} MB`}
          </span>
          <input
            id={id}
            type="file"
            disabled={disabled}
            className="absolute inset-0 cursor-pointer text-[0] opacity-0"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>
        <p role="alert" className="mt-3 text-center text-bad empty:hidden">
          {tooBig && `${tooBig} is larger than ${maxSize} MB. Choose a smaller file.`}
        </p>
      </div>
    )
  }

  const dot = fileName.lastIndexOf('.')
  const type = dot > 0 ? fileName.slice(dot + 1, dot + 5) : 'file'
  const note = { uploading: `${Math.round(progress)}% uploaded`, done: 'Uploaded', error }[status]

  return (
    <Card data-part="upload" className="@container w-full max-w-md p-4">
      <div className="flex items-center gap-4">
        {status === 'uploading' ? (
          <StatusBadge tone="neutral" size="large">
            {type}
          </StatusBadge>
        ) : (
          <StatusBadge tone={status === 'done' ? 'success' : 'error'} size="large" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg leading-tight font-medium" title={fileName}>
            {fileName || 'Untitled'}
          </p>
          <p role="status" className={`mt-0.5 leading-snug tabular-nums ${status === 'error' ? 'text-bad' : 'text-soft'}`}>
            {note}
          </p>
        </div>
        {/* On a narrow card it goes under the bar instead, so the name and the reason keep their room */}
        {status === 'error' && (
          <Button variant="secondary" size="small" className="@max-sm:hidden" onClick={onRetry}>
            Try again
          </Button>
        )}
        <IconButton
          icon={status === 'uploading' ? 'close' : 'trash'}
          label={status === 'uploading' ? 'Cancel the upload' : 'Remove the file'}
          onClick={onClear}
          className="-ml-2"
        />
      </div>
      {/* Folds away when there is nothing left to wait for */}
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ${status === 'done' ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="pt-4">
            <ProgressBar label="Upload" value={progress} tone={status === 'error' ? 'bad' : 'accent'} />
            {status === 'error' && (
              <Button variant="secondary" size="small" fullWidth className="mt-4 @sm:hidden" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}
