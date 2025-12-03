# IAS 2 Survival Reviewer - Deployment Guide

This is a web-based survival quiz app for Information Assurance and Security 2.

## Prerequisites

1. **Supabase Setup**:
   - Create a project on [Supabase](https://supabase.com)
   - Run the SQL found in `schema.sql` in the Supabase SQL Editor
   - Copy your `SUPABASE_URL` and `SUPABASE_ANON_KEY`
   - **Important**: Configure Authentication → Providers → Email:
     - Enable "Enable Email provider"
     - Enable "Enable Email Signup" ✓
     - Disable "Confirm email"

2. **GitHub Setup**:
   - Create a new repository on GitHub
   - Upload all project files (except `node_modules` and `.env`)

---

## Deploy on Digital Ocean App Platform

### Step 1: Create App

1. Go to [Digital Ocean App Platform](https://cloud.digitalocean.com/apps)
2. Click **"Create App"**
3. Select **"GitHub"** as the source
4. Choose your repository
5. Select the branch (usually `main` or `master`)

### Step 2: Configure Build Settings

Digital Ocean should auto-detect the Dockerfile. If not, configure:

- **Resource Type**: Web Service
- **Environment**: Docker
- **Dockerfile Path**: `Dockerfile`
- **HTTP Port**: `3000`
- **Build Command**: (leave blank, uses Dockerfile)
- **Run Command**: (leave blank, uses Dockerfile CMD)

### Step 3: Configure Environment Variables

In the "Environment Variables" section, add:

```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
PORT=3000
```

**Important**: Make sure these are set as environment variables, not in the code!

### Step 4: Choose Plan & Region

- **Plan**: Basic ($5/month is sufficient for this app)
- **Region**: Choose closest to your users (e.g., SFO, NYC, SGP for Singapore)

### Step 5: Deploy

1. Click **"Create Resources"**
2. Wait for the build and deployment (2-5 minutes)
3. Digital Ocean will provide a URL like: `https://your-app-name.ondigitalocean.app`

### Step 6: Configure Custom Domain (Optional)

1. Go to your app's Settings → Domains
2. Add your custom domain
3. Update your domain's DNS records as instructed

---

## Deploy on Render

### Step 1: Create Web Service

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: ias2-reviewer
   - **Runtime**: Docker
   - **Region**: Singapore (or closest to users)
   - **Branch**: main

### Step 2: Environment Variables

Add these environment variables:

```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
PORT=3000
```

### Step 3: Deploy

1. Click **"Create Web Service"**
2. Wait for deployment
3. Access your app at the provided URL

---

## Deploy with Docker (Self-Hosted)

### Prerequisites
- Docker installed on your server
- Server with at least 512MB RAM

### Quick Start

1. Clone the repository:
```bash
git clone <your-repo-url>
cd IAS2REVIEWER
```

2. Create `.env` file:
```bash
cat > .env << EOF
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
PORT=3000
EOF
```

3. Build and run:
```bash
chmod +x start.sh
./start.sh
```

Or use the interactive manager:
```bash
chmod +x docker-manager.sh
./docker-manager.sh
```

4. Access at `http://localhost:3000`

### Docker Commands (Manual)

**Build:**
```bash
docker build -t ias2-reviewer .
```

**Run:**
```bash
docker run -d -p 3000:3000 \
  -e SUPABASE_URL=your_url \
  -e SUPABASE_KEY=your_key \
  --name ias2-reviewer-container \
  ias2-reviewer
```

**Stop:**
```bash
docker stop ias2-reviewer-container
```

**View logs:**
```bash
docker logs -f ias2-reviewer-container
```

---

## Game Features

- **Login**: Username/Password authentication via Supabase
- **Security**: Requires Quiz Code `IAS2REVIEWER`
- **Gameplay**: Infinite loop, 3 lives, high score tracking
- **Leaderboard**: Global high scores stored in Supabase

## Troubleshooting

### App fails to start
- Check environment variables are set correctly
- Verify Supabase credentials are valid
- Check logs: `docker logs ias2-reviewer-container`

### Login/Register not working
- Ensure email confirmation is disabled in Supabase
- Verify `schema.sql` was executed in Supabase
- Check browser console for errors

### Database errors
- Run `schema.sql` in Supabase SQL Editor
- Verify Row Level Security policies are enabled
- Check that the user has proper permissions

---

## Security Notes

- Never commit `.env` file to git
- Keep Supabase keys secure
- Use environment variables for all sensitive data
- The app runs as non-root user in Docker for security
