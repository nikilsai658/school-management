import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type DialogSize = 'small' | 'medium' | 'large'
type DialogTone = 'default' | 'danger'

interface DialogProps {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  size?: DialogSize
  tone?: DialogTone
}

export default function Dialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  size = 'medium',
  tone = 'default',
}: DialogProps) {
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className={`dialog dialog-${size} dialog-${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
      >
        <header className="dialog-header">
          <div className="dialog-heading">
            <span className={`dialog-accent dialog-accent-${tone}`} />
            <div>
              <h2 id={titleId}>{title}</h2>
              {description && <p id={descriptionId}>{description}</p>}
            </div>
          </div>
          <button type="button" className="dialog-close" aria-label="Close dialog" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="dialog-body">{children}</div>

        {footer && <footer className="dialog-footer">{footer}</footer>}
      </section>
    </div>,
    document.body,
  )
}
