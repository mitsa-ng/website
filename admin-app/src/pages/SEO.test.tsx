import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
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
    vi.useRealTimers()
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

  it('keeps unsaved edits while the page stays open', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<LocaleProvider><SEO /></LocaleProvider>)

    const title = await screen.findByDisplayValue('Saved title')
    await user.clear(title)
    await user.type(title, 'Draft title')
    apiFetch.mockResolvedValue(reply({ site_title: 'Server title' }))
    await act(() => vi.advanceTimersByTimeAsync(15_000))

    expect(title).toHaveProperty('value', 'Draft title')
  })

  it('shows a retryable error instead of an editable form when loading fails', async () => {
    const user = userEvent.setup()
    apiFetch.mockResolvedValueOnce(reply({ error: 'down' }, 500))
    render(<LocaleProvider><SEO /></LocaleProvider>)

    expect((await screen.findByRole('alert')).textContent).toMatch(/could not load/i)
    expect(screen.queryByRole('button', { name: 'Save Settings' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await screen.findByDisplayValue('Saved title')
  })
})
