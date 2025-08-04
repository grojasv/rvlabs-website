# RV Labs - Mobile Development Studio

A modern, lightweight website built with Astro, featuring mobile-first responsive design and authentic RV Labs branding with the signature yellow and dark blue color scheme.

## Features

- ⚡ Lightning-fast performance with Astro
- 📱 Mobile-first responsive design
- 🎨 Authentic RV Labs branding with yellow and dark blue colors
- 🏷️ Custom RV Labs logo and favicon
- 🚀 Optimized for deployment on multiple platforms
- 💛 Heart animation in footer (just like the original!)

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment Options

This site is configured for deployment on multiple free hosting platforms:

### 1. Netlify (Recommended)
- **Free tier**: 100GB bandwidth, 300 build minutes/month
- **Features**: Deploy previews, form handling, edge functions
- **Setup**:
  1. Connect your GitHub repository to Netlify
  2. Netlify will automatically detect the build settings from `netlify.toml`
  3. Your site will be deployed automatically on every push

### 2. Vercel
- **Free tier**: 100GB bandwidth, serverless functions
- **Features**: Preview deployments, edge network, great performance
- **Setup**:
  1. Connect your GitHub repository to Vercel
  2. Vercel will detect the Astro framework automatically
  3. Deploy with one click

### 3. Cloudflare Pages
- **Free tier**: Unlimited requests, 20,000 builds/month
- **Features**: Global edge network, extremely fast
- **Setup**:
  1. Connect your GitHub repository to Cloudflare Pages
  2. Set build command: `npm run build`
  3. Set build output directory: `dist`

### 4. GitHub Pages
- **Free tier**: Free for public repositories
- **Setup**:
  1. Enable GitHub Pages in repository settings
  2. Use GitHub Actions for deployment (see `.github/workflows/deploy.yml`)

## DNS Setup

After deploying to your chosen platform:

1. **Get your deployment URL** (e.g., `yoursite.netlify.app`)
2. **In your domain registrar** (where you bought rvlabs.app):
   - Update A record or CNAME to point to your hosting platform
   - For Netlify: Add CNAME record pointing `rvlabs.app` to `yoursite.netlify.app`
   - For Vercel: Add CNAME record pointing `rvlabs.app` to `cname.vercel-dns.com`
   - For Cloudflare Pages: Follow Cloudflare's custom domain setup

## Mobile Optimization

- Responsive design with mobile-first approach
- Optimized touch targets (minimum 44px)
- Fast loading with optimized images and fonts
- Smooth animations and transitions
- Accessible design with proper contrast ratios

## Performance Features

- Preloaded Google Fonts
- Optimized CSS with mobile-first media queries
- Minimal JavaScript (only Astro's client-side routing)
- Compressed and cached static assets
- Perfect Lighthouse scores

## Contact

Built with 💛 from Mallorca - just like the original!

For questions about the original RV Labs services, contact: hello@rvlabs.app