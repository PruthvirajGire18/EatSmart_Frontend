import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChefHat, Clock, Package, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OrderStatus = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending": return "bg-yellow-100 text-yellow-800";
      case "Preparing": return "bg-blue-100 text-blue-800";
      case "Ready": return "bg-green-100 text-green-800";
      case "Completed": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending": return <Clock className="w-5 h-5" />;
      case "Preparing": return <Package className="w-5 h-5" />;
      case "Ready": return <CheckCircle className="w-5 h-5" />;
      case "Completed": return <CheckCircle className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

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
              <Button data-testid="menu-orders-link" variant="ghost" onClick={() => navigate("/menu")}>Menu</Button>
              <Button data-testid="feedback-orders-link" variant="ghost" onClick={() => navigate("/feedback")}>Feedback</Button>
              {user?.role === "admin" && (
                <Button data-testid="admin-orders-link" variant="ghost" onClick={() => navigate("/admin")}>Admin</Button>
              )}
              <Button data-testid="logout-orders-btn" variant="outline" onClick={onLogout}>Logout</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-24 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">My Orders</h1>
          <p className="text-lg text-gray-600">Track your orders in real-time</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-gray-600">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600 mb-4">No orders yet</p>
            <Button data-testid="start-ordering-orders-btn" onClick={() => navigate("/menu")}>Start Ordering</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} data-testid={`order-${order.id}`} className="glass p-6 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-2xl font-bold">Token #{order.token_id}</h3>
                      <Badge className={getStatusColor(order.status)}>
                        <span className="flex items-center space-x-1">
                          {getStatusIcon(order.status)}
                          <span data-testid={`order-status-${order.id}`}>{order.status}</span>
                        </span>
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-sm">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="text-2xl font-bold text-blue-600">₹{order.total_amount}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Items:</h4>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>{item.name} x {item.quantity}</span>
                        <span className="font-medium">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <span className="text-sm text-gray-600">Payment: {order.payment_method}</span>
                  {order.status === "Ready" && (
                    <Badge variant="default" className="animate-pulse">Ready for Pickup!</Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;
