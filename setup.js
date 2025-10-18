#!/usr/bin/env node

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

console.log('🚀 Setting up Nutrition Planner PWA...\n')

// Check if Node.js version is compatible
const nodeVersion = process.version
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0])

if (majorVersion < 16) {
  console.error('❌ Node.js version 16 or higher is required. Current version:', nodeVersion)
  process.exit(1)
}

console.log('✅ Node.js version check passed')

// Create environment files
const createEnvFiles = () => {
  console.log('\n📝 Creating environment files...')
  
  // Server .env
  const serverEnvPath = path.join(__dirname, 'server', '.env')
  if (!fs.existsSync(serverEnvPath)) {
    const serverEnvContent = `# Database Configuration
MONGO_URI=mongodb://localhost:27017/nutrition-planner
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/nutrition-planner

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random-${Date.now()}
JWT_EXPIRE=7d

# Nutrition API Configuration
NUTRITION_API_KEY=your-nutrition-api-key-here
NUTRITION_API_URL=https://api.nutritionix.com/v1_1

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CLIENT_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`
    fs.writeFileSync(serverEnvPath, serverEnvContent)
    console.log('✅ Created server/.env')
  } else {
    console.log('⚠️  server/.env already exists, skipping...')
  }

  // Client .env
  const clientEnvPath = path.join(__dirname, 'client', '.env')
  if (!fs.existsSync(clientEnvPath)) {
    const clientEnvContent = `# API Configuration
VITE_API_URL=http://localhost:5000/api

# App Configuration
VITE_APP_NAME=NutriPlan
VITE_APP_VERSION=1.0.0

# PWA Configuration
VITE_PWA_NAME=NutriPlan - Smart Meal Planner
VITE_PWA_SHORT_NAME=NutriPlan
VITE_PWA_DESCRIPTION=Plan your daily and weekly meals based on nutrition goals with AI assistance.

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true
`
    fs.writeFileSync(clientEnvPath, clientEnvContent)
    console.log('✅ Created client/.env')
  } else {
    console.log('⚠️  client/.env already exists, skipping...')
  }
}

// Install dependencies
const installDependencies = () => {
  console.log('\n📦 Installing dependencies...')
  
  try {
    console.log('Installing root dependencies...')
    execSync('npm install', { stdio: 'inherit' })
    
    console.log('Installing server dependencies...')
    execSync('cd server && npm install', { stdio: 'inherit' })
    
    console.log('Installing client dependencies...')
    execSync('cd client && npm install', { stdio: 'inherit' })
    
    console.log('✅ All dependencies installed successfully')
  } catch (error) {
    console.error('❌ Error installing dependencies:', error.message)
    process.exit(1)
  }
}

// Create basic icon files (placeholder)
const createIcons = () => {
  console.log('\n🎨 Creating placeholder icons...')
  
  const iconsDir = path.join(__dirname, 'client', 'public', 'icons')
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true })
  }
  
  // Create a simple placeholder icon
  const iconSizes = [72, 96, 128, 144, 152, 192, 384, 512]
  
  iconSizes.forEach(size => {
    const iconPath = path.join(iconsDir, `icon-${size}x${size}.png`)
    if (!fs.existsSync(iconPath)) {
      // Create a simple SVG placeholder
      const svgContent = `<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size}" height="${size}" fill="#22c55e"/>
        <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="white" font-family="Arial" font-size="${size/3}" font-weight="bold">N</text>
      </svg>`
      
      // For now, just create a text file as placeholder
      fs.writeFileSync(iconPath.replace('.png', '.svg'), svgContent)
    }
  })
  
  console.log('✅ Placeholder icons created')
  console.log('⚠️  Note: Replace placeholder icons with actual PNG files for production')
}

// Main setup function
const setup = () => {
  try {
    createEnvFiles()
    installDependencies()
    createIcons()
    
    console.log('\n🎉 Setup completed successfully!')
    console.log('\n📋 Next steps:')
    console.log('1. Update the environment variables in server/.env and client/.env')
    console.log('2. Set up MongoDB (local or MongoDB Atlas)')
    console.log('3. Get a Nutrition API key from https://www.nutritionix.com/')
    console.log('4. Replace placeholder icons in client/public/icons/ with actual PNG files')
    console.log('5. Run the development server: npm run dev')
    console.log('\n🚀 Happy coding!')
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message)
    process.exit(1)
  }
}

// Run setup
setup()
