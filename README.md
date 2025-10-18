# 🥗 Nutrition Planner PWA

A modern, full-stack Progressive Web App for nutrition planning and meal tracking. Built with React, Node.js, MongoDB, and designed to be installable on any device.

## ✨ Features

- 🔍 **Nutrition Search** - Search any food and get detailed nutrition data
- 📅 **Weekly Meal Planner** - Plan your meals for the entire week
- 🎯 **Smart Recommendations** - Get personalized nutrition suggestions
- 📱 **PWA Support** - Install on mobile devices and work offline
- 🔐 **Authentication** - Secure user accounts with JWT
- 📊 **Analytics Dashboard** - Track your nutrition goals and progress
- 🌙 **Dark/Light Mode** - Toggle between themes
- 📱 **Responsive Design** - Works perfectly on all devices

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Automated Setup (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nutrition-planner-pwa
   ```

2. **Run the setup script**
   ```bash
   node setup.js
   ```

3. **Configure environment variables**
   - Edit `server/.env` with your MongoDB URI and JWT secret
   - Edit `client/.env` if needed (defaults work for development)
   - Get a free API key from [Nutritionix](https://www.nutritionix.com/)

4. **Start the development servers**
   ```bash
   npm run dev
   ```

### Manual Setup

1. **Install all dependencies**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables**
   ```bash
   # Copy the example environment files
   cp server/env.example server/.env
   cp client/env.example client/.env
   
   # Edit server/.env with your configuration
   MONGO_URI=mongodb://localhost:27017/nutrition-planner
   JWT_SECRET=your-super-secret-jwt-key
   NUTRITION_API_KEY=your-nutrition-api-key
   PORT=5000
   ```

3. **Start the development servers**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🏗️ Project Structure

```
nutrition-planner-pwa/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── utils/         # Utility functions
│   │   ├── services/      # API services
│   │   └── store/         # State management
│   ├── public/            # Static assets
│   ├── manifest.json      # PWA manifest
│   └── service-worker.js  # Service worker
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   └── server.js         # Server entry point
└── package.json          # Root package.json
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Query** - Data fetching and caching

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-origin resource sharing

### PWA Features
- **Service Worker** - Offline functionality
- **Web App Manifest** - Installable app
- **IndexedDB** - Local data storage
- **Background Sync** - Sync when online

## 📱 PWA Installation

### Desktop (Chrome/Edge)
1. Visit the app in your browser
2. Look for the install icon in the address bar
3. Click "Install" to add to your desktop

### Mobile (iOS/Android)
1. Open the app in your mobile browser
2. Tap the "Add to Home Screen" option
3. The app will be installed like a native app

## 🔧 Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run client` - Start only the frontend development server
- `npm run server` - Start only the backend development server
- `npm run build` - Build the frontend for production
- `npm start` - Start the production server
- `npm run install-all` - Install dependencies for all packages

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Nutrition
- `GET /api/nutrition/search?q=food` - Search for nutrition data
- `GET /api/nutrition/food/:id` - Get specific food details

### Meal Plans
- `GET /api/mealplans` - Get user's meal plans
- `POST /api/mealplans` - Create new meal plan
- `PUT /api/mealplans/:id` - Update meal plan
- `DELETE /api/mealplans/:id` - Delete meal plan

## 🔒 Environment Variables

Create a `.env` file in the `server` directory:

```env
# Database
MONGO_URI=mongodb://localhost:27017/nutrition-planner

# JWT
JWT_SECRET=your-super-secret-jwt-key

# Nutrition API
NUTRITION_API_KEY=your-nutrition-api-key

# Server
PORT=5000
NODE_ENV=development
```

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build the frontend: `npm run build`
2. Deploy the `client/dist` folder
3. Set environment variables for API URL

### Backend (Railway/Heroku)
1. Set up MongoDB Atlas
2. Configure environment variables
3. Deploy the `server` folder

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**John Oni // Digital Architect**
- GitHub: [@digitaljohn](https://github.com/digitaljohn)
- Website: [digitaljohn.pro](https://digitaljohn.pro)

## 🙏 Acknowledgments

- Nutrition data provided by [Nutritionix API](https://www.nutritionix.com/)
- Icons by [Heroicons](https://heroicons.com/)
- UI inspiration from modern nutrition apps

---

**Eat Smart. Live Light.** 🥗