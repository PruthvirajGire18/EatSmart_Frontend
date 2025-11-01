import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChefHat, ShoppingCart, Plus, Minus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Cart = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const saveCart = (newCart) => {
    localStorage.setItem("cart", JSON.stringify(newCart));
    setCart(newCart);
  };

  const updateQuantity = (menuId, delta) => {
    const newCart = cart.map(item => {
      if (item.menu_id === menuId) {
        const newQuantity = item.quantity + delta;
        if (newQuantity <= 0) return null;
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(Boolean);
    saveCart(newCart);
  };

  const removeItem = (menuId) => {
    const newCart = cart.filter(item => item.menu_id !== menuId);
    saveCart(newCart);
    toast.success("Item removed from cart");
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API}/orders`,
        {
          items: cart,
          payment_method: "Cash"
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success(`Order placed! Token: ${response.data.token_id}`);
      localStorage.removeItem("cart");
      navigate("/orders");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="min-h-screen pb-20">
      {/* Navbar */}
      <nav className="glass fixed top-0 w-full z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate("/")}>
              <ChefHat className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold gradient-text">EatSmart</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button data-testid="menu-cart-link" variant="ghost" onClick={() => navigate("/menu")}>Menu</Button>
              <Button data-testid="orders-cart-link" variant="ghost" onClick={() => navigate("/orders")}>My Orders</Button>
              {user?.role === "admin" && (
                <Button data-testid="admin-cart-link" variant="ghost" onClick={() => navigate("/admin")}>Admin</Button>
              )}
              <Button data-testid="logout-cart-btn" variant="outline" onClick={onLogout}>Logout</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-24 px-4 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Your Cart</h1>
          <p className="text-lg text-gray-600">Review your order before checkout</p>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">Your cart is empty</p>
            <Button data-testid="continue-shopping-btn" onClick={() => navigate("/menu")}>Continue Shopping</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {cart.map((item) => (
              <div key={item.menu_id} data-testid={`cart-item-${item.menu_id}`} className="glass p-6 rounded-2xl flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-1">{item.name}</h3>
                  <p className="text-gray-600">₹{item.price} each</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Button
                      data-testid={`decrease-${item.menu_id}`}
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.menu_id, -1)}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span data-testid={`quantity-${item.menu_id}`} className="w-12 text-center font-semibold">{item.quantity}</span>
                    <Button
                      data-testid={`increase-${item.menu_id}`}
                      variant="outline"
                      size="icon"
                      onClick={() => updateQuantity(item.menu_id, 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="w-24 text-right">
                    <span className="text-xl font-bold text-blue-600">₹{item.price * item.quantity}</span>
                  </div>
                  <Button
                    data-testid={`remove-${item.menu_id}`}
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(item.menu_id)}
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Summary */}
            <div className="glass p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg">Subtotal</span>
                <span className="text-lg">₹{totalAmount}</span>
              </div>
              <div className="flex justify-between items-center mb-6 text-2xl font-bold">
                <span>Total</span>
                <span data-testid="cart-total" className="text-blue-600">₹{totalAmount}</span>
              </div>
              <Button data-testid="place-order-btn" className="w-full btn-hover" onClick={placeOrder} disabled={loading}>
                {loading ? "Placing Order..." : "Place Order (Pay at Counter)"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
