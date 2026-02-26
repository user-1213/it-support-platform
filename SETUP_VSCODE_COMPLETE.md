# Complete Step-by-Step Guide: Running IT Support Platform in VS Code

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Clone Repository](#clone-repository)
3. [Install Dependencies](#install-dependencies)
4. [Setup Environment Variables](#setup-environment-variables)
5. [Setup Databases](#setup-databases)
6. [Run Development Server](#run-development-server)
7. [Verify Installation](#verify-installation)
8. [Seed Your Data](#seed-your-data)
9. [Access the Application](#access-the-application)
10. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you start, ensure you have these installed on your machine:

### Required Software:
1. **Git** (version 2.30+)
   - Download: https://git-scm.com/download
   - Verify: `git --version`

2. **Node.js** (version 18+ or 20+)
   - Download: https://nodejs.org/
   - Choose LTS version
   - Verify: `node --version`

3. **pnpm** (package manager)
   ```bash
   npm install -g pnpm@latest
   pnpm --version
   # Should be 8.0+
   ```

4. **VS Code** (or any code editor)
   - Download: https://code.visualstudio.com/

5. **MongoDB** (choose one option)
   - **Option A:** Local installation (https://www.mongodb.com/try/download/community)
   - **Option B:** MongoDB Atlas (cloud) - Free tier available at https://www.mongodb.com/cloud/atlas

6. **Chroma Vector Database**
   - Installation covered in this guide

7. **OpenAI API Key**
   - Get free/paid credits at https://platform.openai.com/api-keys
   - Required for embeddings and AI features

---

## Clone Repository

### Step 1: Open Terminal/Command Prompt

**On Windows:**
- Right-click on Desktop → Open PowerShell here
- Or: Start Menu → Search "Command Prompt" or "PowerShell"

**On Mac/Linux:**
- Press `Cmd + Space` → type "Terminal" → Enter

### Step 2: Navigate to Where You Want the Project

```bash
# Create a projects folder (optional but recommended)
mkdir ~/projects
cd ~/projects
```

### Step 3: Clone the Repository

```bash
# Clone from GitHub (replace USERNAME with your actual GitHub username)
git clone https://github.com/USERNAME/it-support-platform.git

# Navigate into the project folder
cd it-support-platform

# Verify you're in the right location
pwd  # Mac/Linux - should show: /path/to/projects/it-support-platform
# or
cd   # Windows - should show: C:\path\to\projects\it-support-platform
```

### Step 4: Open in VS Code

```bash
# Open the project in VS Code
code .
```

VS Code should open with the project loaded. You should see:
```
it-support-platform
├── app/
├── server/
├── scripts/
├── public/
├── components/
├── package.json
├── README.md
└── ... other files
```

---

## Install Dependencies

### Step 1: Check Your Package Manager

In VS Code, open a new terminal:
- Press: `Ctrl + `` (backtick)
- Or: Terminal → New Terminal

Verify you're in the project root:
```bash
pwd  # Should show: .../it-support-platform
ls   # Should show files and folders listed above
```

### Step 2: Install All Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# This will:
# - Download 400+ packages
# - Create node_modules/ folder
# - Generate pnpm-lock.yaml file
# - Take 2-5 minutes depending on internet speed
```

**Wait for completion.** You'll see:
```
✓ Packages installed successfully
Progress [████████████████████████] 100%
```

### Step 3: Verify Installation

```bash
# Check if key packages are installed
pnpm list express
pnpm list next
pnpm list openai
pnpm list mongodb

# All should show version numbers (no errors)
```

---

## Setup Environment Variables

### Step 1: Create `.env.local` File

In VS Code:
- Right-click in file explorer → New File
- Name it: `.env.local`

**OR** in terminal:
```bash
# Copy the example file
cp .env.example .env.local

# Open it for editing
code .env.local
```

### Step 2: Add Your Configuration

Copy and paste this into `.env.local`:

```env
# Application
NEXT_PUBLIC_APP_NAME="IT Support Platform"
NEXT_PUBLIC_API_URL="http://localhost:3000"
NODE_ENV="development"

# OpenAI Configuration (REQUIRED - Add your actual API key)
OPENAI_API_KEY=sk-your-actual-key-here
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_LLM_MODEL=gpt-4-turbo

# MongoDB Configuration (choose one option)
# OPTION A: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/it-support

# OPTION B: MongoDB Atlas (Cloud) - Replace with your connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/it-support?retryWrites=true&w=majority

# Chroma Vector Database
CHROMA_SERVER_HOST=localhost
CHROMA_SERVER_PORT=8000
CHROMA_COLLECTION_NAME=kb_vectors

# JWT Secret (generate a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Port Configuration
PORT=5000
NEXT_PUBLIC_PORT=3000

# Features
ENABLE_SOCKET_IO=true
ENABLE_RAG=true
ENABLE_ANALYTICS=true
```

### Step 3: Add Your OpenAI API Key

1. Go to: https://platform.openai.com/api-keys
2. Sign in or create account
3. Click "Create new secret key"
4. Copy the key (looks like: `sk-...`)
5. Replace `sk-your-actual-key-here` with your actual key

**Example:**
```env
OPENAI_API_KEY=sk-proj-abcd1234efgh5678ijkl9012mnop
```

### Step 4: Choose Your MongoDB Option

**Option A: Local MongoDB (Simpler for development)**

Keep as is:
```env
MONGODB_URI=mongodb://localhost:27017/it-support
```

**Option B: MongoDB Atlas (Cloud - Easiest)**

1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster (free tier)
4. Get connection string (looks like):
   ```
   mongodb+srv://username:password@cluster0.mongodb.net/it-support?retryWrites=true&w=majority
   ```
5. Replace the MONGODB_URI in `.env.local`

### Step 5: Save `.env.local`

Press `Ctrl + S` (or `Cmd + S` on Mac)

---

## Setup Databases

### Database Option A: Local MongoDB

#### Step 1: Install MongoDB Community Edition

**On Windows:**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Run the installer
# Choose: Complete Setup
# Leave defaults
# Install MongoDB Compass (optional but helpful)
```

**On Mac (using Homebrew):**
```bash
# Install Homebrew first if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community
```

**On Linux (Ubuntu/Debian):**
```bash
# Add MongoDB repo
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
```

#### Step 2: Verify MongoDB is Running

```bash
# In a new terminal, connect to MongoDB
mongosh

# You should see:
# > (waiting for input)

# Type exit to quit
exit
```

### Database Option B: MongoDB Atlas (Cloud)

#### Step 1: Create MongoDB Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas
2. Sign up (free)
3. Create organization
4. Create cluster:
   - Select "Free" tier
   - Choose cloud provider (AWS/Google/Azure - any)
   - Choose region closest to you
   - Click "Create Deployment"

#### Step 2: Get Connection String

1. In MongoDB Atlas dashboard
2. Click "Clusters" → Your cluster name
3. Click "Connect" button
4. Choose "Drivers" → "Node.js"
5. Copy connection string (looks like):
   ```
   mongodb+srv://username:password@cluster.mongodb.net/it-support?retryWrites=true&w=majority
   ```
6. Replace in your `.env.local` MONGODB_URI

#### Step 3: Create Database User

1. In MongoDB Atlas → "Database Access"
2. Click "Add New Database User"
3. Username: `admin`
4. Password: Create a strong password (copy and save it)
5. Click "Add User"
6. Update connection string with username:password

---

## Setup Chroma Vector Database

### Step 1: Open New Terminal in VS Code

Press `Ctrl + `` to open another terminal

### Step 2: Install Chroma

```bash
# Option A: Using pip (Python package manager)
pip install chroma-db

# Option B: Using Docker (if you have Docker installed)
docker run -p 8000:8000 ghcr.io/chroma-core/chroma:latest

# Option C: Direct installation
python -m pip install chroma-db
```

### Step 3: Start Chroma Server

In a separate terminal (NOT the one where you'll run the app):

```bash
# Start Chroma server
chroma run --path ./chroma-data

# You should see:
# Uvicorn running on http://0.0.0.0:8000
# Keep this terminal open and running
```

**This terminal must stay running while developing.**

---

## Run Development Server

### Step 1: Open Main Terminal

In VS Code, make sure you have a terminal in the project root:

```bash
# Verify location
pwd  # Should show: .../it-support-platform

# Check files exist
ls app/page.tsx
ls server/index.ts
```

### Step 2: Start the Development Server

```bash
# Run the development server
pnpm dev

# You should see:
# ✓ Ready in 1.2s
# ✓ Local:        http://localhost:3000
# ✓ API running on port 5000
```

**Do NOT close this terminal. Keep it running.**

---

## Verify Installation

### Step 1: Check Services are Running

You should have 3 terminals open and running:

**Terminal 1 - MongoDB:**
```bash
mongod  # or systemctl status mongod
# Shows: "Waiting for connections on port 27017"
```

**Terminal 2 - Chroma:**
```bash
chroma run --path ./chroma-data
# Shows: "Uvicorn running on http://0.0.0.0:8000"
```

**Terminal 3 - Next.js App:**
```bash
pnpm dev
# Shows: "Ready in 1.2s"
# Shows: "API listening on port 5000"
```

### Step 2: Open Application in Browser

1. Open your web browser
2. Go to: **http://localhost:3000**

You should see the IT Support Platform landing page with:
- Navigation menu
- Feature highlights
- "Get Started" button
- Professional dark theme

### Step 3: Test Login

1. Click "Login" or "Get Started"
2. You should see the login page
3. Click "Use Demo Account" button
4. You're logged in as Employee

If you see this, everything is working correctly!

---

## Seed Your Data (Import 1800 Records)

### Step 1: Prepare CSV Data

Make sure your CSV file is in the project root:
```
it-support-platform/
├── tech_support_dataset.csv  ← Place your CSV here
├── app/
├── server/
└── ...
```

### Step 2: Run Seed Script

In a NEW terminal (Terminal 4):

```bash
# Navigate to project
cd ~/projects/it-support-platform

# Run the seed script
pnpm seed

# Output:
# ✓ Connecting to MongoDB...
# ✓ Seeding 1800 records...
# ✓ Creating embeddings with OpenAI...
# ✓ Storing in Chroma vector DB...
# ✓ Completed: 1800 records imported
```

**This will take 2-5 minutes** (depends on OpenAI API speed)

### Step 3: Verify Data Imported

```bash
# Open MongoDB Compass (if installed)
# OR use mongosh:
mongosh

# In MongoDB shell:
use it-support
db.tickets.countDocuments()  # Should show: 1800
exit
```

---

## Access the Application

### Login with Demo Accounts

1. Go to: **http://localhost:3000/login**

2. Use any of these demo accounts:

**Employee Account:**
- Email: `employee@company.com`
- Password: `demo123`

**Agent Account:**
- Email: `agent@company.com`
- Password: `demo123`

**Admin Account:**
- Email: `admin@company.com`
- Password: `demo123`

### Explore Features

**Employee Dashboard** (`/dashboard/employee`):
- Create new tickets
- View your tickets
- See AI suggestions
- Track status

**Agent Dashboard** (`/dashboard/agent`):
- View AI-prioritized queue
- See similar past tickets
- Suggested resolutions
- Assignment and notes

**Admin Dashboard** (`/dashboard/admin`):
- Real-time analytics
- Performance metrics
- Agent statistics
- Trend analysis

### Test RAG System

1. Go to Employee Dashboard
2. Create a ticket with issue: "Cannot connect to VPN"
3. Wait 2 seconds
4. See AI suggestions:
   - Similar past tickets
   - Knowledge base articles
   - Suggested resolution
   - Confidence score

---

## Project Structure Overview

```
it-support-platform/
├── app/                          # Next.js frontend
│   ├── page.tsx                 # Landing page
│   ├── login/page.tsx           # Login page
│   ├── dashboard/
│   │   ├── employee/page.tsx    # Employee dashboard
│   │   ├── agent/page.tsx       # Agent dashboard
│   │   └── admin/page.tsx       # Admin dashboard
│   ├── api/                     # API routes
│   │   ├── auth/                # Authentication
│   │   ├── tickets/             # Ticket management
│   │   ├── rag/                 # RAG retrieval
│   │   └── analytics/           # Analytics
│   ├── globals.css              # Global styles
│   └── layout.tsx               # Root layout
├── server/                       # Express backend
│   ├── index.ts                 # Server entry point
│   ├── services/
│   │   ├── vector-db.ts         # Chroma/OpenAI embeddings
│   │   └── ai-classification.ts # AI/RAG logic
│   └── routes/
│       ├── tickets.ts           # Ticket routes
│       ├── auth.ts              # Auth routes
│       └── knowledge-base.ts    # KB routes
├── scripts/
│   └── seed-data.ts             # Import CSV data
├── components/                   # React components
├── public/                       # Static assets
├── .env.local                   # Environment variables (YOU CREATE THIS)
├── .env.example                 # Template
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── next.config.mjs              # Next.js config
├── README.md                    # Full documentation
├── RAG_SUMMARY.md               # RAG system docs
└── ... more files
```

---

## Common Commands

```bash
# Development
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server

# Scripts
pnpm seed             # Import 1800 records from CSV
pnpm lint             # Check for code issues
pnpm type-check       # Check TypeScript types

# Database
mongosh               # Open MongoDB shell
mongo localhost:27017 # Connect to local MongoDB

# Chroma
chroma run --path ./chroma-data  # Start Chroma server

# Git
git status                        # Check changes
git add .                         # Stage changes
git commit -m "Your message"      # Commit
git push                          # Push to GitHub
```

---

## Troubleshooting

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Stop the process using port 3000
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Kill the process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows

# OR use different port
PORT=3001 pnpm dev
```

### Issue: "Cannot connect to MongoDB"

**Check 1: MongoDB is running**
```bash
# Mac
brew services list  # mongod should show "started"

# Linux
sudo systemctl status mongod

# Windows
# Open Services → MongoDB Community Server → should be "Running"
```

**Check 2: Correct connection string in `.env.local`**
```
MONGODB_URI=mongodb://localhost:27017/it-support
# Should NOT have username/password for local MongoDB
```

**Check 3: Create test document**
```bash
mongosh
use it-support
db.test.insertOne({ test: true })
db.test.findOne()  # Should return document
exit
```

### Issue: "Chroma connection error"

**Check:**
```bash
# Is Chroma running?
# Check Terminal 2 - should show "Uvicorn running"

# Test Chroma connection
curl http://localhost:8000/api/v1/version

# Should return: {"version": "..."}
```

### Issue: "OpenAI API error / Invalid API key"

**Check:**
1. Go to https://platform.openai.com/account/api-keys
2. Verify your key is active
3. Check your key starts with `sk-`
4. Make sure `.env.local` has exact key (no extra spaces)
5. You have credits/free trial active

### Issue: "Seed fails / 1800 records not importing"

**Check:**
```bash
# Is MongoDB running?
mongosh
db.tickets.countDocuments()  # Check count

# Is OpenAI API working?
# Check console logs for error messages

# Is CSV file in correct location?
ls tech_support_dataset.csv
```

### Issue: "Dependencies not installing / npm errors"

**Solution:**
```bash
# Clear cache
pnpm store prune
rm -rf node_modules
rm pnpm-lock.yaml

# Reinstall
pnpm install

# Or use npm instead
npm install
```

### Issue: "RAG not returning suggestions"

**Check:**
1. Is Chroma running? (Terminal 2)
2. Have you run seed script? (`pnpm seed`)
3. Is OpenAI API key correct?
4. Check browser console for errors (F12)
5. Check terminal logs for error messages

---

## Next Steps

After successful setup:

1. **Explore the Dashboards**
   - Create tickets as employee
   - Review as agent
   - View analytics as admin

2. **Test RAG System**
   - Create multiple tickets
   - Watch AI suggestions improve
   - See past ticket connections

3. **Deploy to Production**
   - See DEPLOYMENT.md for options
   - Deploy to Vercel (easiest)
   - Or self-host on AWS/GCP/Azure

4. **Customize**
   - Add your company logo
   - Modify colors in globals.css
   - Add custom categories
   - Configure your rules

---

## Support & Documentation

- **Full Project Guide:** `README.md`
- **RAG System Guide:** `RAG_SUMMARY.md`
- **Deployment Guide:** `DEPLOYMENT.md`
- **Quick Start:** `QUICK_START.md`
- **Installation Checklist:** `INSTALLATION_CHECKLIST.md`

---

## You're Ready!

You now have everything needed to run the IT Support Platform with:
- 3-dashboard system (Employee, Agent, Admin)
- AI-powered ticket classification
- RAG system with 1800+ past tickets
- Real-time analytics
- Knowledge base integration

**Questions?** Check the documentation files or review the console output for specific errors.

Happy coding! 🚀
