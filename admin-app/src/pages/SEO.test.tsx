import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../lib/LocaleContext'
import SEO from './SEO'

const stored: Record<string, string> = { server_url: 'https://admin.example', api_key: 'pw_key' }
const reply = (body: unknown, status = 200) => ({ ok: status < 400, status, text: JSON.stringify(body) })

describe('SEO settings', () => {
  const apiFetch = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('localStorage', { getItem: (key: string) => stored[key] ?? null, setItem: vi.fn() })
    vi.stubGlobal('fetch', vi.fn())
    apiFetch.mockResolvedValue(reply({ site_title: 'Saved title' }))
    window.electronAPI = { apiFetch }
  })

  afterEach(() => {
    cleanup()
    delete window.electronAPI
  })

  it('loads and saves through the Electron bridge', async () => {
    const user = userEvent.setup()
    render(<LocaleProvider><SEO /></LocaleProvider>)

    await screen.findByDisplayValue('Saved title')
    await user.click(screen.getByRole('button', { name: 'Save Settings' }))

    await waitFor(() => expect(apiFetch).toHaveBeenLastCalledWith(
      'https://admin.example/api/settings',
      expect.objectContaining({ method: 'PUT' }),
    ))
    expect(fetch).not.toHaveBeenCalled()
  })
})
