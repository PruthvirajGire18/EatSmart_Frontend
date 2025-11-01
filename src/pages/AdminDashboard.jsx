import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChefHat, Users, ShoppingBag, DollarSign, Edit, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    category: "Breakfast",
    price: "",
    description: "",
    image_url: "",
    available: true
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      const [statsRes, menuRes, ordersRes, usersRes] = await Promise.all([
        axios.get(`${API}/admin/dashboard`, { headers }),
        axios.get(`${API}/menu`, { headers }),
        axios.get(`${API}/orders`, { headers }),
        axios.get(`${API}/admin/users`, { headers })
      ]);

      setStats(statsRes.data);
      setMenuItems(menuRes.data);
      setOrders(ordersRes.data);
      setUsers(usersRes.data);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API}/menu`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Menu item added successfully");
      setShowAddForm(false);
      resetForm();
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to add menu item");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/menu/${editingItem}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Menu item updated successfully");
      setEditingItem(null);
      resetForm();
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to update menu item");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API}/menu/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Menu item deleted");
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.patch(
        `${API}/orders/${orderId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Order status updated");
      fetchDashboardData();
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "Breakfast",
      price: "",
      description: "",
      image_url: "",
      available: true
    });
  };

  const startEdit = (item) => {
    setEditingItem(item.id);
    setFormData({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description,
      image_url: item.image_url || "",
      available: item.available
    });
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Navbar */}
      <nav className="glass fixed top-0 w-full z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate("/")}>
              <ChefHat className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold gradient-text">EatSmart Admin</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button data-testid="menu-admin-link" variant="ghost" onClick={() => navigate("/menu")}>Menu</Button>
              <Button data-testid="orders-admin-link" variant="ghost" onClick={() => navigate("/orders")}>My Orders</Button>
              <Button data-testid="logout-admin-btn" variant="outline" onClick={onLogout}>Logout</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-24 px-4 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Users</p>
                  <p data-testid="stat-total-users" className="text-3xl font-bold">{stats.total_users}</p>
                </div>
                <Users className="w-10 h-10 text-blue-500" />
              </div>
            </div>
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Orders</p>
                  <p data-testid="stat-total-orders" className="text-3xl font-bold">{stats.total_orders}</p>
                </div>
                <ShoppingBag className="w-10 h-10 text-green-500" />
              </div>
            </div>
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Revenue</p>
                  <p data-testid="stat-total-revenue" className="text-3xl font-bold">₹{stats.total_revenue}</p>
                </div>
                <DollarSign className="w-10 h-10 text-purple-500" />
              </div>
            </div>
            <div className="glass p-6 rounded-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pending Orders</p>
                  <p data-testid="stat-pending-orders" className="text-3xl font-bold">{stats.pending_orders}</p>
                </div>
                <ShoppingBag className="w-10 h-10 text-yellow-500" />
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="menu" className="space-y-6">
          <TabsList className="glass">
            <TabsTrigger data-testid="tab-menu" value="menu">Menu Management</TabsTrigger>
            <TabsTrigger data-testid="tab-orders" value="orders">Orders</TabsTrigger>
            <TabsTrigger data-testid="tab-users" value="users">Users</TabsTrigger>
          </TabsList>

          {/* Menu Management */}
          <TabsContent value="menu" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Menu Items</h2>
              <Button data-testid="add-menu-item-btn" onClick={() => { setShowAddForm(true); setEditingItem(null); resetForm(); }}>
                <Plus className="w-4 h-4 mr-2" /> Add Item
              </Button>
            </div>

            {(showAddForm || editingItem) && (
              <form onSubmit={editingItem ? handleUpdateItem : handleAddItem} className="glass p-6 rounded-2xl space-y-4">
                <h3 className="text-xl font-semibold">{editingItem ? "Edit Item" : "Add New Item"}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Name</Label>
                    <Input data-testid="menu-form-name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                      <SelectTrigger data-testid="menu-form-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Breakfast">Breakfast</SelectItem>
                        <SelectItem value="Lunch">Lunch</SelectItem>
                        <SelectItem value="Snacks">Snacks</SelectItem>
                        <SelectItem value="Beverages">Beverages</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Price (₹)</Label>
                    <Input data-testid="menu-form-price" type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
                  </div>
                  <div>
                    <Label>Image URL (optional)</Label>
                    <Input data-testid="menu-form-image" value={formData.image_url} onChange={(e) => setFormData({...formData, image_url: e.target.value})} />
                  </div>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea data-testid="menu-form-description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
                </div>
                <div className="flex items-center space-x-2">
                  <input data-testid="menu-form-available" type="checkbox" checked={formData.available} onChange={(e) => setFormData({...formData, available: e.target.checked})} />
                  <Label>Available</Label>
                </div>
                <div className="flex space-x-2">
                  <Button data-testid="menu-form-submit" type="submit" disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
                  <Button data-testid="menu-form-cancel" type="button" variant="outline" onClick={() => { setShowAddForm(false); setEditingItem(null); resetForm(); }}>Cancel</Button>
                </div>
              </form>
            )}

            <div className="grid gap-4">
              {menuItems.map((item) => (
                <div key={item.id} data-testid={`admin-menu-item-${item.id}`} className="glass p-4 rounded-2xl flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className="text-sm text-gray-600">{item.category} | ₹{item.price}</p>
                    <Badge variant={item.available ? "default" : "destructive"}>{item.available ? "Available" : "Unavailable"}</Badge>
                  </div>
                  <div className="flex space-x-2">
                    <Button data-testid={`edit-menu-${item.id}`} variant="outline" size="icon" onClick={() => startEdit(item)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button data-testid={`delete-menu-${item.id}`} variant="outline" size="icon" onClick={() => handleDeleteItem(item.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Orders */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-semibold">All Orders</h2>
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} data-testid={`admin-order-${order.id}`} className="glass p-6 rounded-2xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">Token #{order.token_id}</h3>
                      <p className="text-sm text-gray-600">Customer: {order.user_name}</p>
                      <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-blue-600">₹{order.total_amount}</p>
                      <Select value={order.status} onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}>
                        <SelectTrigger data-testid={`order-status-select-${order.id}`} className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Preparing">Preparing</SelectItem>
                          <SelectItem value="Ready">Ready</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Items:</h4>
                    {order.items.map((item, idx) => (
                      <p key={idx} className="text-sm">{item.name} x {item.quantity}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Users */}
          <TabsContent value="users" className="space-y-6">
            <h2 className="text-2xl font-semibold">All Users</h2>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead className="bg-blue-50">
                  <tr>
                    <th className="text-left p-4">Name</th>
                    <th className="text-left p-4">Email</th>
                    <th className="text-left p-4">Role</th>
                    <th className="text-left p-4">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} data-testid={`user-row-${u.id}`} className="border-t">
                      <td className="p-4">{u.name}</td>
                      <td className="p-4">{u.email}</td>
                      <td className="p-4"><Badge>{u.role}</Badge></td>
                      <td className="p-4">{new Date(u.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
