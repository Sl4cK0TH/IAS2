# Digital Ocean Deployment Checklist

## ✅ Pre-Deployment Checklist

### 1. Code Review
- [x] Dockerfile is optimized and production-ready
- [x] `.dockerignore` file exists to exclude unnecessary files
- [x] Server uses `process.env.PORT` for dynamic port binding
- [x] Environment variables are NOT hardcoded in the code
- [x] Non-root user is used in Docker container
- [x] Health check is configured in Dockerfile

### 2. Supabase Setup
- [ ] Supabase project created
- [ ] `schema.sql` executed in Supabase SQL Editor
- [ ] Leaderboard table created successfully
- [ ] Row Level Security (RLS) policies enabled
- [ ] **Authentication → Providers → Email** configured:
  - [ ] Email provider **ENABLED**
  - [ ] Email signup **ENABLED** (Critical!)
  - [ ] Email confirmation **DISABLED**
- [ ] SUPABASE_URL copied
- [ ] SUPABASE_KEY (anon key) copied

### 3. Repository Setup
- [ ] GitHub repository created
- [ ] All files committed (except `.env` and `node_modules`)
- [ ] `.gitignore` properly excludes sensitive files
- [ ] Repository is accessible from Digital Ocean

---

## 🚀 Digital Ocean Deployment Steps

### Step 1: Create App
1. Go to https://cloud.digitalocean.com/apps
2. Click "Create App"
3. Choose "GitHub" as source
4. Authorize Digital Ocean to access your repository
5. Select your repository: `<your-username>/IAS2REVIEWER`
6. Select branch: `main` or `master`
7. Click "Next"

### Step 2: Configure Resources
1. **Detect Dockerfile**: Should auto-detect (if not, check "Dockerfile detected")
2. **Resource Type**: Web Service
3. **Name**: `ias2-reviewer` (or your preferred name)
4. **HTTP Port**: `3000`
5. Click "Edit Plan" if needed (Basic $5/month is sufficient)

### Step 3: Environment Variables
Click "Edit" next to your web service, then go to "Environment Variables":

Add these variables:
```
SUPABASE_URL=https://wslgtrvlewdgjwgoopbo.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzbGd0cnZsZXdkZ2p3Z29vcGJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3NjYxNzQsImV4cCI6MjA4MDM0MjE3NH0.7qkRsVJ4kAyi_TnbvrzqImKPjucsaOs2nCRYftIz77I
PORT=3000
```

**Security Note**: Keep these values secure and never commit them to git!

### Step 4: Choose Region
Select a region close to your users:
- **Singapore (SGP1)** - Best for Asia/Philippines
- **San Francisco (SFO)** - Best for US West Coast
- **New York (NYC)** - Best for US East Coast
- **London (LON)** - Best for Europe

### Step 5: Review & Deploy
1. Review all settings
2. Click "Create Resources"
3. Wait 2-5 minutes for build and deployment
4. Monitor the build logs for any errors

### Step 6: Access Your App
Once deployed, you'll get a URL like:
```
https://ias2-reviewer-xxxxx.ondigitalocean.app
```

Test the app:
1. Click "Register" and create an account
2. Login with your credentials
3. Enter quiz code: `IAS2REVIEWER`
4. Play the game!

---

## 🔍 Post-Deployment Verification

### Test Functionality
- [ ] App loads without errors
- [ ] Registration works
- [ ] Login works
- [ ] Quiz code verification works
- [ ] Questions display correctly
- [ ] Score tracking works
- [ ] Leaderboard displays scores
- [ ] All buttons are responsive

### Check Logs
In Digital Ocean dashboard:
1. Go to your app
2. Click on "Runtime Logs"
3. Verify no errors appear
4. Should see: `Server running on port 3000`

---

## 🐛 Troubleshooting

### Build Fails
**Problem**: Docker build fails
**Solutions**:
- Check Dockerfile syntax
- Verify `package.json` has correct dependencies
- Check build logs for specific error messages
- Ensure `node_modules` is in `.dockerignore`

### App Crashes on Startup
**Problem**: App starts but immediately crashes
**Solutions**:
- Verify environment variables are set correctly
- Check Runtime Logs for error messages
- Ensure Supabase credentials are valid
- Test Supabase connection with: `curl <SUPABASE_URL>`

### Login/Register Doesn't Work
**Problem**: "Email signups are disabled" error
**Solutions**:
- Go to Supabase: Authentication → Providers → Email
- Enable "Enable Email Signup" checkbox
- Disable "Confirm email" checkbox
- Click Save and try again

**Problem**: Buttons don't respond or show errors
**Solutions**:
- Check browser console (F12) for JavaScript errors
- Verify Supabase URL is accessible
- Ensure email provider and signup are enabled in Supabase
- Check that `schema.sql` was executed properly

### Database Connection Errors
**Problem**: "Error loading scores" or database errors
**Solutions**:
- Verify Supabase credentials in environment variables
- Check that leaderboard table exists in Supabase
- Verify Row Level Security policies are enabled
- Test with SQL query in Supabase SQL Editor:
  ```sql
  SELECT * FROM leaderboard LIMIT 5;
  ```

### Environment Variables Not Loading
**Problem**: App uses placeholder values `__SUPABASE_URL__`
**Solutions**:
- Verify environment variables are set in Digital Ocean dashboard
- Click "Edit" → "Environment Variables" to double-check
- Redeploy the app after adding variables
- Check that variable names match exactly (case-sensitive)

---

## 📊 Monitoring

### Health Check
Digital Ocean will automatically monitor your app using the healthcheck defined in the Dockerfile.

Manual health check:
```bash
curl https://your-app-url.ondigitalocean.app/
```

Should return the HTML of your app.

### View Logs
```bash
# Via Digital Ocean dashboard
Apps → Your App → Runtime Logs

# Or use doctl CLI
doctl apps logs <app-id> --follow
```

---

## 🔄 Updating Your App

### Method 1: Git Push (Recommended)
1. Make changes to your code locally
2. Commit and push to GitHub:
   ```bash
   git add .
   git commit -m "Update feature"
   git push origin main
   ```
3. Digital Ocean will auto-deploy (if auto-deploy is enabled)

### Method 2: Manual Deploy
1. Go to Digital Ocean dashboard
2. Select your app
3. Click "Deploy" → "Deploy from Branch"
4. Select your branch and click "Deploy"

---

## 💰 Cost Estimation

**Digital Ocean App Platform Pricing:**
- Basic Plan: $5/month
  - 512 MB RAM
  - 1 vCPU
  - Sufficient for small to medium traffic

- Professional Plan: $12/month
  - 1 GB RAM
  - 1 vCPU
  - Better for higher traffic

**Free Trial:**
- $200 credit for 60 days for new accounts
- Perfect for testing and development

---

## ✨ Optional Enhancements

### Custom Domain
1. Purchase a domain (e.g., GoDaddy, Namecheap)
2. In Digital Ocean: Apps → Your App → Settings → Domains
3. Add your domain and follow DNS configuration instructions

### HTTPS/SSL
- Automatically enabled by Digital Ocean
- Free SSL certificate provided

### CI/CD
- Enable auto-deploy in Digital Ocean
- Every push to main branch will trigger deployment
- Can configure in: Apps → Your App → Settings → App Settings

---

## 📝 Notes

- Your current Supabase credentials are already in your `.env` file
- Remember to keep `.env` in `.gitignore` to avoid exposing secrets
- The Dockerfile now runs the app as a non-root user for security
- Health checks ensure Digital Ocean can monitor your app's status
- Build time: ~2-3 minutes
- Deployment time: ~1-2 minutes

**Status: ✅ READY FOR DEPLOYMENT**
