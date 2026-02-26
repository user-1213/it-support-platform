# START HERE - Complete Project Setup & Run Guide

Welcome! This document tells you EXACTLY how to get your IT Support Platform running in 30 minutes.

---

## Your Project is Ready

You have a **complete, production-ready IT Support Platform** with:
- 3 professional dashboards (Employee, Agent, Admin)
- RAG system using OpenAI embeddings
- 1800 tech support records ready to import
- Real-time analytics and reporting
- Professional dark theme UI
- Complete source code and documentation

---

## Quick Timeline

| Step | Time | What You Do |
|------|------|-----------|
| Prerequisites | 5 min | Install Node.js, pnpm, Git |
| Clone | 2 min | Download code from GitHub |
| Setup | 5 min | Copy .env.local, add API key |
| Database | 5 min | Start MongoDB and Chroma |
| Install | 5 min | `pnpm install` |
| Run | 2 min | `pnpm dev` |
| **TOTAL** | **~30 min** | Your project is running! |

---

## Step 0: Prerequisites (Do This First)

Check you have these installed:

### 1. Git
```bash
git --version
# Should show: git version 2.30+
# If not: https://git-scm.com/download
```

### 2. Node.js (18+ or 20+)
```bash
node --version
# Should show: v18.0.0 or higher
# If not: https://nodejs.org/ (get LTS version)
```

### 3. pnpm
```bash
npm install -g pnpm
pnpm --version
# Should show: 8.0+
```

### 4. VS Code
- Download: https://code.visualstudio.com/
- Or use your preferred code editor

**All missing? Install them now, then continue.**

---

## Step 1: Clone Repository (2 minutes)

### In Terminal or PowerShell:

```bash
# Go to where you want the project
cd ~/projects  # or any folder you prefer

# Clone the repository
git clone https://github.com/YOUR_USERNAME/it-support-platform.git

# Enter the folder
cd it-support-platform

# Open in VS Code
code .
```

**Verify:** You should see the folder structure in VS Code with `app/`, `server/`, `scripts/` folders.

---

## Step 2: Setup Environment (5 minutes)

### In VS Code:

1. Press `Ctrl + ``  to open terminal
2. Create `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```
3. Open `.env.local` and update:

```env
# Add your ACTUAL OpenAI API key here (required)
OPENAI_API_KEY=sk-your-actual-key-here

# Add your actual MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/it-support

# Chroma settings (leave as-is for local development)
CHROMA_SERVER_HOST=localhost
CHROMA_SERVER_PORT=8000
CHROMA_COLLECTION_NAME=kb_vectors

# Keep rest as default
```

### Get OpenAI API Key:
1. Go to: https://platform.openai.com/api-keys
2. Sign in / create account
3. Click "Create new secret key"
4. Copy it (looks like: `sk-proj-abc...`)
5. Paste in `.env.local`

**Important:** Save the file (Ctrl + S)

---

## Step 3: Start Databases (5 minutes)

### Open 2 New Terminals

In VS Code, you need 2 additional terminals running:

**Terminal #1 - MongoDB:**
```bash
# Option A: If MongoDB installed locally
mongod

# Option B: If using MongoDB Atlas (cloud)
# Just ensure connection string in .env.local is set
```

**Terminal #2 - Chroma Vector DB:**
```bash
# Make sure you're in project folder
cd ~/projects/it-support-platform

# Start Chroma
chroma run --path ./chroma-data
```

**Keep both terminals running** (don't close them)

---

## Step 4: Install Dependencies (5 minutes)

In your main terminal (Terminal #3):

```bash
# Make sure you're in project root
cd ~/projects/it-support-platform

# Install all packages
pnpm install

# Wait for completion (should see: "Packages installed successfully")
```

---

## Step 5: Start Development Server (2 minutes)

In the same terminal:

```bash
# Run development server
pnpm dev

# You should see:
# ✓ Ready in 1.2s
# ✓ Local:   http://localhost:3000
```

**Keep this terminal running** (don't close it)

---

## Step 6: Open Application

Open your browser and go to:

```
http://localhost:3000
```

You should see your IT Support Platform!

### Demo Login:

Click "Login" or use these credentials:

**Employee:** employee@company.com / demo123  
**Agent:** agent@company.com / demo123  
**Admin:** admin@company.com / demo123

---

## Step 7: Import Your 1800 Records (Optional)

To import your tech support dataset:

**Terminal #4 (new terminal):**
```bash
cd ~/projects/it-support-platform
pnpm seed

# Wait for completion (takes 2-5 minutes)
```

---

## Terminal Setup Overview

You should have **3-4 terminals** running:

```
[Terminal 1] MongoDB running (mongod command)
[Terminal 2] Chroma running (chroma run command)  
[Terminal 3] Next.js dev server running (pnpm dev)
[Terminal 4] Seed script (optional, for importing data)
```

---

## Project Structure

```
it-support-platform/
├── app/                    # Frontend (Next.js)
│   ├── page.tsx           # Home page
│   ├── login/page.tsx     # Login
│   ├── dashboard/         # 3 dashboards
│   │   ├── employee/
│   │   ├── agent/
│   │   └── admin/
│   └── api/               # API routes
├── server/                # Backend (Express)
│   ├── services/          # AI & Vector DB
│   └── routes/            # API logic
├── scripts/               # Seed script
├── package.json           # Dependencies
├── .env.local            # Your config (YOU CREATE)
└── README.md             # Full docs
```

---

## What You Can Do Now

### As Employee:
- ✅ Create support tickets
- ✅ See AI suggestions
- ✅ Track ticket status
- ✅ View similar past tickets

### As Agent:
- ✅ View AI-prioritized queue
- ✅ See suggested resolutions
- ✅ Add notes and updates
- ✅ Assign to teams

### As Admin:
- ✅ View real-time analytics
- ✅ Agent performance metrics
- ✅ 30-day trends
- ✅ Export reports

---

## Features That Work Immediately

1. **RAG System** - Shows past tickets with similar issues
2. **AI Classification** - Automatically categorizes and prioritizes
3. **Confidence Scoring** - Shows accuracy of recommendations
4. **Knowledge Base** - Connects to resolved solutions
5. **Real-time Updates** - Live dashboard changes
6. **Analytics** - Complete reporting system

---

## Common Issues & Quick Fixes

### "Port 3000 already in use"
```bash
PORT=3001 pnpm dev
```

### "Cannot connect to MongoDB"
- Check MongoDB is running (mongod command in Terminal 1)
- Check `.env.local` has correct MONGODB_URI

### "Chroma connection error"
- Check Chroma is running (chroma run command in Terminal 2)
- Check CHROMA_SERVER_HOST=localhost and PORT=8000 in .env.local

### "OpenAI API error"
- Check API key in `.env.local` starts with `sk-`
- Verify key is correct from https://platform.openai.com/api-keys
- Check you have credits/active account

---

## Documentation Files

Read these in order:

1. **This file (START_HERE.md)** ← You are here
2. **SETUP_VSCODE_COMPLETE.md** - Detailed setup guide
3. **GIT_PUSH_GUIDE.md** - How to push to GitHub
4. **RAG_SUMMARY.md** - How RAG system works
5. **README.md** - Full project documentation
6. **DEPLOYMENT.md** - Production deployment

---

## Next Steps After Getting Running

### Test Everything:
1. Create a test ticket as Employee
2. View it as Agent
3. Check analytics as Admin
4. Try RAG (AI suggestions)

### Import Your Data:
```bash
pnpm seed
# Imports 1800 records with RAG embeddings
```

### Deploy to Production:
See **DEPLOYMENT.md** for:
- Vercel (easiest, 1-click)
- AWS
- Google Cloud
- Azure
- Self-hosted

### Customize:
- Change colors in `/app/globals.css`
- Add your logo in `/public/`
- Modify categories in code
- Add your company name

---

## Your Exact Command List

Copy and paste these commands in order:

```bash
# Step 1: Clone
git clone https://github.com/YOUR_USERNAME/it-support-platform.git
cd it-support-platform
code .

# Step 2: Setup env
cp .env.example .env.local
# Edit .env.local and add OPENAI_API_KEY

# Step 3: Terminal 1 (keep running)
mongod

# Step 4: Terminal 2 (keep running)
chroma run --path ./chroma-data

# Step 5: Terminal 3 (main)
pnpm install
pnpm dev

# Step 6: Browser
# Open http://localhost:3000

# Step 7: Optional - Import data
pnpm seed
```

---

## What's Included

### Code
- ✅ Complete frontend (Next.js 16)
- ✅ Complete backend (Express)
- ✅ RAG system (OpenAI embeddings)
- ✅ 3 dashboards with UI
- ✅ 15+ API endpoints
- ✅ Authentication system
- ✅ Real-time analytics

### Documentation
- ✅ 15+ markdown files
- ✅ Setup guides
- ✅ API documentation
- ✅ Deployment guides
- ✅ RAG examples
- ✅ Troubleshooting

### Data
- ✅ 1800 sample records
- ✅ Demo accounts
- ✅ Sample tickets
- ✅ Seed script

### Production Ready
- ✅ TypeScript throughout
- ✅ Error handling
- ✅ Input validation
- ✅ Security best practices
- ✅ Performance optimized
- ✅ Professional UI/UX

---

## Support

If you get stuck:

1. **Check Terminals** - Are all 3 running without errors?
2. **Check .env.local** - Is OpenAI key set? MongoDB URI correct?
3. **Check Logs** - Look at terminal output for error messages
4. **Read Documentation** - Check the .md files for answers
5. **Common Issues** - See section above for quick fixes

---

## Success Indicators

When everything works, you'll see:

✅ Browser shows landing page  
✅ Can login with demo credentials  
✅ Can create ticket as Employee  
✅ See AI suggestions (RAG working)  
✅ Agent dashboard shows tickets  
✅ Admin dashboard shows analytics  

**If you see all of these, you're done!** 🎉

---

## You're All Set!

Your IT Support Platform is ready to run. Follow the command list above and you'll be up and running in 30 minutes.

**Questions?** Check the documentation files or look at the console output for specific errors.

**Ready?** Open your terminal and start! 🚀

---

## TL;DR (Ultra-Quick Version)

```bash
# 1. Prerequisites: Install Node.js, pnpm, Git
# 2. Clone & open
git clone https://github.com/YOUR_USERNAME/it-support-platform.git
cd it-support-platform
code .

# 3. Setup
cp .env.local .env.example  
# Edit .env.local - add OPENAI_API_KEY

# 4. Run 3 commands in separate terminals:
mongod                              # Terminal 1
chroma run --path ./chroma-data    # Terminal 2  
pnpm install && pnpm dev           # Terminal 3

# 5. Open browser
http://localhost:3000

# Done! 🎉
```
