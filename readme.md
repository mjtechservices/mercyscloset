# Mercy's Closet & Scents - Website

Full website version of the Android app, sharing the same Firebase database and Cloudinary storage.

## Features
- **Trending Styles** - Product grid with images, prices, and order buttons
- **Our Services** - 9 clickable services with order forms
- **About the Creator** - Juma Mwesige / MJ Tech Services profile
- **Admin Dashboard** - Access code protected panel:
  - View & manage orders (delete, call customers)
  - Upload products with Cloudinary image hosting
  - Manage existing products (delete)

## Deployment to GitHub Pages

### Step 1: Install Git (if not installed)
Download from: https://git-scm.com/download/win

### Step 2: Create a GitHub Repository
1. Go to https://github.com/new
2. Create a repository named `mercys-closet-website`
3. Make it **Public** (required for free GitHub Pages)

### Step 3: Push the Website
Open a terminal and run:
```bash
cd "C:\Mercy'sCloset&Scents website"
git init
git add .
git commit -m "Initial commit - Mercy's Closet & Scents website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mercys-closet-website.git
git push -u origin main
```
Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 4: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click **Settings** (top tab)
3. Click **Pages** (left sidebar)
4. Under **Source**, select `main` branch and `/ (root)` folder
5. Click **Save**
6. Wait 1-2 minutes, then visit:
   ```
   https://YOUR_USERNAME.github.io/mercys-closet-website/
   ```

## Technologies
- HTML5, CSS3, Vanilla JavaScript
- Firebase Realtime Database (shared with Android app)
- Cloudinary (image hosting, shared with Android app)
- GitHub Pages (free hosting)

## Admin Access
Access code: `mj2026`
