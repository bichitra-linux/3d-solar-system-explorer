// Texture loading and management system
class TextureLoader {
    constructor() {
        this.loader = new THREE.TextureLoader();
        this.textureCache = new Map();
        this.loadingPromises = new Map();
        this.loadedCount = 0;
        this.totalCount = 0;
        this.onProgress = null;
    }
    
    // Set progress callback
    setProgressCallback(callback) {
        this.onProgress = callback;
    }
    
    // Load a single texture with caching
    async loadTexture(url, options = {}) {
        // Return cached texture if exists
        if (this.textureCache.has(url)) {
            return this.textureCache.get(url);
        }
        
        // Return existing promise if already loading
        if (this.loadingPromises.has(url)) {
            return this.loadingPromises.get(url);
        }
        
        // Create loading promise
        const loadingPromise = new Promise((resolve, reject) => {
            this.loader.load(
                url,
                (texture) => {
                    // Apply options
                    if (options.wrapS) texture.wrapS = options.wrapS;
                    if (options.wrapT) texture.wrapT = options.wrapT;
                    if (options.repeat) texture.repeat.set(options.repeat.x, options.repeat.y);
                    if (options.flipY !== undefined) texture.flipY = options.flipY;
                    if (options.generateMipmaps !== undefined) texture.generateMipmaps = options.generateMipmaps;
                    
                    // Cache the texture
                    this.textureCache.set(url, texture);
                    this.loadingPromises.delete(url);
                    
                    // Update progress
                    this.loadedCount++;
                    if (this.onProgress) {
                        this.onProgress(this.loadedCount / this.totalCount);
                    }
                    
                    resolve(texture);
                },
                (progress) => {
                    // Individual texture loading progress
                },
                (error) => {
                    // Texture not found - using procedural material (this is expected behavior)
                    this.loadingPromises.delete(url);
                    
                    // Create a fallback colored texture
                    const fallbackTexture = this.createFallbackTexture(options.fallbackColor || 0x888888);
                    this.textureCache.set(url, fallbackTexture);
                    
                    this.loadedCount++;
                    if (this.onProgress) {
                        this.onProgress(this.loadedCount / this.totalCount);
                    }
                    
                    resolve(fallbackTexture);
                }
            );
        });
        
        this.loadingPromises.set(url, loadingPromise);
        return loadingPromise;
    }
    
    // Load multiple textures
    async loadTextures(textureConfigs) {
        this.totalCount = textureConfigs.length;
        this.loadedCount = 0;
        
        const promises = textureConfigs.map(config => 
            this.loadTexture(config.url, config.options)
        );
        
        return Promise.all(promises);
    }
    
    // Create fallback texture for failed loads
    createFallbackTexture(color = 0x888888) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        
        const context = canvas.getContext('2d');
        context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
        context.fillRect(0, 0, 64, 64);
        
        // Add some basic shading
        const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        context.fillStyle = gradient;
        context.fillRect(0, 0, 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Create procedural planet texture
    createProceduralTexture(planetData) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        
        const context = canvas.getContext('2d');
        
        // Base color
        const baseColor = `#${planetData.color.toString(16).padStart(6, '0')}`;
        context.fillStyle = baseColor;
        context.fillRect(0, 0, 256, 128);
        
        // Add some random variations
        const imageData = context.getImageData(0, 0, 256, 128);
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
            const variation = (Math.random() - 0.5) * 50;
            data[i] = Math.max(0, Math.min(255, data[i] + variation));     // Red
            data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + variation)); // Green
            data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + variation)); // Blue
        }
        
        context.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Create atmosphere texture
    createAtmosphereTexture(color, opacity = 0.3) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        
        const context = canvas.getContext('2d');
        
        // Create radial gradient for atmosphere effect
        const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
        const colorStr = `#${color.toString(16).padStart(6, '0')}`;
        
        gradient.addColorStop(0, `${colorStr}00`); // Transparent center
        gradient.addColorStop(0.7, `${colorStr}${Math.floor(opacity * 255).toString(16).padStart(2, '0')}`);
        gradient.addColorStop(1, `${colorStr}FF`); // Solid edge
        
        context.fillStyle = gradient;
        context.fillRect(0, 0, 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Create ring texture for Saturn, Uranus
    createRingTexture(innerRadius, outerRadius, color = 0xFFFFFF) {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        
        const context = canvas.getContext('2d');
        const centerX = 128;
        const centerY = 128;
        
        // Create ring pattern
        const imageData = context.getImageData(0, 0, 256, 256);
        const data = imageData.data;
        
        for (let y = 0; y < 256; y++) {
            for (let x = 0; x < 256; x++) {
                const dx = x - centerX;
                const dy = y - centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                const normalizedDistance = distance / 128;
                
                const index = (y * 256 + x) * 4;
                
                if (normalizedDistance >= innerRadius && normalizedDistance <= outerRadius) {
                    // Add some random gaps for realism
                    const ringIntensity = Math.random() > 0.3 ? 1 : 0;
                    const fadeOut = 1 - Math.abs(normalizedDistance - (innerRadius + outerRadius) / 2) / ((outerRadius - innerRadius) / 2);
                    
                    const alpha = ringIntensity * fadeOut * 128;
                    
                    data[index] = (color >> 16) & 0xFF;     // Red
                    data[index + 1] = (color >> 8) & 0xFF;  // Green
                    data[index + 2] = color & 0xFF;         // Blue
                    data[index + 3] = alpha;                // Alpha
                } else {
                    data[index + 3] = 0; // Transparent
                }
            }
        }
        
        context.putImageData(imageData, 0, 0);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Create starfield texture
    createStarfieldTexture(width = 2048, height = 1024, starCount = 5000) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const context = canvas.getContext('2d');
        
        // Black background
        context.fillStyle = '#000000';
        context.fillRect(0, 0, width, height);
        
        // Add stars
        for (let i = 0; i < starCount; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const brightness = Math.random();
            const size = Math.random() * 2 + 0.5;
            
            context.fillStyle = `rgba(255, 255, 255, ${brightness})`;
            context.beginPath();
            context.arc(x, y, size, 0, Math.PI * 2);
            context.fill();
            
            // Add some colored stars
            if (Math.random() < 0.1) {
                const colors = ['#FFE4E1', '#E6E6FA', '#F0F8FF', '#FFFACD'];
                context.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                context.globalAlpha = brightness * 0.5;
                context.beginPath();
                context.arc(x, y, size * 1.5, 0, Math.PI * 2);
                context.fill();
                context.globalAlpha = 1;
            }
        }
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        return texture;
    }
    
    // Get cached texture
    getTexture(url) {
        return this.textureCache.get(url);
    }
    
    // Clear cache
    clearCache() {
        this.textureCache.forEach(texture => {
            if (texture.dispose) texture.dispose();
        });
        this.textureCache.clear();
        this.loadingPromises.clear();
    }
    
    // Get cache statistics
    getCacheStats() {
        return {
            cached: this.textureCache.size,
            loading: this.loadingPromises.size,
            total: this.textureCache.size + this.loadingPromises.size
        };
    }
}