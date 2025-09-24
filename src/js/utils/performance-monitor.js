// Performance monitoring and optimization system
class PerformanceMonitor {
    constructor() {
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.fps = 60;
        this.frameTime = 0;
        this.averageFPS = 60;
        this.fpsHistory = [];
        this.maxHistoryLength = 60; // Keep 1 second of history at 60fps
        
        this.memoryStats = {
            geometries: 0,
            textures: 0,
            programs: 0
        };
        
        this.renderStats = {
            triangles: 0,
            points: 0,
            lines: 0,
            calls: 0
        };
        
        this.isLowPerformance = false;
        this.performanceThreshold = 15; // FPS threshold for low performance (more reasonable)
        this.initializationTime = performance.now();
        this.skipPerformanceCheck = true; // Skip performance checks during initialization
        
        this.callbacks = {
            onFPSUpdate: null,
            onLowPerformance: null,
            onPerformanceRestore: null
        };
    }
    
    // Update performance metrics
    update(renderer) {
        const currentTime = performance.now();
        this.frameTime = currentTime - this.lastTime;
        this.frameCount++;
        
        // Calculate FPS
        if (this.frameTime > 0) {
            this.fps = 1000 / this.frameTime;
            this.fpsHistory.push(this.fps);
            
            // Keep history within bounds
            if (this.fpsHistory.length > this.maxHistoryLength) {
                this.fpsHistory.shift();
            }
            
            // Calculate average FPS
            this.averageFPS = this.fpsHistory.reduce((sum, fps) => sum + fps, 0) / this.fpsHistory.length;
        }
        
        // Update render stats
        if (renderer && renderer.info) {
            this.renderStats = {
                triangles: renderer.info.render.triangles,
                points: renderer.info.render.points,
                lines: renderer.info.render.lines,
                calls: renderer.info.render.calls
            };
            
            this.memoryStats = {
                geometries: renderer.info.memory.geometries,
                textures: renderer.info.memory.textures,
                programs: renderer.info.programs ? renderer.info.programs.length : 0
            };
        }
        
        // Check for performance issues
        this.checkPerformance();
        
        // Trigger callbacks
        if (this.callbacks.onFPSUpdate) {
            this.callbacks.onFPSUpdate(this.fps, this.averageFPS);
        }
        
        this.lastTime = currentTime;
    }
    
    // Check for performance issues
    checkPerformance() {
        // Skip performance checks for the first few seconds to allow initialization
        if (this.skipPerformanceCheck && (performance.now() - this.initializationTime) < 5000) {
            return;
        }
        this.skipPerformanceCheck = false;
        
        const wasLowPerformance = this.isLowPerformance;
        this.isLowPerformance = this.averageFPS < this.performanceThreshold;
        
        // Trigger performance callbacks
        if (!wasLowPerformance && this.isLowPerformance && this.callbacks.onLowPerformance) {
            this.callbacks.onLowPerformance(this.averageFPS);
        } else if (wasLowPerformance && !this.isLowPerformance && this.callbacks.onPerformanceRestore) {
            this.callbacks.onPerformanceRestore(this.averageFPS);
        }
    }
    
    // Get current performance stats
    getStats() {
        return {
            fps: Math.round(this.fps),
            averageFPS: Math.round(this.averageFPS),
            frameTime: Math.round(this.frameTime * 100) / 100,
            memory: this.memoryStats,
            render: this.renderStats,
            isLowPerformance: this.isLowPerformance
        };
    }
    
    // Get performance recommendations
    getOptimizationRecommendations() {
        const recommendations = [];
        
        if (this.isLowPerformance) {
            if (this.renderStats.triangles > 100000) {
                recommendations.push({
                    type: 'geometry',
                    severity: 'high',
                    message: 'High triangle count detected. Consider reducing geometry detail or implementing LOD.',
                    value: this.renderStats.triangles
                });
            }
            
            if (this.renderStats.calls > 50) {
                recommendations.push({
                    type: 'drawcalls',
                    severity: 'medium',
                    message: 'High draw call count. Consider geometry instancing or batching.',
                    value: this.renderStats.calls
                });
            }
            
            if (this.memoryStats.textures > 20) {
                recommendations.push({
                    type: 'textures',
                    severity: 'medium',
                    message: 'High texture count. Consider texture atlasing or compression.',
                    value: this.memoryStats.textures
                });
            }
        }
        
        return recommendations;
    }
    
    // Set callback functions
    setCallbacks(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }
    
    // Reset statistics
    reset() {
        this.frameCount = 0;
        this.fpsHistory = [];
        this.lastTime = performance.now();
    }
    
    // Get memory usage information
    getMemoryUsage() {
        if (performance.memory) {
            return {
                used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
                total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
                limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
            };
        }
        return null;
    }
    
    // Start performance monitoring with automatic UI updates
    startMonitoring(updateInterval = 500) {
        const fpsElement = document.getElementById('fps-counter');
        const objectElement = document.getElementById('object-counter');
        
        setInterval(() => {
            const stats = this.getStats();
            
            if (fpsElement) {
                fpsElement.textContent = stats.fps;
                fpsElement.className = stats.fps < 30 ? 'low-fps' : '';
            }
            
            if (objectElement) {
                const totalObjects = stats.memory.geometries + stats.memory.textures;
                objectElement.textContent = totalObjects;
            }
        }, updateInterval);
    }
    
    // Create performance overlay
    createPerformanceOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'performance-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 10px;
            font-family: monospace;
            font-size: 12px;
            border-radius: 5px;
            z-index: 1000;
            display: none;
        `;
        
        document.body.appendChild(overlay);
        
        // Update overlay
        setInterval(() => {
            const stats = this.getStats();
            const memory = this.getMemoryUsage();
            
            let html = `
                <div>FPS: ${stats.fps} (avg: ${stats.averageFPS})</div>
                <div>Frame Time: ${stats.frameTime}ms</div>
                <div>Triangles: ${stats.render.triangles.toLocaleString()}</div>
                <div>Draw Calls: ${stats.render.calls}</div>
                <div>Geometries: ${stats.memory.geometries}</div>
                <div>Textures: ${stats.memory.textures}</div>
            `;
            
            if (memory) {
                html += `<div>Memory: ${memory.used}MB / ${memory.total}MB</div>`;
            }
            
            overlay.innerHTML = html;
        }, 500);
        
        return overlay;
    }
    
    // Toggle performance overlay visibility
    toggleOverlay() {
        let overlay = document.getElementById('performance-overlay');
        if (!overlay) {
            overlay = this.createPerformanceOverlay();
        }
        
        overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
    }
    
    // Adaptive quality system
    adaptiveQuality(scene) {
        if (!this.isLowPerformance) return;
        
        // Reduce LOD for distant objects
        scene.traverse((object) => {
            if (object.isMesh && object.userData.isAdaptive) {
                const distance = object.position.length();
                if (distance > 100) {
                    // Reduce geometry detail
                    if (object.geometry.parameters) {
                        const segments = Math.max(8, object.geometry.parameters.widthSegments / 2);
                        // Would need to recreate geometry with lower detail
                    }
                }
            }
        });
    }
    
    // Log performance warnings
    logPerformanceWarnings() {
        const recommendations = this.getOptimizationRecommendations();
        recommendations.forEach(rec => {
            console.warn(`Performance Warning [${rec.type}]: ${rec.message} (${rec.value})`);
        });
    }
}