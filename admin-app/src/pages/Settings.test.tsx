import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../lib/LocaleContext'
import Settings from './Settings'
import * as api from '../lib/api'

vi.mock('../lib/api', () => ({
  apiGetRaw: vi.fn(() => Promise.resolve({})),
  apiPutRaw: vi.fn(() => Promise.resolve()),
  getActiveProfileId: vi.fn(() => null),
  getApiKey: vi.fn(() => Promise.resolve(localStorage.getItem('api_key'))),
  getProfiles: vi.fn(() => []),
  getServerUrl: vi.fn(() => Promise.resolve('https://admin.example')),
  rotateAdminApiKey: vi.fn(),
  saveProfiles: vi.fn(),
  setApiKey: vi.fn((key: string) => {
    localStorage.setItem('api_key', key)
    return Promise.resolve()
  }),
  setServerUrl: vi.fn(() => Promise.resolve()),
  verifyRotatedApiKey: vi.fn(),
}))

describe('Settings rotation', () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    values.clear()
    vi.stubGlobal('localStorage', storage)
    storage.setItem('api_key', 'pw_old_checksum')
    vi.mocked(api.rotateAdminApiKey).mockResolvedValue('pw_new_checksum')
  })

  afterEach(cleanup)

  it('keeps the rendered and stored key until the new key is verified', async () => {
    const user = userEvent.setup()
    let resolveVerification: (value: 'verified') => void = () => undefined
    vi.mocked(api.verifyRotatedApiKey).mockReturnValueOnce(new Promise(resolve => {
      resolveVerification = resolve
    }))

    render(<LocaleProvider><Settings /></LocaleProvider>)
    const keyInput = await screen.findByLabelText('API Key') as HTMLInputElement
    expect(keyInput.value).toBe('pw_old_checksum')
    await user.click(screen.getByRole('button', { name: 'Regenerate Key' }))
    await user.type(screen.getByLabelText('Admin init token'), 'typed-token')
    await user.click(screen.getByRole('button', { name: 'Rotate admin key' }))

    expect(keyInput.value).toBe('pw_old_checksum')
    expect(localStorage.getItem('api_key')).toBe('pw_old_checksum')

    resolveVerification('verified')
    await waitFor(() => expect(keyInput.value).toBe('pw_new_checksum'))
    expect(localStorage.getItem('api_key')).toBe('pw_new_checksum')
  })

  it('submits one rotation request while a request is pending', async () => {
    const user = userEvent.setup()
    let resolveRotation: (value: string) => void = () => undefined
    vi.mocked(api.rotateAdminApiKey).mockReturnValueOnce(new Promise(resolve => {
      resolveRotation = resolve
    }))

    render(<LocaleProvider><Settings /></LocaleProvider>)
    await screen.findByLabelText('API Key')
    await user.click(screen.getByRole('button', { name: 'Regenerate Key' }))
    await user.type(screen.getByLabelText('Admin init token'), 'typed-token')
    const rotateButton = screen.getByRole('button', { name: 'Rotate admin key' })
    await user.click(rotateButton)
    await user.click(rotateButton)

    expect(api.rotateAdminApiKey).toHaveBeenCalledTimes(1)
    resolveRotation('pw_new_checksum')
  })

  it('updates the profile selected when rotation opened, not a later active profile', async () => {
    const user = userEvent.setup()
    const profiles = [
      { id: 'profile-a', name: 'A', serverUrl: 'https://admin.example', apiKey: 'pw_old_checksum' },
      { id: 'profile-b', name: 'B', serverUrl: 'https://other.example', apiKey: 'pw_other_checksum' },
    ]
    let resolveVerification: (value: 'verified') => void = () => undefined
    vi.mocked(api.getActiveProfileId).mockReturnValue('profile-a')
    vi.mocked(api.getProfiles).mockReturnValue(profiles)
    vi.mocked(api.verifyRotatedApiKey).mockReturnValueOnce(new Promise(resolve => {
      resolveVerification = resolve
    }))

    render(<LocaleProvider><Settings /></LocaleProvider>)
    await screen.findByLabelText('API Key')
    await user.click(screen.getByRole('button', { name: 'Regenerate Key' }))
    await user.type(screen.getByLabelText('Admin init token'), 'typed-token')
    await user.click(screen.getByRole('button', { name: 'Rotate admin key' }))
    vi.mocked(api.getActiveProfileId).mockReturnValue('profile-b')

    resolveVerification('verified')
    await waitFor(() => expect(api.saveProfiles).toHaveBeenCalled())
    expect(api.saveProfiles).toHaveBeenLastCalledWith([
      { ...profiles[0], apiKey: 'pw_new_checksum' },
      profiles[1],
    ])
  })

  it('uses a 44px touch target for the rotation entry', async () => {
    render(<LocaleProvider><Settings /></LocaleProvider>)

    const rotationEntry = await screen.findByRole('button', { name: 'Regenerate Key' })
    expect(getComputedStyle(rotationEntry).minHeight).toBe('44px')
  })
})

describe('Settings site data', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn() })
  })

  afterEach(cleanup)

  it('shows a retryable error instead of empty site fields when loading fails', async () => {
    const user = userEvent.setup()
    vi.mocked(api.apiGetRaw)
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce({ contact_email: 'owner@example.com' })
    render(<LocaleProvider><Settings /></LocaleProvider>)

    await screen.findByRole('alert')
    expect(screen.queryByText('Contact Email')).toBeNull()
    expect(screen.getByLabelText('API Key')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await screen.findByDisplayValue('owner@example.com')
  })

  it('offers no signature method and saves hash over a stored signature value', async () => {
    const user = userEvent.setup()
    vi.mocked(api.apiGetRaw).mockResolvedValueOnce({ fingerprint_enabled: true, fingerprint_method: 'signature' })
    render(<LocaleProvider><Settings /></LocaleProvider>)

    const card = (await screen.findByText('Content Fingerprint')).closest('.card-form') as HTMLElement
    expect(within(card).queryAllByText(/signature/i)).toHaveLength(0)
    await user.click(within(card).getByRole('button', { name: 'Save' }))

    expect(api.apiPutRaw).toHaveBeenCalledWith('/api/settings', expect.objectContaining({ fingerprint_method: 'hash' }))
  })

  it('saves banner framing set with the sliders and fills defaults for older content', async () => {
    const user = userEvent.setup()
    vi.mocked(api.apiGetRaw).mockResolvedValueOnce({ about_content: { heroBgImage: 'https://img.example/banner.png' } })
    render(<LocaleProvider><Settings /></LocaleProvider>)

    const card = (await screen.findByText('About Page')).closest('.card-form') as HTMLElement
    fireEvent.change(within(card).getByLabelText(/Zoom \(crop\)/), { target: { value: '150' } })
    fireEvent.change(within(card).getByLabelText(/Veil opacity/), { target: { value: '40' } })
    await user.click(within(card).getByRole('button', { name: 'Save' }))

    expect(api.apiPutRaw).toHaveBeenCalledWith('/api/settings', expect.objectContaining({
      about_content: expect.objectContaining({ heroBgZoom: 150, heroVeil: 40, heroBgPosX: 50, heroBgPosY: 50 }),
    }))
  })

  it('names each stat input by its column and removes only the chosen row', async () => {
    const user = userEvent.setup()
    const kept = { id: 's2', num: '6', labelZh: '進行中專案', labelEn: 'Ongoing projects' }
    vi.mocked(api.apiGetRaw).mockResolvedValueOnce({ about_content: { stats: [
      { id: 's1', num: '3', labelZh: '年以上工作經驗', labelEn: 'Year Experience' }, kept,
    ] } })
    render(<LocaleProvider><Settings /></LocaleProvider>)

    const card = (await screen.findByText('About Page')).closest('.card-form') as HTMLElement
    const values = (name: string) => within(card).getAllByLabelText(name).map(i => (i as HTMLInputElement).value)
    expect(values('Number')).toEqual(['3', '6'])
    expect(values('Label (en)')).toEqual(['Year Experience', 'Ongoing projects'])

    await user.click(within(card).getAllByRole('button', { name: 'Remove' })[0])
    expect(values('Label (zh)')).toEqual(['進行中專案'])
    await user.click(within(card).getByRole('button', { name: 'Save' }))

    expect(api.apiPutRaw).toHaveBeenCalledWith('/api/settings', expect.objectContaining({
      about_content: expect.objectContaining({ stats: [kept] }),
    }))
  })
})
