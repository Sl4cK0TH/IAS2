# Setup Instructions for IAS2 Reviewer Quiz

## Issues Found and Fixed

### 1. **Missing Supabase Configuration Validation**
   - Added validation to check if Supabase credentials are properly loaded
   - Added error messages to help identify configuration issues

### 2. **Improved Error Handling**
   - Enhanced error handling in `handleRegister()` and `handleLogin()` functions
   - Added try-catch blocks for better error reporting
   - Added password length validation (minimum 6 characters)

## Setup Steps

### 1. Configure Supabase

Your `.env` file already has Supabase credentials:
```
SUPABASE_URL=https://wslgtrvlewdgjwgoopbo.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Create the Database Table

You need to run the SQL schema in your Supabase project:

1. Go to your Supabase dashboard: https://app.supabase.com
2. Navigate to your project
3. Go to the SQL Editor
4. Copy the contents of `schema.sql` and run it
5. This will create the `leaderboard` table with proper security policies

### 3. Configure Email Authentication (Critical!)

Since this app uses fake email addresses (username + '@game.local'), you need to configure Supabase authentication:

1. Go to your Supabase dashboard: https://app.supabase.com
2. Navigate to **Authentication → Providers → Email**
3. **Enable "Enable Email provider"** (if disabled)
4. **Disable "Confirm email"** option
5. **Enable "Enable Email Signup"** (must be checked!)
6. Click **Save**

**Important**: Without enabling email signup, registration will fail with "Email signups are disabled" error!

### 4. Install Dependencies

```bash
npm install
```

### 5. Start the Server

```bash
npm start
```

Or use the provided script:
```bash
./start.sh
```

The server will start on port 3000 (or the PORT specified in .env).

### 6. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## How to Test

1. Click "Register" button
2. Enter a username and password (minimum 6 characters)
3. Confirm password
4. Click "Register" button on the form
5. Click "Login" button from welcome screen
6. Enter the same username and password
7. Click "PRESS START" button
8. Enter the quiz code: `IAS2REVIEWER`
9. Start playing!

## Troubleshooting

### "Configuration Error" Alert
- Make sure the server is running (not just opening the HTML file directly)
- Check that your `.env` file exists and has valid Supabase credentials
- Restart the server after modifying the `.env` file

### "Login Error: Invalid login credentials"
- Make sure you disabled email confirmation in Supabase
- Verify you registered the account first
- Check that you're using the correct username and password

### "Registration Error: User already registered"
- This username is already taken
- Try a different username

### Buttons Not Responding
- Check the browser console (F12) for JavaScript errors
- Make sure Supabase credentials are properly configured
- Verify that the Supabase URL is accessible

## Architecture

- **Frontend**: HTML + Vanilla JavaScript (no framework)
- **Backend**: Node.js HTTP server that injects environment variables
- **Database**: Supabase (PostgreSQL with authentication)
- **Authentication**: Supabase Auth with fake email addresses
