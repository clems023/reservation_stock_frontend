import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ApiError, getProducts, reserveProduct, type Product } from './api'
import { Snackbar } from './Snackbar'
import './App.css'

type Feedback =
  | { type: 'success'; message: string }
  | { type: 'error'; message: string }

function parseQuantity(value: string): number | null {
  const quantity = Number(value)
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return null
  }
  return quantity
}

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [quantities, setQuantities] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [pendingId, setPendingId] = useState<number | null>(null)
  const inFlightKeys = useRef<Record<number, string>>({})

  useEffect(() => {
    let cancelled = false

    getProducts()
      .then((catalog) => {
        if (cancelled) {
          return
        }
        setProducts(catalog)
        setQuantities(
          Object.fromEntries(catalog.map((product) => [product.id, '1'])),
        )
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Impossible de charger les produits.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function onReserve(event: FormEvent<HTMLFormElement>, product: Product) {
    event.preventDefault()
    const quantity = parseQuantity(quantities[product.id] ?? '')
    if (quantity === null) {
      setFeedback({
        type: 'error',
        message: 'La quantité doit être un entier positif.',
      })
      return
    }

    if (inFlightKeys.current[product.id]) {
      return
    }

    const idempotencyKey = crypto.randomUUID()
    inFlightKeys.current[product.id] = idempotencyKey
    setPendingId(product.id)
    setFeedback(null)

    try {
      const updated = await reserveProduct(
        product.id,
        quantity,
        idempotencyKey,
      )
      setProducts((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      setFeedback({
        type: 'success',
        message: `Réservation confirmée pour ${updated.name}.`,
      })
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'La réservation a échoué. Réessayez.'
      setFeedback({ type: 'error', message })
    } finally {
      delete inFlightKeys.current[product.id]
      setPendingId(null)
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Réservation de stock</h1>
        <p>Consultez le stock et réservez une quantité.</p>
      </header>

      {loading ? <p>Chargement des produits...</p> : null}
      {loadError ? <p role="alert">{loadError}</p> : null}

      {!loading && !loadError ? (
        <ul className="product-list">
          {products.map((product) => (
            <li key={product.id}>
              <article className="product-card">
                <h2>{product.name}</h2>
                <p className="stock">Stock : {product.quantity}</p>
                <form
                  className="reserve-form"
                  onSubmit={(event) => void onReserve(event, product)}
                >
                  <label htmlFor={`quantity-${product.id}`}>Quantité</label>
                  <input
                    id={`quantity-${product.id}`}
                    name="quantity"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    value={quantities[product.id] ?? '1'}
                    onChange={(event) =>
                      setQuantities((current) => ({
                        ...current,
                        [product.id]: event.target.value,
                      }))
                    }
                  />
                  <button type="submit" disabled={pendingId === product.id}>
                    {pendingId === product.id ? 'Réservation...' : 'Réserver'}
                  </button>
                </form>
              </article>
            </li>
          ))}
        </ul>
      ) : null}

      {feedback ? (
        <Snackbar
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      ) : null}
    </main>
  )
}

export default App
