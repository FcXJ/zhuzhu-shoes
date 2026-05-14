import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])
  const [count, setCount] = useState(0)

  useEffect(() => {
    const saved = localStorage.getItem('cart')
    if (saved) {
      setCart(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
    setCount(cart.reduce((sum, item) => sum + item.quantity, 0))
  }, [cart])

  const addToCart = (product, quantity = 1, specs = {}) => {
    setCart(prev => {
      const existing = prev.find(
        item => item.product_id === product.id && JSON.stringify(item.specs) === JSON.stringify(specs)
      )
      if (existing) {
        return prev.map(item =>
          item.product_id === product.id && JSON.stringify(item.specs) === JSON.stringify(specs)
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [...prev, {
        product_id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || '',
        quantity,
        specs
      }]
    })
  }

  const updateQuantity = (product_id, specs, quantity) => {
    if (quantity <= 0) {
      removeFromCart(product_id, specs)
      return
    }
    setCart(prev =>
      prev.map(item =>
        item.product_id === product_id && JSON.stringify(item.specs) === JSON.stringify(specs)
          ? { ...item, quantity }
          : item
      )
    )
  }

  const removeFromCart = (product_id, specs) => {
    setCart(prev =>
      prev.filter(item =>
        !(item.product_id === product_id && JSON.stringify(item.specs) === JSON.stringify(specs))
      )
    )
  }

  const clearCart = () => setCart([])

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{ cart, count, addToCart, updateQuantity, removeFromCart, clearCart, total }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
