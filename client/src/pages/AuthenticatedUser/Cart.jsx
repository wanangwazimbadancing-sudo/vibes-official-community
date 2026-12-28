import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../lib/supabase"
import { useAuth } from "../../lib/AuthContext"

const money = (amount) => `K ${Number(amount).toLocaleString()}`

const Cart = () => {
  const { user } = useAuth()
  const [cart, setCart] = useState({ userId: null, items: null })
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState("")
  const [updatingProductId, setUpdatingProductId] = useState(null)
  const items = cart.userId === user?.id ? cart.items : null
  const error = loadError?.userId === user?.id ? loadError.message : ""

  useEffect(() => {
    if (!user?.id) return undefined

    let cancelled = false
    const loadCart = async () => {
      const { data, error: queryError } = await supabase.from("cart_items")
        .select("product_id, quantity, products(title, price, stock, image_url)")
        .eq("user_id", user.id)
        .order("created_at")
      if (queryError) throw queryError
      if (!cancelled) setCart({ userId: user.id, items: data ?? [] })
    }

    loadCart().catch((queryError) => {
      console.error("Failed to load cart", queryError)
      if (!cancelled) {
        setLoadError({
          userId: user.id,
          message: "Unable to load your cart.",
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  const setQuantity = async (productId, quantity) => {
    if (!user?.id) return
    setActionError("")
    setUpdatingProductId(productId)
    try {
      const query = quantity < 1
        ? supabase.from("cart_items").delete()
        : supabase.from("cart_items").update({ quantity })
      const { error: updateError } = await query
        .eq("user_id", user.id)
        .eq("product_id", productId)
      if (updateError) throw updateError

      setCart((currentCart) => {
        if (currentCart.userId !== user.id || !currentCart.items) return currentCart
        return {
          ...currentCart,
          items: quantity < 1
            ? currentCart.items.filter((item) => item.product_id !== productId)
            : currentCart.items.map((item) => (
              item.product_id === productId ? { ...item, quantity } : item
            )),
        }
      })
    } catch (updateError) {
      console.error("Failed to update cart quantity", updateError)
      setActionError(updateError.message || "Unable to update your cart.")
    } finally {
      setUpdatingProductId(null)
    }
  }

  if (error) {
    return <p role="alert" className="p-6 text-sm text-red-600">{error}</p>
  }
  if (!items) {
    return <p role="status" className="p-6 text-sm text-zinc-500">Loading cart...</p>
  }
  if (!items.length) {
    return (
      <main className="mx-auto w-full max-w-3xl p-6">
        <h1 className="text-2xl font-semibold text-zinc-900">Your cart</h1>
        <p className="mt-6 text-sm text-zinc-500">Your cart is empty.</p>
        <Link to="/store" className="mt-4 inline-block text-sm font-medium underline underline-offset-2">
          Browse the store
        </Link>
      </main>
    )
  }

  const total = items.reduce((sum, item) => (
    sum + (Number(item.products?.price) || 0) * item.quantity
  ), 0)

  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-4 sm:p-6">
      <h1 className="text-2xl font-semibold text-zinc-900">Your cart</h1>
      {items.map(({ product_id: productId, quantity, products: product }) => {
        const title = product?.title || "Unavailable product"
        const busy = updatingProductId === productId
        const canIncrease = product?.stock == null || quantity < Number(product.stock)

        return (
          <article key={productId} className="flex min-w-0 items-center gap-3 rounded-xl border border-zinc-200 p-3 sm:gap-4">
            {product?.image_url ? (
              <img src={product.image_url} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
            ) : (
              <span aria-hidden="true" className="size-16 shrink-0 rounded-lg bg-zinc-100" />
            )}
            <div className="min-w-0 flex-1">
              {product ? (
                <Link to={`/store/${productId}`} className="block truncate text-sm font-semibold text-zinc-900">
                  {title}
                </Link>
              ) : (
                <p className="truncate text-sm font-semibold text-zinc-900">{title}</p>
              )}
              {product && <p className="text-sm text-zinc-500">{money(product.price)}</p>}
            </div>
            <button
              type="button"
              aria-label={`Decrease quantity of ${title}`}
              disabled={busy}
              onClick={() => setQuantity(productId, quantity - 1)}
              className="size-8 shrink-0 rounded-full bg-zinc-100 disabled:opacity-40"
            >
              −
            </button>
            <span className="w-6 text-center text-sm" aria-label={`Quantity ${quantity}`}>{quantity}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${title}`}
              disabled={busy || !canIncrease}
              onClick={() => setQuantity(productId, quantity + 1)}
              className="size-8 shrink-0 rounded-full bg-zinc-100 disabled:opacity-40"
            >
              +
            </button>
          </article>
        )
      })}
      {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}
      <p className="text-right font-semibold text-zinc-900">Total: {money(total)}</p>
    </main>
  )
}

export default Cart
