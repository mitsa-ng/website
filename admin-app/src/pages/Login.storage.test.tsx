import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../lib/LocaleContext'
import Login from './Login'

const values = new Map<string, string>()
const keysHolding = (secret: string) => [...values].filter(([, value]) => value.includes(secret)).map(([key]) => key)

const submitSetup = async (verifyStatus: number) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: verifyStatus })))
  const user = userEvent.setup()
  render(<LocaleProvider><Login onLogin={vi.fn()} /></LocaleProvider>)
  await user.type(screen.getByLabelText('Server Domain'), 'https://admin.example')
  await user.type(screen.getByLabelText('API Secret'), 'pw_typed_secret')
  await user.click(screen.getByRole('button', { name: 'Connect' }))
}

describe('Login setup storage', () => {
  beforeEach(() => {
    values.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    })
  })
  afterEach(cleanup)

  it('does not keep a secret the server rejected', async () => {
    await submitSetup(401)
    await screen.findByText('Invalid API secret')
    expect(keysHolding('pw_typed_secret')).toEqual([])
  })

  it('stores a verified secret only as the active key and its profile', async () => {
    await submitSetup(200)
    await waitFor(() => expect(values.get('api_key')).toBe('pw_typed_secret'))
    expect(keysHolding('pw_typed_secret').sort()).toEqual(['admin_profiles', 'api_key'])
  })
})
