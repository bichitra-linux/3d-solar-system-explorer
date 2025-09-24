// Debug Script - Check Three.js Loading
// This script helps diagnose loading issues with Three.js

(function() {
    'use strict';
    
    console.log('🚀 Solar System Explorer - Debug Script Started');
    
    // Check if THREE is available
    function checkThreeJS() {
        if (typeof THREE !== 'undefined') {
            console.log('✅ THREE.js loaded successfully');
            console.log('📦 THREE.js version:', THREE.REVISION);
            
            // Check for required THREE components
            const requiredComponents = [
                'Scene',
                'PerspectiveCamera', 
                'WebGLRenderer',
                'SphereGeometry',
                'MeshBasicMaterial',
                'Mesh',
                'Vector3'
            ];
            
            requiredComponents.forEach(component => {
                if (THREE[component]) {
                    console.log(`✅ THREE.${component} available`);
                } else {
                    console.error(`❌ THREE.${component} missing`);
                }
            });
            
            // Check OrbitControls
            if (THREE.OrbitControls) {
                console.log('✅ OrbitControls loaded successfully');
            } else {
                console.error('❌ OrbitControls not loaded');
            }
            
            return true;
        } else {
            console.error('❌ THREE.js not loaded');
            return false;
        }
    }
    
    // Check WebGL support
    function checkWebGL() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            
            if (gl) {
                console.log('✅ WebGL supported');
                console.log('🎮 WebGL Renderer:', gl.getParameter(gl.RENDERER));
                console.log('🏭 WebGL Vendor:', gl.getParameter(gl.VENDOR));
                console.log('📊 WebGL Version:', gl.getParameter(gl.VERSION));
                return true;
            } else {
                console.error('❌ WebGL not supported');
                return false;
            }
        } catch (e) {
            console.error('❌ WebGL check failed:', e);
            return false;
        }
    }
    
    // Check browser compatibility
    function checkBrowserSupport() {
        const userAgent = navigator.userAgent;
        console.log('🌐 Browser:', userAgent);
        
        // Check for ES6 support
        try {
            eval('class TestClass {}');
            console.log('✅ ES6 Classes supported');
        } catch (e) {
            console.error('❌ ES6 Classes not supported');
        }
        
        // Check for modules support
        if ('noModule' in HTMLScriptElement.prototype) {
            console.log('✅ ES6 Modules supported');
        } else {
            console.error('❌ ES6 Modules not supported');
        }
    }
    
    // Main diagnostic function
    function runDiagnostics() {
        console.log('🔍 Running Solar System Explorer Diagnostics...');
        console.log('=' .repeat(50));
        
        checkBrowserSupport();
        console.log('-'.repeat(30));
        
        const webglSupported = checkWebGL();
        console.log('-'.repeat(30));
        
        const threeLoaded = checkThreeJS();
        console.log('-'.repeat(30));
        
        if (threeLoaded && webglSupported) {
            console.log('🎉 All systems ready! Solar System Explorer should work.');
        } else {
            console.error('⚠️ Issues detected. Check the errors above.');
            
            // Provide specific troubleshooting
            if (!threeLoaded) {
                console.log('🔧 Three.js Loading Issues:');
                console.log('   1. Check internet connection');
                console.log('   2. Try refreshing the page');
                console.log('   3. Check browser console for network errors');
                console.log('   4. Verify CDN accessibility');
            }
            
            if (!webglSupported) {
                console.log('🔧 WebGL Issues:');
                console.log('   1. Update your graphics drivers');
                console.log('   2. Enable hardware acceleration in browser');
                console.log('   3. Try a different browser');
                console.log('   4. Check if WebGL is blacklisted');
            }
        }
        
        console.log('=' .repeat(50));
    }
    
    // Wait for DOM and run diagnostics
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runDiagnostics);
    } else {
        runDiagnostics();
    }
    
    // Make diagnostics available globally for manual testing
    window.solarSystemDebug = {
        runDiagnostics,
        checkThreeJS,
        checkWebGL,
        checkBrowserSupport
    };
    
})();