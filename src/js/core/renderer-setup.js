// WebGL Renderer Setup and Configuration
class RendererSetup {
    constructor(container) {
        this.container = container;
        this.renderer = null;
        this.canvas = null;
        this.initialized = false;
    }
    
    // Initialize the WebGL renderer
    init() {
        try {
            // Create renderer with optimal settings
            this.renderer = new THREE.WebGLRenderer({
                canvas: this.container,
                antialias: true,
                alpha: false,
                powerPreference: "high-performance",
                stencil: false,
                depth: true
            });
            
            // Configure renderer
            this.configureRenderer();
            
            // Set up event listeners
            this.setupEventListeners();
            
            this.initialized = true;
            console.log('WebGL Renderer initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize WebGL renderer:', error);
            this.handleWebGLError();
        }
        
        return this.renderer;
    }
    
    // Configure renderer settings
    configureRenderer() {
        if (!this.renderer) return;
        
        // Basic settings
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limit to 2 for performance
        
        // Color and tone mapping
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        
        // Shadow settings (if needed later)
        this.renderer.shadowMap.enabled = false; // Disabled for performance
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Performance optimizations
        this.renderer.sortObjects = true;
        this.renderer.autoClear = true;
        this.renderer.autoClearColor = true;
        this.renderer.autoClearDepth = true;
        this.renderer.autoClearStencil = true;
        
        // Background color (space black)
        this.renderer.setClearColor(0x000000, 1.0);
        
        // Enable frustum culling
        this.renderer.frustumCulled = true;
    }
    
    // Set up window resize handling
    setupEventListeners() {
        window.addEventListener('resize', this.handleResize.bind(this), false);
        
        // Handle context loss
        this.container.addEventListener('webglcontextlost', this.handleContextLoss.bind(this), false);
        this.container.addEventListener('webglcontextrestored', this.handleContextRestore.bind(this), false);
    }
    
    // Handle window resize
    handleResize() {
        if (!this.renderer) return;
        
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        this.renderer.setSize(width, height);
        
        // Notify other systems about resize
        window.dispatchEvent(new CustomEvent('renderer-resize', {
            detail: { width, height }
        }));
    }
    
    // Handle WebGL context loss
    handleContextLoss(event) {
        event.preventDefault();
        console.warn('WebGL context lost');
        
        // Pause animation loop
        window.dispatchEvent(new CustomEvent('webgl-context-lost'));
    }
    
    // Handle WebGL context restore
    handleContextRestore() {
        console.log('WebGL context restored');
        
        // Reinitialize renderer
        this.configureRenderer();
        
        // Resume animation loop
        window.dispatchEvent(new CustomEvent('webgl-context-restored'));
    }
    
    // Handle WebGL initialization errors
    handleWebGLError() {
        const errorMessage = `
            <div style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 0, 0, 0.9);
                color: white;
                padding: 30px;
                border-radius: 10px;
                text-align: center;
                font-family: Arial, sans-serif;
                z-index: 10000;
            ">
                <h2>WebGL Not Supported</h2>
                <p>Your browser or device doesn't support WebGL, which is required for this 3D solar system.</p>
                <p>Please try:</p>
                <ul style="text-align: left; margin: 20px 0;">
                    <li>Updating your browser to the latest version</li>
                    <li>Enabling hardware acceleration in browser settings</li>
                    <li>Updating your graphics drivers</li>
                </ul>
                <button onclick="location.reload()" style="
                    background: #4CAF50;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    font-size: 16px;
                ">Try Again</button>
            </div>
        `;
        
        document.body.innerHTML = errorMessage;
    }
    
    // Get renderer capabilities
    getCapabilities() {
        if (!this.renderer) return null;
        
        const gl = this.renderer.getContext();
        const capabilities = this.renderer.capabilities;
        
        return {
            maxTextureSize: capabilities.maxTextureSize,
            maxCubemapSize: capabilities.maxCubemapSize,
            maxVertexTextures: capabilities.maxVertexTextures,
            maxFragmentUniforms: capabilities.maxFragmentUniforms,
            maxVaryings: capabilities.maxVaryings,
            maxVertexUniforms: capabilities.maxVertexUniforms,
            precision: capabilities.precision,
            logarithmicDepthBuffer: capabilities.logarithmicDepthBuffer,
            floatFragmentTextures: capabilities.floatFragmentTextures,
            floatVertexTextures: capabilities.floatVertexTextures,
            maxAnisotropy: capabilities.getMaxAnisotropy(),
            extensions: {
                derivatives: gl.getExtension('OES_standard_derivatives') !== null,
                fragDepth: gl.getExtension('EXT_frag_depth') !== null,
                drawBuffers: gl.getExtension('WEBGL_draw_buffers') !== null,
                shaderTextureLOD: gl.getExtension('EXT_shader_texture_lod') !== null
            }
        };
    }
    
    // Optimize renderer for performance
    optimizeForPerformance() {
        if (!this.renderer) return;
        
        // Reduce pixel ratio on mobile devices
        if (window.innerWidth < 768) {
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        }
        
        // Disable expensive features on low-end devices
        const capabilities = this.getCapabilities();
        if (capabilities && capabilities.maxTextureSize < 2048) {
            this.renderer.shadowMap.enabled = false;
            this.renderer.toneMapping = THREE.LinearToneMapping;
        }
    }
    
    // Enable high quality rendering
    enableHighQuality() {
        if (!this.renderer) return;
        
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
    }
    
    // Get renderer statistics
    getStats() {
        if (!this.renderer || !this.renderer.info) return null;
        
        return {
            memory: {
                geometries: this.renderer.info.memory.geometries,
                textures: this.renderer.info.memory.textures
            },
            render: {
                frame: this.renderer.info.render.frame,
                calls: this.renderer.info.render.calls,
                triangles: this.renderer.info.render.triangles,
                points: this.renderer.info.render.points,
                lines: this.renderer.info.render.lines
            },
            programs: this.renderer.info.programs ? this.renderer.info.programs.length : 0
        };
    }
    
    // Clean up resources
    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer = null;
        }
        
        window.removeEventListener('resize', this.handleResize.bind(this));
        
        if (this.container) {
            this.container.removeEventListener('webglcontextlost', this.handleContextLoss.bind(this));
            this.container.removeEventListener('webglcontextrestored', this.handleContextRestore.bind(this));
        }
        
        this.initialized = false;
    }
    
    // Check if WebGL is supported
    static isWebGLSupported() {
        try {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            return !!context;
        } catch (e) {
            return false;
        }
    }
    
    // Get WebGL version
    static getWebGLVersion() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl2');
            if (gl) return 2;
            
            const gl1 = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl1) return 1;
            
            return 0;
        } catch (e) {
            return 0;
        }
    }
}