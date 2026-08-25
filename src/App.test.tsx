import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const laptop = { id: 1, name: 'Laptop Lenovo', quantity: 5 }

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [laptop],
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('affiche les produits et leur stock', async () => {
    render(<App />)

    expect(
      await screen.findByRole('heading', { name: 'Laptop Lenovo' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Stock : 5')).toBeInTheDocument()
  })

  it('reserve une quantite et affiche un succes', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [laptop],
    } as Response)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, name: 'Laptop Lenovo', quantity: 3 }),
    } as Response)

    render(<App />)
    await screen.findByRole('heading', { name: 'Laptop Lenovo' })

    await user.clear(screen.getByLabelText('Quantité'))
    await user.type(screen.getByLabelText('Quantité'), '2')
    await user.click(screen.getByRole('button', { name: 'Réserver' }))

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Réservation confirmée pour Laptop Lenovo.')
    expect(screen.getByText('Stock : 3')).toBeInTheDocument()
  })

  it('affiche une erreur si la reservation echoue', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [laptop],
    } as Response)
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({
        message: 'Stock insuffisant pour cette réservation.',
      }),
    } as Response)

    render(<App />)
    await screen.findByRole('heading', { name: 'Laptop Lenovo' })

    await user.clear(screen.getByLabelText('Quantité'))
    await user.type(screen.getByLabelText('Quantité'), '6')
    await user.click(screen.getByRole('button', { name: 'Réserver' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Stock insuffisant pour cette réservation.',
    )
    expect(screen.getByText('Stock : 5')).toBeInTheDocument()
  })

  it('permet de fermer le snackbar', async () => {
    const user = userEvent.setup()
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [laptop],
    } as Response)
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, name: 'Laptop Lenovo', quantity: 3 }),
    } as Response)

    render(<App />)
    await screen.findByRole('heading', { name: 'Laptop Lenovo' })

    await user.click(screen.getByRole('button', { name: 'Réserver' }))

    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Réservation confirmée pour Laptop Lenovo.')

    await user.click(screen.getByRole('button', { name: 'Fermer' }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
