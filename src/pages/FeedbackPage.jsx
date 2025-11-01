import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChefHat, Star } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FeedbackPage = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [selectedMenuItem, setSelectedMenuItem] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get(`${API}/menu`);
      setMenuItems(response.data);
    } catch (error) {
      toast.error("Failed to load menu items");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedMenuItem) {
      toast.error("Please select a menu item");
      return;
    }

    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API}/feedback`,
        {
          menu_id: selectedMenuItem,
          rating: rating,
          comment: comment
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success("Feedback submitted successfully!");
      setSelectedMenuItem("");
      setRating(0);
      setComment("");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit feedback");
    } finally {
      setLoading(false);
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
              <Button data-testid="menu-feedback-link" variant="ghost" onClick={() => navigate("/menu")}>Menu</Button>
              <Button data-testid="orders-feedback-link" variant="ghost" onClick={() => navigate("/orders")}>My Orders</Button>
              {user?.role === "admin" && (
                <Button data-testid="admin-feedback-link" variant="ghost" onClick={() => navigate("/admin")}>Admin</Button>
              )}
              <Button data-testid="logout-feedback-btn" variant="outline" onClick={onLogout}>Logout</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="pt-24 px-4 max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Share Your Feedback</h1>
          <p className="text-lg text-gray-600">Help us serve you better</p>
        </div>

        <form onSubmit={handleSubmit} className="glass p-8 rounded-2xl space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Select Menu Item</label>
            <Select value={selectedMenuItem} onValueChange={setSelectedMenuItem}>
              <SelectTrigger data-testid="feedback-menu-select">
                <SelectValue placeholder="Choose an item" />
              </SelectTrigger>
              <SelectContent>
                {menuItems.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Rating</label>
            <div className="flex space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  data-testid={`star-${star}`}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Comments</label>
            <Textarea
              data-testid="feedback-comment-textarea"
              placeholder="Share your experience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={5}
              required
            />
          </div>

          <Button data-testid="submit-feedback-btn" type="submit" className="w-full btn-hover" disabled={loading}>
            {loading ? "Submitting..." : "Submit Feedback"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default FeedbackPage;
