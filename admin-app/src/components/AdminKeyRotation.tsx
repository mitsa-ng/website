import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { rotateAdminApiKey, verifyRotatedApiKey } from '../lib/api'
import { useLocale } from '../lib/LocaleContext'

export interface AdminKeyRotationProps {
  serverUrl: string
  onVerified: (rawKey: string) => Promise<void> | void
  onClose: () => void
}

type RotationStatus = 'idle' | 'retry' | 'error'

export default function AdminKeyRotation({ serverUrl, onVerified, onClose }: AdminKeyRotationProps) {
  const { t } = useLocale()
  const [initToken, setInitToken] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<RotationStatus>('idle')
  const candidateRef = useRef<string | null>(null)
  const rotationServerUrlRef = useRef<string | null>(null)
  const inFlightRef = useRef(false)
  const mountedRef = useRef(true)
  const operationGenerationRef = useRef(0)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const tokenInputRef = useRef<HTMLInputElement>(null)
  const retryButtonRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const clearCandidate = () => {
    candidateRef.current = null
    rotationServerUrlRef.current = null
  }

  const isCurrentOperation = (generation: number) => (
    mountedRef.current && operationGenerationRef.current === generation
  )

  const handleClose = () => {
    if (inFlightRef.current) return
    operationGenerationRef.current += 1
    clearCandidate()
    setInitToken('')
    onCloseRef.current()
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      operationGenerationRef.current += 1
      candidateRef.current = null
      rotationServerUrlRef.current = null
      inFlightRef.current = false
    }
  }, [])

  // Layout cleanup runs before React detaches the dialog, so close() still returns focus to the opener.
  useLayoutEffect(() => {
    const dialog = dialogRef.current!
    dialog.showModal()
    tokenInputRef.current?.focus()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    if (status === 'retry' && !submitting) retryButtonRef.current?.focus()
  }, [status, submitting])

  useEffect(() => {
    if (submitting) dialogRef.current?.focus()
  }, [submitting])

  const persistVerifiedCandidate = async (candidate: string, generation: number) => {
    if (!isCurrentOperation(generation)) return
    try {
      await onVerified(candidate)
      if (!isCurrentOperation(generation)) return
      clearCandidate()
      onCloseRef.current()
    } catch {
      if (!isCurrentOperation(generation)) return
      setStatus('retry')
    }
  }

  const handleRotate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (inFlightRef.current || !initToken.trim()) return

    const generation = operationGenerationRef.current + 1
    operationGenerationRef.current = generation
    inFlightRef.current = true
    setSubmitting(true)
    setStatus('idle')
    try {
      rotationServerUrlRef.current = serverUrl
      let candidate: string
      try {
        candidate = await rotateAdminApiKey(rotationServerUrlRef.current, initToken)
      } finally {
        if (isCurrentOperation(generation)) setInitToken('')
      }
      if (!isCurrentOperation(generation)) return
      candidateRef.current = candidate
      const verification = await verifyRotatedApiKey(candidate, rotationServerUrlRef.current)
      if (!isCurrentOperation(generation)) return
      if (verification === 'verified') {
        await persistVerifiedCandidate(candidate, generation)
        if (!isCurrentOperation(generation)) return
      } else if (verification === 'unreachable') {
        setStatus('retry')
      } else {
        clearCandidate()
        setStatus('error')
      }
    } catch {
      if (!isCurrentOperation(generation)) return
      clearCandidate()
      setStatus('error')
    } finally {
      if (isCurrentOperation(generation)) {
        inFlightRef.current = false
        setSubmitting(false)
      }
    }
  }

  const handleRetry = async () => {
    const candidate = candidateRef.current
    const rotationServerUrl = rotationServerUrlRef.current
    if (inFlightRef.current || !candidate || !rotationServerUrl) return

    const generation = operationGenerationRef.current + 1
    operationGenerationRef.current = generation
    inFlightRef.current = true
    setSubmitting(true)
    try {
      const verification = await verifyRotatedApiKey(candidate, rotationServerUrl)
      if (!isCurrentOperation(generation)) return
      if (verification === 'verified') {
        await persistVerifiedCandidate(candidate, generation)
        if (!isCurrentOperation(generation)) return
      } else if (verification === 'rejected') {
        clearCandidate()
        setStatus('error')
      }
    } catch {
      if (!isCurrentOperation(generation)) return
      clearCandidate()
      setStatus('error')
    } finally {
      if (isCurrentOperation(generation)) {
        inFlightRef.current = false
        setSubmitting(false)
      }
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="admin-key-rotation-title"
      tabIndex={-1}
      // Chromium force-closes on a repeated Escape when only cancel is prevented, so stop the keydown instead.
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        handleClose()
      }}
      onClick={event => { if (event.target === event.currentTarget) handleClose() }}
    >
        <div className="modal-header">
          <h3 id="admin-key-rotation-title">{t.rotation.title}</h3>
          <button className="modal-close" type="button" onClick={handleClose} disabled={submitting} aria-label={t.rotation.close} style={{ minHeight: 44, minWidth: 44 }}>&times;</button>
        </div>
        <div className="modal-body">
          {status === 'retry' ? (
            <>
              <p className="form-error" role="status">{t.rotation.unreachable}</p>
              <button ref={retryButtonRef} className="btn btn-primary btn-block" type="button" onClick={handleRetry} disabled={submitting} style={{ minHeight: 44 }}>
                {t.rotation.retry}
              </button>
            </>
          ) : (
            <form onSubmit={handleRotate}>
              <div className="form-group">
                <label htmlFor="admin-init-token">{t.rotation.initToken}</label>
                <input
                  id="admin-init-token"
                  ref={tokenInputRef}
                  type="password"
                  value={initToken}
                  onChange={event => setInitToken(event.target.value)}
                  autoComplete="off"
                  required
                  disabled={submitting}
                  style={{ minHeight: 44 }}
                />
              </div>
              {status === 'error' ? <p className="form-error" role="alert">{t.rotation.failed}</p> : null}
              <button className="btn btn-primary btn-block" type="submit" disabled={submitting || !initToken.trim()} style={{ minHeight: 44 }}>
                {t.rotation.rotate}
              </button>
            </form>
          )}
          <button className="btn btn-text btn-block" type="button" onClick={handleClose} disabled={submitting} style={{ marginTop: 12, minHeight: 44 }}>
            {t.rotation.close}
          </button>
        </div>
    </dialog>
  )
}
