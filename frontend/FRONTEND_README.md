# Food Ordering App - React Frontend

A modern, responsive React UI for the Food Ordering API with clean design and smooth animations.

## Features

### For Customers
- 🍽️ Browse restaurants and their menus
- 🛒 Add items to cart with quantity management
- 📦 Place orders and track their status
- 🔄 Real-time order status updates
- 💳 Simple checkout process

### For Restaurant Owners
- 🏪 Manage multiple restaurants
- 📝 Add and edit menu items
- 📊 View and manage incoming orders
- ✅ Update order statuses (pending → confirmed → preparing → out for delivery → delivered)

### For Admins
- 👀 View all orders across all restaurants
- 📈 Monitor system-wide activities

## Tech Stack

- **React 19** - Latest React version
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Context API** - State management (User & Cart)
- **Vite** - Fast build tool
- **CSS3** - Modern styling with gradients and animations

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx            # Main navigation
│   │   ├── Loading.jsx           # Loading spinner
│   │   └── ProtectedRoute.jsx   # Route authentication
│   ├── pages/
│   │   ├── Login.jsx             # Login page
│   │   ├── Register.jsx          # Registration page
│   │   ├── Restaurants.jsx       # Browse restaurants
│   │   ├── RestaurantDetail.jsx  # View menu & add to cart
│   │   ├── Cart.jsx              # Shopping cart & checkout
│   │   ├── Orders.jsx            # Order history & management
│   │   └── MyRestaurants.jsx     # Restaurant owner dashboard
│   ├── context/
│   │   ├── UserContext.jsx       # User authentication state
│   │   └── CartContext.jsx       # Shopping cart state
│   ├── services/
│   │   └── api.js                # Axios configuration
│   ├── App.jsx                   # Main app component
│   └── main.jsx                  # App entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Running FastAPI backend on http://localhost:8000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage Guide

### Customer Flow

1. **Register/Login**
   - Create a new account or login with existing credentials
   - New users are automatically assigned the "customer" role

2. **Browse Restaurants**
   - View all available restaurants on the home page
   - Click on a restaurant to see its menu

3. **Order Food**
   - Browse menu items
   - Add items to cart (with quantity adjustment)
   - Review cart and place order
   - Track order status in "My Orders"

### Restaurant Owner Flow

1. **Register as Restaurant Owner**
   - You need to be created as a restaurant owner by an admin
   - Or use the backend script to create a restaurant owner account

2. **Manage Restaurants**
   - Navigate to "My Restaurants"
   - Add new restaurants with name, address, and phone
   - Add menu items to your restaurants

3. **Manage Orders**
   - View incoming orders in "Orders" page
   - Update order status as you prepare and deliver food

## Design Features

### Color Scheme
- Primary: Purple gradient (#667eea to #764ba2)
- Success: Green (#27ae60)
- Warning: Orange (#f39c12)
- Danger: Red (#e74c3c)
- Background: Light gray (#f5f7fa)

### UI Components

1. **Navbar**
   - Sticky header with gradient background
   - Role-based navigation items
   - Cart badge showing item count
   - User profile and logout

2. **Cards**
   - Rounded corners with shadow
   - Hover effects with smooth transitions
   - Clean, modern design

3. **Buttons**
   - Gradient backgrounds
   - Hover animations
   - Disabled states

4. **Forms**
   - Clean input fields with focus states
   - Validation feedback
   - Loading states

## API Integration

The app connects to the FastAPI backend at `http://localhost:8000`:

- **Authentication**: JWT token stored in localStorage
- **Auto-retry**: Axios interceptor adds token to all requests
- **Error Handling**: 401 errors redirect to login
- **CORS**: Configured to work with Vite dev server

## Environment Variables

Create a `.env` file if you need to change the API URL:

```env
VITE_API_URL=http://localhost:8000
```

Then update `src/services/api.js`:
```javascript
baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000'
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Responsive Design

The UI is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## Troubleshooting

### Cannot connect to backend
- Ensure FastAPI server is running on port 8000
- Check CORS settings in backend
- Verify API URL in `src/services/api.js`

### Login issues
- Clear browser localStorage
- Check network tab for error responses
- Verify credentials in database

### Cart not working
- Make sure you're logged in as a customer
- Cart is per-restaurant (changing restaurants clears cart)

## Future Enhancements

- [ ] Image uploads for restaurants and menu items
- [ ] Search and filter functionality
- [ ] User profile editing
- [ ] Order ratings and reviews
- [ ] Real-time notifications with WebSockets
- [ ] Payment integration
- [ ] Delivery tracking map
- [ ] Dark mode toggle

## License

MIT
