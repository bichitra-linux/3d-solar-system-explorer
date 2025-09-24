// Quick ES Module Converter Script
// This will help us identify which files need updating

const filesToUpdate = [
    'utils/math-utils.js',
    'utils/texture-loader.js', 
    'utils/performance-monitor.js',
    'core/camera-controller.js',
    'core/scene-manager.js',
    'objects/celestial-body.js',
    'objects/orbit-system.js',
    'objects/starfield.js',
    'systems/orbital-mechanics.js',
    'systems/interaction-system.js',
    'systems/ui-manager.js'
];

console.log('Files that need ES Module conversion:');
filesToUpdate.forEach((file, index) => {
    console.log(`${index + 1}. ${file}`);
});

console.log('\nEach file needs:');
console.log('1. Add import statements for THREE and dependencies');
console.log('2. Replace class declaration if needed');
console.log('3. Add export statement at the end');