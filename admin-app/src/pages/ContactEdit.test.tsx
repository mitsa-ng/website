import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../lib/LocaleContext'
import ContactEdit from './ContactEdit'

vi.mock('../lib/api', () => ({
  apiGet: vi.fn(() => Promise.reject(new Error(''))),
  apiPatch: vi.fn(),
}))

beforeEach(() => {
  const values = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => values.set(k, v),
    removeItem: (k: string) => values.delete(k),
  })
})
afterEach(cleanup)

it('shows a load error when the server fails with an empty body', async () => {
  render(
    <LocaleProvider>
      <MemoryRouter initialEntries={['/contacts/7']}>
        <Routes><Route path="/contacts/:id" element={<ContactEdit />} /></Routes>
      </MemoryRouter>
    </LocaleProvider>,
  )
  expect(await screen.findByText(/Could not load this message|無法載入此訊息/)).toBeTruthy()
})
