export type Product = {
  id: number
  name: string
  quantity: number
}

type ErrorBody = {
  message?: string | string[]
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function readError(response: Response): Promise<never> {
  const body = (await response.json().catch(() => ({}))) as ErrorBody
  const message = Array.isArray(body.message) ? body.message[0] : body.message
  throw new ApiError(message ?? 'Une erreur est survenue.', response.status)
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch('/api/products')
  if (!response.ok) {
    await readError(response)
  }
  return response.json() as Promise<Product[]>
}

export async function reserveProduct(
  id: number,
  quantity: number,
  idempotencyKey: string,
): Promise<Product> {
  const response = await fetch(`/api/products/${id}/reserve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ quantity }),
  })
  if (!response.ok) {
    await readError(response)
  }
  return response.json() as Promise<Product>
}
