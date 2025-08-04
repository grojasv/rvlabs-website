# 🚀 Complete Deployment Guide for RV Labs Website

Your new Astro website is ready! Here's how to deploy it and redirect your DNS from the current Google Sites.

## 📱 What You've Got

- ✅ Modern, mobile-responsive website built with Astro
- ✅ Same content structure as your current rvlabs.app
- ✅ Optimized for mobile devices (your #1 requirement!)
- ✅ Ready for deployment on multiple free platforms
- ✅ Production build tested and working

## 🎯 Recommended Deployment Steps

### Option 1: Netlify (Recommended for beginners)

**Why Netlify?**
- 100GB bandwidth + 300 build minutes/month (FREE)
- Easiest setup
- Great for static sites
- Automatic SSL certificates

**Steps:**
1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit: new RV Labs website"
   git remote add origin https://github.com/yourusername/rvlabs-new.git
   git push -u origin main
   ```

2. **Deploy to Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub account
   - Select your repository
   - Netlify will auto-detect settings from `netlify.toml`
   - Click "Deploy site"

3. **Get your site URL:**
   - You'll get a URL like `https://amazing-name-123456.netlify.app`
   - Test it on your phone to verify mobile responsiveness!

### Option 2: Vercel (Great performance)

**Steps:**
1. Push code to GitHub (same as above)
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" → Connect GitHub
4. Select repository → Deploy
5. Vercel auto-detects Astro settings

### Option 3: Cloudflare Pages (Fastest global performance)

**Steps:**
1. Push code to GitHub
2. Go to [pages.cloudflare.com](https://pages.cloudflare.com)
3. "Create a project" → Connect GitHub
4. Build settings:
   - Build command: `npm run build`
   - Build output directory: `dist`

## 🌐 DNS Setup to Replace Your Current Site

Once your site is deployed, you need to redirect rvlabs.app to your new site:

### Step 1: Find Your Current Domain Registrar
- Log into wherever you bought rvlabs.app (GoDaddy, Namecheap, etc.)
- Look for "DNS Management" or "Domain Settings"

### Step 2: Update DNS Records

**For Netlify:**
```
Type: CNAME
Name: @  (or rvlabs.app)
Value: your-site-name.netlify.app
```

**For Vercel:**
```
Type: CNAME  
Name: @
Value: cname.vercel-dns.com
```

**For Cloudflare Pages:**
```
Type: CNAME
Name: @
Value: your-site-name.pages.dev
```

### Step 3: Add Custom Domain in Your Hosting Platform
- In Netlify/Vercel/Cloudflare dashboard
- Go to "Domain settings" or "Custom domains"
- Add `rvlabs.app`
- Follow the verification steps

### Step 4: Enable HTTPS
- All platforms provide free SSL certificates
- Usually automatic, but verify in domain settings

## ⚡ Testing Your Mobile Site

Before going live, test these on your phone:

- [ ] Site loads quickly
- [ ] Text is readable without zooming
- [ ] Buttons are easy to tap
- [ ] "Get in touch" button works (opens email)
- [ ] Animations work smoothly
- [ ] No horizontal scrolling

## 🔧 Advanced Options

### Custom Email Contact
Currently set to `hello@rvlabs.app`. Update in `src/pages/index.astro` line 239 if needed.

### Analytics
Add Google Analytics or similar by modifying the `<head>` section.

### Additional Pages
Create new `.astro` files in `src/pages/` for additional pages like:
- `about.astro` → rvlabs.app/about
- `contact.astro` → rvlabs.app/contact

## 🆘 Troubleshooting

**DNS not working?**
- DNS changes take 24-48 hours to propagate
- Use [dns.google.com](https://dns.google.com) to check if changes are live

**Site not mobile-responsive?**
- Test with Chrome DevTools mobile emulation
- Check console for errors

**Need help?**
- Netlify has excellent documentation
- Each platform has support chat

## 📊 Performance Benefits

Your new site vs Google Sites:
- ⚡ **Much faster loading** (especially on mobile)
- 📱 **Better mobile experience**
- 🔍 **Better SEO**
- 🎨 **Modern, professional design**
- 💾 **Smaller file sizes**

## 🎉 You're Done!

Once DNS propagates, rvlabs.app will show your beautiful new site instead of Google Sites. The mobile experience will be significantly better!

**Questions?** Feel free to ask for help with any of these steps.