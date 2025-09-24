# Deployment Guide

This guide covers various deployment options for the 3D Solar System Explorer.

## 🌐 Static Hosting (Recommended)

### GitHub Pages
1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Deploy solar system explorer"
   git push origin main
   ```

2. **Enable GitHub Pages**:
   - Go to repository Settings
   - Scroll to Pages section
   - Select source: "Deploy from a branch"
   - Choose branch: `main`
   - Folder: `/ (root)`

3. **Access**: `https://yourusername.github.io/3d-solar-system-explorer/src/`

### Netlify
1. **Deploy from Git**:
   - Connect your GitHub repository
   - Build command: Leave empty
   - Publish directory: `/`

2. **Custom Domain** (optional):
   - Add custom domain in site settings
   - Configure DNS records

### Vercel
1. **Import Project**:
   ```bash
   npx vercel
   ```

2. **Configure**:
   - Framework: None
   - Root directory: `/`
   - Build command: None
   - Output directory: `/`

## 🖥️ Self-Hosting

### Apache
1. **Upload files** to web root (`/var/www/html/` or similar)

2. **Configure .htaccess**:
   ```apache
   # Enable CORS for textures
   <FilesMatch "\.(jpg|jpeg|png|gif|webp)$">
       Header set Access-Control-Allow-Origin "*"
   </FilesMatch>

   # Compression
   <IfModule mod_deflate.c>
       AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript
   </IfModule>

   # Cache headers
   <FilesMatch "\.(jpg|jpeg|png|gif|webp|js|css)$">
       ExpiresActive On
       ExpiresDefault "access plus 1 month"
   </FilesMatch>
   ```

### Nginx
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/solar-system;
    index index.html;

    # CORS headers for textures
    location ~* \.(jpg|jpeg|png|gif|webp)$ {
        add_header Access-Control-Allow-Origin "*";
        expires 1M;
        access_log off;
    }

    # Gzip compression
    gzip on;
    gzip_types text/html text/css application/javascript;

    # Cache static assets
    location ~* \.(js|css|jpg|jpeg|png|gif|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Node.js/Express
```javascript
const express = require('express');
const path = require('path');
const app = express();

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});

// Serve static files
app.use(express.static(path.join(__dirname, '.')));

// Cache headers
app.use(express.static('.', {
    maxAge: '1y',
    etag: false
}));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Solar System Explorer running on port ${PORT}`);
});
```

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
FROM nginx:alpine

# Copy project files
COPY . /usr/share/nginx/html/

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  solar-system:
    build: .
    ports:
      - "8080:80"
    volumes:
      - ./assets:/usr/share/nginx/html/assets
    environment:
      - NGINX_HOST=localhost
      - NGINX_PORT=80
```

### Build and Run
```bash
docker build -t solar-system-explorer .
docker run -p 8080:80 solar-system-explorer
```

## ☁️ Cloud Platforms

### AWS S3 + CloudFront
1. **Create S3 Bucket**:
   - Enable static website hosting
   - Upload all project files
   - Set public read permissions

2. **CloudFront Distribution**:
   - Origin: Your S3 bucket
   - Viewer Protocol Policy: Redirect HTTP to HTTPS
   - Compress Objects Automatically: Yes

### Google Cloud Storage
```bash
# Create bucket
gsutil mb gs://your-solar-system-bucket

# Upload files
gsutil -m cp -r . gs://your-solar-system-bucket

# Make public
gsutil iam ch allUsers:objectViewer gs://your-solar-system-bucket
```

### Azure Static Web Apps
1. **GitHub Integration**:
   - Connect repository
   - Build configuration:
     ```yaml
     api_location: ""
     app_location: "/"
     output_location: "src"
     ```

## 🔧 Optimization for Production

### File Compression
```bash
# Minify JavaScript (if needed)
npx terser src/js/*.js --compress --mangle -o dist/app.min.js

# Optimize images
npx imagemin assets/textures/*.jpg --out-dir=dist/textures

# Create gzipped versions
find . -name "*.js" -o -name "*.css" -o -name "*.html" | xargs gzip -k
```

### CDN Configuration
```html
<!-- Use CDN for Three.js -->
<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
```

### Performance Headers
```
# Security headers
Content-Security-Policy: default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https:
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff

# Performance headers
Cache-Control: public, max-age=31536000
Vary: Accept-Encoding
```

## 📊 Monitoring

### Google Analytics
```html
<!-- Add to index.html head -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Error Tracking (Sentry)
```javascript
// Add to main.js
import * as Sentry from "@sentry/browser";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: "production"
});
```

## 🔒 Security Considerations

### HTTPS Requirements
- Modern browsers require HTTPS for WebGL features
- Use Let's Encrypt for free SSL certificates
- Configure HTTP to HTTPS redirects

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-eval'; 
               img-src 'self' data: https:; 
               connect-src 'self' https:;">
```

## 🚀 Performance Tips

### Loading Optimization
- Implement progressive texture loading
- Use lower resolution textures for mobile
- Add loading screens for better UX
- Implement lazy loading for distant objects

### Mobile Optimization
- Detect device capabilities
- Reduce texture quality on mobile
- Implement touch controls
- Optimize for different screen sizes

---

**Your solar system is now ready to explore the universe! 🌌✨**