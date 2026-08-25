import { afterEach, describe, expect, it, vi } from 'vitest'
import { getProducts, reserveProduct } from './api'

describe('products api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads the product catalog', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ id: 1, name: 'Laptop Lenovo', quantity: 5 }],
      }),
    )

    await expect(getProducts()).resolves.toEqual([
      { id: 1, name: 'Laptop Lenovo', quantity: 5 },
    ])
    expect(fetch).toHaveBeenCalledWith('/api/products')
  })

  it('reserves stock for a product', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ id: 1, name: 'Laptop Lenovo', quantity: 3 }),
      }),
    )

    await expect(reserveProduct(1, 2, 'key-1')).resolves.toEqual({
      id: 1,
      name: 'Laptop Lenovo',
      quantity: 3,
    })
    expect(fetch).toHaveBeenCalledWith('/api/products/1/reserve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'key-1',
      },
      body: JSON.stringify({ quantity: 2 }),
    })
  })

  it('surfaces the API error message on failed reservation', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        json: async () => ({
          message: 'Stock insuffisant pour cette réservation.',
        }),
      }),
    )

    await expect(reserveProduct(1, 6, 'key-err')).rejects.toThrow(
      'Stock insuffisant pour cette réservation.',
    )
  })
})
