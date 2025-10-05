# Deployment Guide: English Learning Platform

## 🚀 GitHub + Hostinger Deployment Setup

### Phase 1: GitHub Repository Setup

1. **Initialize Git Repository**
   ```bash
   cd /Users/ruslankharko/Projects/english
   git init
   git add .
   git commit -m "Initial commit: English Learning Platform with user authentication"
   ```

2. **Create GitHub Repository**
   - Go to https://github.com
   - Click "New Repository"
   - Name: `english-learning-platform`
   - Set as Public (for easier deployment)
   - Don't initialize with README (we already have files)

3. **Connect Local to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/english-learning-platform.git
   git branch -M main
   git push -u origin main
   ```

### Phase 2: Hostinger Deployment

#### Option A: Using Hostinger's GitHub Integration (Recommended)

1. **Login to Hostinger Control Panel**
   - Go to your Hostinger account
   - Navigate to "Websites" section

2. **Set up Git Deployment**
   - Look for "Git" or "Version Control" option
   - Connect your GitHub account
   - Select repository: `english-learning-platform`
   - Set deployment branch: `main`
   - Set deployment path: `/public_html/` (or subdirectory like `/public_html/english/`)

3. **Configure Auto-Deploy**
   - Enable automatic deployment on push to main branch
   - Set up webhook (Hostinger will provide instructions)

#### Option B: Manual FTP Upload (Alternative)

1. **Download from GitHub**
   - Go to your repository
   - Click "Code" → "Download ZIP"
   - Extract files

2. **Upload via FTP**
   - Use Hostinger File Manager or FTP client
   - Upload all files to `/public_html/` directory

### Phase 3: Domain Configuration

1. **Set Up Subdomain (Recommended)**
   - In Hostinger control panel, create subdomain: `english.yourdomain.com`
   - Point it to the folder containing your English app

2. **Or Use Main Domain**
   - Upload files directly to `/public_html/`
   - Access via `yourdomain.com`

### Phase 4: Testing & SSL

1. **Test the Application**
   - Visit your domain/subdomain
   - Test user registration and login
   - Verify all lessons work correctly

2. **Enable SSL Certificate**
   - In Hostinger control panel, enable SSL certificate
   - This ensures secure login functionality

## 📱 Current Features

### ✅ User Authentication
- User registration with email validation
- Secure login system
- Session management
- User progress tracking

### ✅ Learning Features
- Multiple lessons with exercises
- Progress tracking per user
- Interactive vocabulary learning
- Emoji quiz functionality
- Drag-and-drop sentence building

### ✅ Mobile Responsive
- Works on all device sizes
- Touch-friendly interface

## 🔄 Future Updates

To update your live site:

1. **Make changes locally**
2. **Commit and push to GitHub**
   ```bash
   git add .
   git commit -m "Description of changes"
   git push
   ```
3. **Auto-deployment will update live site** (if GitHub integration is set up)

## 🛠 Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Storage**: Browser localStorage (no backend required)
- **Deployment**: Static hosting on Hostinger
- **Version Control**: Git + GitHub

## 🔐 Security Notes

- User data stored locally in browser
- Passwords hashed before storage
- HTTPS required for production
- No sensitive data transmitted

## 📞 Support

If you need help with:
- GitHub setup: Check GitHub documentation
- Hostinger deployment: Contact Hostinger support
- Application issues: Check browser console for errors

---

**Next Steps**: Follow Phase 1 to set up GitHub, then Phase 2 for Hostinger deployment!