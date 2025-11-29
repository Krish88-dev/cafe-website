import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, ShoppingBag, User, Star, Clock, Heart, 
  Flame, Leaf, AlertCircle, CheckCircle, ChefHat, 
  Trash2, Plus, Minus, CreditCard, Share2, 
  TrendingUp, Activity, Moon, Sun, QrCode, LogOut,
  UtensilsCrossed, Users, MessageCircle, Send, X, Sparkles
} from 'lucide-react';

// --- GEMINI API CONFIGURATION ---
const apiKey = ""; // The execution environment provides this key automatically.

const callGemini = async (prompt, systemContext = "") => {
  try {
    const fullPrompt = systemContext ? `${systemContext}\n\nUser Query: ${prompt}` : prompt;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        contents: [{ parts: [{ text: fullPrompt }] }] 
      })
    });
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "The spirits are silent right now. Try again!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Connection to the foodverse failed. Check your internet!";
  }
};

// --- MOCK DATA ---
const CATEGORIES = ["All", "Snacks", "Meals", "Beverages", "Healthy", "Fast Food"];

const INITIAL_MENU = [
  { id: 1, name: "Masala Dosa", price: 60, category: "Snacks", rating: 4.8, image: "🥞", status: "available", tags: ["veg", "breakfast"], prepTime: 10, bestseller: true },
  { id: 2, name: "Veg Thali", price: 120, category: "Meals", rating: 4.5, image: "🍱", status: "available", tags: ["veg", "lunch", "heavy"], prepTime: 15, bestseller: true },
  { id: 3, name: "Chicken Biryani", price: 180, category: "Meals", rating: 4.9, image: "🍗", status: "available", tags: ["non-veg", "spicy"], prepTime: 20, bestseller: true },
  { id: 4, name: "Cold Coffee", price: 50, category: "Beverages", rating: 4.3, image: "🥤", status: "available", tags: ["sweet", "cold"], prepTime: 5, bestseller: false },
  { id: 5, name: "Samosa (2pcs)", price: 30, category: "Snacks", rating: 4.6, image: "🥟", status: "low-stock", tags: ["veg", "spicy"], prepTime: 2, bestseller: true },
  { id: 6, name: "Fruit Salad", price: 80, category: "Healthy", rating: 4.2, image: "🥗", status: "available", tags: ["veg", "healthy"], prepTime: 8, bestseller: false },
  { id: 7, name: "Sabudana Khichdi", price: 70, category: "Snacks", rating: 4.7, image: "🥣", status: "available", tags: ["veg", "fasting"], prepTime: 10, bestseller: false },
  { id: 8, name: "Spicy Schezwan Noodles", price: 100, category: "Fast Food", rating: 4.4, image: "🍜", status: "available", tags: ["spicy", "chinese"], prepTime: 12, bestseller: false },
  { id: 9, name: "Surplus Roti Curry", price: 40, category: "Meals", rating: 4.0, image: "🍲", status: "surplus", tags: ["veg", "budget"], prepTime: 0, bestseller: false, originalPrice: 90 },
];

const MOODS = [
  { label: "Hungry", icon: "🦁", filter: "Meals" },
  { label: "Spicy", icon: "🌶️", filter: "spicy" },
  { label: "Healthy", icon: "🥑", filter: "Healthy" },
  { label: "Quick Bite", icon: "⚡", filter: "Snacks" },
  { label: "Broke", icon: "💸", filter: "budget" },
];

// --- UTILITY FUNCTIONS ---
const generateToken = () => Math.floor(1000 + Math.random() * 9000);
const formatPrice = (price) => `₹${price}`;

// --- NEW COMPONENT: CHEF BOT ✨ ---
const ChefBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'bot', text: "Hi! I'm ChefBot ✨. Hungry? Ask me for recommendations!" }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);

    const menuContext = `
      You are a fun, witty cafeteria assistant at a university. 
      Here is the current menu data: ${JSON.stringify(INITIAL_MENU)}. 
      Recommend items based on the user's request (budget, taste, dietary pref). 
      Keep responses short (under 50 words) and use emojis. 
      If they ask something unrelated to food, politely steer them back to the menu.
    `;

    const botResponse = await callGemini(userMsg, menuContext);
    
    setIsTyping(false);
    setMessages(prev => [...prev, { role: 'bot', text: botResponse }]);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 md:bottom-8 right-4 z-50 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform"
      >
        {isOpen ? <X /> : <MessageCircle />}
      </button>

      {isOpen && (
        <div className="fixed bottom-36 md:bottom-24 right-4 z-50 w-80 md:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-96 animate-fade-in-up">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 text-white flex items-center gap-2">
            <Sparkles size={18} />
            <h3 className="font-bold">ChefBot Assistant</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-gray-700 dark:text-gray-200 shadow-sm rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-xs text-gray-400 ml-2 animate-pulse">ChefBot is thinking...</div>}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white dark:bg-gray-800 border-t dark:border-gray-700 flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Suggest something spicy..."
              className="flex-1 bg-gray-100 dark:bg-gray-900 rounded-xl px-4 py-2 text-sm outline-none dark:text-white"
            />
            <button onClick={handleSend} className="bg-indigo-600 text-white p-2 rounded-xl hover:bg-indigo-700">
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

// --- HELPER COMPONENTS ---

const NavBtn = ({ icon, label, active, onClick, badge }) => (
  <button onClick={onClick} className={`flex md:w-full flex-col md:flex-row items-center md:gap-4 p-2 md:px-4 md:py-3 rounded-xl transition-all ${active ? 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 font-bold' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
    <div className="relative">{icon}{badge > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>}</div>
    <span className="text-[10px] md:text-sm mt-1 md:mt-0">{label}</span>
  </button>
);

const MenuCard = ({ item, addToCart, toggleFavorite, isFav }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 flex flex-col">
    <div className="relative h-40 bg-gray-100 dark:bg-gray-700 rounded-xl mb-4 flex items-center justify-center text-6xl">
      {item.image}
      <button onClick={() => toggleFavorite(item.id)} className="absolute bottom-2 right-2 p-2 bg-white/80 dark:bg-black/50 rounded-full hover:text-red-500 transition-colors">
        <Heart size={16} className={isFav ? "fill-red-500 text-red-500" : ""} />
      </button>
      {item.bestseller && <span className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><Flame size={12} /> Best Seller</span>}
      {item.status === 'surplus' && <span className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1"><Leaf size={12} /> Save Waste</span>}
    </div>
    <div className="flex justify-between items-start mb-2">
       <h4 className="font-bold text-lg">{item.name}</h4>
       <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-1.5 py-0.5 rounded text-xs font-bold">{item.rating} <Star size={10} fill="currentColor" /></div>
    </div>
    <div className="flex items-center gap-2 mt-auto pt-4">
      <span className="font-bold text-xl flex-1">{formatPrice(item.price)}</span>
      <button onClick={() => addToCart(item)} className="bg-gray-900 dark:bg-white dark:text-gray-900 text-white px-4 py-2 rounded-xl font-medium text-sm hover:bg-orange-500 transition-colors">Add</button>
    </div>
  </div>
);

const CartView = ({ cart, updateQty, removeFromCart, placeOrder, setPage }) => {
  if (cart.length === 0) return <div className="text-center py-20 flex flex-col items-center"><ShoppingBag size={48} className="text-gray-300 mb-4" /> Your cart is empty</div>;
  const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
  
  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Current Order</h2>
      <div className="space-y-4 mb-8">
        {cart.map(item => (
          <div key={item.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl flex items-center justify-between shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="text-2xl">{item.image}</div>
              <div>
                <h4 className="font-bold">{item.name}</h4>
                <p className="text-xs text-gray-500">{formatPrice(item.price)} x {item.qty}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Minus size={16} /></button>
              <span className="font-bold">{item.qty}</span>
              <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Plus size={16} /></button>
              <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-500 ml-2"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => placeOrder('UPI')} className="w-full bg-orange-500 text-white py-4 rounded-xl font-bold hover:bg-orange-600 transition-colors">Pay {formatPrice(total)}</button>
    </div>
  );
};

const OrdersView = ({ orders, setOrders }) => {
  const [loadingFortune, setLoadingFortune] = useState(null);

  const getFortune = async (orderId, items) => {
    setLoadingFortune(orderId);
    const itemNames = items.map(i => i.name).join(", ");
    const fortune = await callGemini(
      `Generate a short, funny, mysterious "food fortune" for a student who just ordered: ${itemNames}. Max 1 sentence.`,
      "You are a mystical food oracle."
    );
    
    // Update local state and storage
    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, fortune } : o);
    setOrders(updatedOrders);
    localStorage.setItem('canteen_orders', JSON.stringify(updatedOrders));
    setLoadingFortune(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold mb-4">Live Token Status</h2>
      {orders.length === 0 && <p className="text-gray-500">No active orders.</p>}
      {orders.map(order => (
        <div key={order.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md border-l-4 border-orange-500 relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
             <div>
               <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Token Number</p>
               <h3 className="text-5xl font-black text-gray-800 dark:text-white font-mono">{order.token}</h3>
             </div>
             <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
               order.status === 'ready' ? 'bg-green-100 text-green-700 animate-pulse' : 'bg-orange-100 text-orange-700'
             }`}>
               {order.status}
             </div>
          </div>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full mb-4 overflow-hidden">
              <div className={`h-full transition-all duration-1000 ${order.status === 'ready' ? 'bg-green-500 w-full' : order.status === 'preparing' ? 'bg-orange-500 w-2/3 animate-pulse' : 'bg-blue-500 w-1/3'}`}></div>
          </div>

          {/* AI Fortune Feature */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            {order.fortune ? (
               <div className="bg-indigo-50 dark:bg-indigo-900/30 p-3 rounded-lg flex gap-3 items-start animate-fade-in">
                 <Sparkles className="text-indigo-500 shrink-0 mt-1" size={16} />
                 <div>
                   <p className="text-xs font-bold text-indigo-500 uppercase mb-1">The Food Oracle Says</p>
                   <p className="text-sm text-gray-700 dark:text-gray-300 italic">"{order.fortune}"</p>
                 </div>
               </div>
            ) : (
               <button 
                 onClick={() => getFortune(order.id, order.items)}
                 disabled={loadingFortune === order.id}
                 className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 px-3 py-2 rounded-lg transition-colors w-full justify-center border border-dashed border-indigo-200 dark:border-indigo-800"
               >
                 {loadingFortune === order.id ? <div className="animate-spin w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full"></div> : <Sparkles size={16} />}
                 {loadingFortune === order.id ? "Consulting the spirits..." : "Reveal Food Fortune ✨"}
               </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// --- STUDENT APP ---

function StudentApp({ onLogout, darkMode, setDarkMode }) {
  const [page, setPage] = useState('home');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [favorites, setFavorites] = useState([]);

  // Smart Search & Mood Filter
  const filteredMenu = useMemo(() => {
    return INITIAL_MENU.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.tags.some(tag => tag.includes(searchQuery.toLowerCase()));
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory || item.tags.includes(activeCategory.toLowerCase());
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const addToCart = (item, customization = {}) => {
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      setCart(cart.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setCart([...cart, { ...item, qty: 1, customization }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item.id === id) return { ...item, qty: Math.max(1, item.qty + delta) };
      return item;
    }));
  };

  const toggleFavorite = (id) => {
    if (favorites.includes(id)) setFavorites(favorites.filter(fid => fid !== id));
    else setFavorites([...favorites, id]);
  };

  const placeOrder = (paymentMethod) => {
    const newOrder = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      items: cart,
      total: cart.reduce((acc, item) => acc + (item.price * item.qty), 0) * 1.05,
      token: generateToken(),
      status: 'waiting', 
      timestamp: new Date(),
      paymentMethod,
      eta: 15,
      fortune: null
    };
    
    const existingOrders = JSON.parse(localStorage.getItem('canteen_orders') || '[]');
    const updatedOrders = [newOrder, ...existingOrders];
    localStorage.setItem('canteen_orders', JSON.stringify(updatedOrders));
    
    setOrders(updatedOrders);
    setCart([]);
    setPage('orders');
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const storedOrders = JSON.parse(localStorage.getItem('canteen_orders') || '[]');
      setOrders(storedOrders.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="pb-20 md:pb-0 md:pl-64">
      <ChefBot />
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-50 bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="text-orange-500" />
          <h1 className="font-bold text-lg">UniCanteen</h1>
        </div>
        <button onClick={() => setPage('cart')} className="relative p-2">
          <ShoppingBag size={24} />
          {cart.length > 0 && <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">{cart.length}</span>}
        </button>
      </div>

      {/* Navigation */}
      <nav className={`
        fixed md:top-0 md:left-0 md:h-full md:w-64 md:border-r md:border-gray-200 md:dark:border-gray-700
        bottom-0 left-0 w-full bg-white dark:bg-gray-800 z-40
        flex md:flex-col justify-around md:justify-start md:p-6 shadow-t md:shadow-none
      `}>
        <div className="hidden md:flex items-center gap-2 mb-10 text-2xl font-bold text-orange-600">
           <UtensilsCrossed /> UniCanteen
        </div>

        <NavBtn icon={<Search />} label="Menu" active={page === 'home'} onClick={() => setPage('home')} />
        <NavBtn icon={<ShoppingBag />} label="Cart" active={page === 'cart'} onClick={() => setPage('cart')} badge={cart.length} />
        <NavBtn icon={<Clock />} label="Orders" active={page === 'orders'} onClick={() => setPage('orders')} />
        <NavBtn icon={<Heart />} label="Favs" active={page === 'favs'} onClick={() => setPage('favs')} />
        
        <div className="hidden md:block mt-auto space-y-2">
           <button onClick={() => setDarkMode(!darkMode)} className="flex items-center gap-3 p-3 w-full rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
             {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             <span>Theme</span>
           </button>
           <button onClick={onLogout} className="flex items-center gap-3 p-3 w-full rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500">
             <LogOut size={20} />
             <span>Logout</span>
           </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-4 md:p-8 max-w-5xl mx-auto min-h-screen">
        
        {page === 'home' && (
          <div className="space-y-8 fade-in">
            {/* Hero / Banner */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg">
              <div className="relative z-10">
                <h2 className="text-3xl font-bold mb-2">Hungry, Scholar?</h2>
                <div className="flex gap-2 bg-white/20 backdrop-blur-sm p-1 rounded-xl w-full md:w-96">
                  <Search className="text-white ml-2 mt-2" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search for biryani, dosa..." 
                    className="bg-transparent border-none text-white placeholder-white/70 outline-none w-full p-2"
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Mood Selector */}
            {!searchQuery && (
              <section>
                <h3 className="font-bold text-xl mb-4">What's your mood?</h3>
                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {MOODS.map((m) => (
                    <button 
                      key={m.label} 
                      onClick={() => setActiveCategory(m.filter)}
                      className="flex-shrink-0 flex flex-col items-center gap-2 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm min-w-[100px] border border-transparent hover:border-orange-500 transition-all"
                    >
                      <span className="text-3xl">{m.icon}</span>
                      <span className="text-sm font-medium">{m.label}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Menu Grid */}
            <section>
              <div className="flex justify-between items-end mb-4">
                <h3 className="font-bold text-xl">
                  {searchQuery ? 'Search Results' : `${activeCategory} Menu`}
                </h3>
                <div className="flex gap-2 overflow-x-auto">
                  {CATEGORIES.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${activeCategory === cat ? 'bg-orange-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenu.map(item => (
                  <MenuCard key={item.id} item={item} addToCart={addToCart} toggleFavorite={toggleFavorite} isFav={favorites.includes(item.id)} />
                ))}
              </div>
            </section>
          </div>
        )}

        {page === 'cart' && (
          <CartView 
            cart={cart} 
            updateQty={updateQty} 
            removeFromCart={removeFromCart} 
            placeOrder={placeOrder}
            setPage={setPage}
          />
        )}

        {page === 'orders' && (
          <OrdersView orders={orders} setOrders={setOrders} />
        )}

        {page === 'favs' && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold mb-4">Your Favorites</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {INITIAL_MENU.filter(i => favorites.includes(i.id)).map(item => (
                 <div key={item.id} className="bg-white dark:bg-gray-800 p-4 rounded-xl flex justify-between items-center shadow-sm">
                    <span className="text-2xl">{item.image}</span>
                    <span className="font-bold">{item.name}</span>
                    <button onClick={() => addToCart(item)} className="text-orange-500 text-sm font-bold">Add</button>
                 </div>
               ))}
            </div>
            {favorites.length === 0 && <p className="text-gray-500">No favorites yet. Go star some delicious food!</p>}
          </div>
        )}

      </main>
    </div>
  );
}

// --- ADMIN APP ---

const KanbanColumn = ({ title, color, orders, actionLabel, onAction, actionColor }) => (
  <div className={`flex flex-col bg-gray-200 dark:bg-gray-800/50 rounded-xl p-4 h-full`}>
     <h3 className={`font-bold text-gray-500 uppercase tracking-wider mb-4 border-b-2 ${color} pb-2`}>{title}</h3>
     <div className="flex-1 overflow-y-auto space-y-3">
        {orders.map(order => (
           <div key={order.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
              <div className="flex justify-between items-start mb-2"><span className="font-mono text-2xl font-bold">#{order.token}</span></div>
              <ul className="text-sm mb-4 space-y-1">{order.items.map((item, idx) => <li key={idx} className="flex justify-between"><span>{item.name}</span><span className="font-bold">x{item.qty}</span></li>)}</ul>
              <button onClick={() => onAction(order.id)} className={`w-full py-2 rounded-lg text-white font-medium text-sm transition-colors ${actionColor}`}>{actionLabel}</button>
           </div>
        ))}
        {orders.length === 0 && <div className="text-center text-gray-400 mt-10">No orders</div>}
     </div>
  </div>
);

const InventoryView = () => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
     <table className="w-full text-left">
        <thead className="bg-gray-50 dark:bg-gray-700"><tr><th className="p-4">Item</th><th className="p-4">Status</th></tr></thead>
        <tbody>
           {INITIAL_MENU.map(item => (
              <tr key={item.id} className="border-t dark:border-gray-700">
                 <td className="p-4 font-medium">{item.name}</td>
                 <td className="p-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">{item.status}</span></td>
              </tr>
           ))}
        </tbody>
     </table>
  </div>
);

const AdminApp = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const loadOrders = () => {
      const stored = JSON.parse(localStorage.getItem('canteen_orders') || '[]');
      if(stored.length === 0) {
        // Hydrate with fake data if empty for demo purposes
        const fakeOrders = [
          { id: '1', token: 2021, status: 'preparing', items: [{name: 'Dosa', qty: 2}], total: 120, timestamp: new Date(), fortune: "The dosa is round, but your future is limitless." },
          { id: '2', token: 2022, status: 'waiting', items: [{name: 'Coffee', qty: 1}], total: 50, timestamp: new Date(), fortune: null },
          { id: '3', token: 2023, status: 'ready', items: [{name: 'Thali', qty: 1}], total: 120, timestamp: new Date(), fortune: null }
        ];
        localStorage.setItem('canteen_orders', JSON.stringify(fakeOrders));
        setOrders(fakeOrders);
      } else {
        setOrders(stored);
      }
    };
    loadOrders();
    const interval = setInterval(loadOrders, 3000); 
    return () => clearInterval(interval);
  }, []);

  const updateStatus = (orderId, newStatus) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    setOrders(updated);
    localStorage.setItem('canteen_orders', JSON.stringify(updated));
  };

  const waitingOrders = orders.filter(o => o.status === 'waiting');
  const prepOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => o.status === 'ready');

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
      <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-gray-900 text-white flex flex-col p-6 z-50">
        <div className="flex items-center gap-3 mb-10 text-orange-400 font-bold text-xl"><ChefHat /> <span className="hidden md:block">KitchenOS</span></div>
        <nav className="flex-1 space-y-4">
           <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-orange-600' : 'hover:bg-white/5'}`}><Clock /><span className="hidden md:block">Kitchen</span></button>
           <button onClick={() => setActiveTab('inv')} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'inv' ? 'bg-orange-600' : 'hover:bg-white/5'}`}><UtensilsCrossed /><span className="hidden md:block">Inventory</span></button>
        </nav>
        <button onClick={onLogout} className="mt-auto p-3 hover:bg-white/10 rounded-xl w-full flex gap-3"><LogOut size={20} /><span className="hidden md:block">Logout</span></button>
      </aside>

      <main className="pl-20 md:pl-64 p-6 md:p-10">
        {activeTab === 'orders' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]">
             <KanbanColumn title="New Orders" color="border-blue-500" orders={waitingOrders} actionLabel="Start Prep" onAction={(id) => updateStatus(id, 'preparing')} actionColor="bg-blue-500" />
             <KanbanColumn title="Preparing" color="border-orange-500" orders={prepOrders} actionLabel="Mark Ready" onAction={(id) => updateStatus(id, 'ready')} actionColor="bg-orange-500" />
             <KanbanColumn title="Ready" color="border-green-500" orders={readyOrders} actionLabel="Complete" onAction={(id) => updateStatus(id, 'picked')} actionColor="bg-green-500" />
          </div>
        )}
        {activeTab === 'inv' && <InventoryView />}
      </main>
    </div>
  );
};

// --- MAIN ENTRY POINT ---

export default function App() {
  const [userType, setUserType] = useState(null); // 'student', 'admin', or null
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const handleLogin = (type) => setUserType(type);
  const handleLogout = () => setUserType(null);

  if (!userType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
          <div className="mb-6 flex justify-center"><div className="bg-orange-500 p-4 rounded-full"><UtensilsCrossed className="w-10 h-10 text-white" /></div></div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">UniCanteen</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Skip the line, order online.</p>
          <div className="space-y-4">
            <button onClick={() => handleLogin('student')} className="w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"><User size={20} /> Student Login</button>
            <button onClick={() => handleLogin('admin')} className="w-full py-3 px-4 bg-gray-800 hover:bg-gray-900 text-white rounded-xl font-semibold flex items-center justify-center gap-2"><ChefHat size={20} /> Staff / Admin Login</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''} bg-gray-50 dark:bg-gray-900 transition-colors duration-300`}>
      {userType === 'student' ? (
        <StudentApp onLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} />
      ) : (
        <AdminApp onLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} />
      )}
    </div>
  );
}