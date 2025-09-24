# Texture Installation Guide

This guide helps you install high-quality NASA textures for the 3D Solar System Explorer.

## 🎯 Quick Start

1. Create the textures directory: `assets/textures/`
2. Download textures from NASA sources below
3. Place files in the textures directory
4. Restart your local server

## 🪐 Required Textures

### Sun
- **Filename**: `sun.jpg`
- **Source**: [NASA Solar Dynamics Observatory](https://sdo.gsfc.nasa.gov/assets/img/browse/)
- **Resolution**: 2048x1024 recommended

### Earth
- **Day Map**: `earth_daymap.jpg`
- **Night Map**: `earth_nightmap.jpg` 
- **Clouds**: `earth_clouds.jpg`
- **Normal Map**: `earth_normal.jpg`
- **Specular Map**: `earth_specular.jpg`
- **Source**: [NASA Visible Earth](https://visibleearth.nasa.gov/)

### Moon
- **Filename**: `moon.jpg`
- **Source**: [USGS Astrogeology](https://astrogeology.usgs.gov/search/map/Moon/Clementine/UVVIS/Lunar_Clementine_UVVIS_750nm_Global_Mosaic_118m_v2)

### Mars
- **Filename**: `mars.jpg`
- **Source**: [Mars Global Surveyor](https://mars.nasa.gov/mgs/)

### Venus
- **Filename**: `venus.jpg`
- **Source**: [Magellan Mission](https://solarsystem.nasa.gov/missions/magellan/overview/)

### Mercury
- **Filename**: `mercury.jpg`
- **Source**: [MESSENGER Mission](https://solarsystem.nasa.gov/missions/messenger/overview/)

### Jupiter
- **Filename**: `jupiter.jpg`
- **Source**: [Juno Mission](https://www.missionjuno.swri.edu/media-gallery/mission-images)

### Saturn
- **Body**: `saturn.jpg`
- **Rings**: `saturn_ring_alpha.png`
- **Source**: [Cassini Mission](https://solarsystem.nasa.gov/missions/cassini/overview/)

### Uranus
- **Filename**: `uranus.jpg`
- **Source**: [Voyager 2 Mission](https://voyager.jpl.nasa.gov/)

### Neptune
- **Filename**: `neptune.jpg`
- **Source**: [Voyager 2 Mission](https://voyager.jpl.nasa.gov/)

## 🪨 Dwarf Planets

### Ceres
- **Filename**: `ceres.jpg`
- **Source**: [Dawn Mission](https://solarsystem.nasa.gov/missions/dawn/overview/)

### Eris
- **Filename**: `eris.jpg`
- **Source**: [Hubble Space Telescope](https://hubblesite.org/)

### Haumea
- **Filename**: `haumea.jpg`
- **Source**: [Artistic rendering based on Hubble data](https://hubblesite.org/)

### Makemake
- **Filename**: `makemake.jpg`
- **Source**: [Hubble Space Telescope](https://hubblesite.org/)

## 🌌 Background

### Starfield
- **Filename**: `starfield.jpg`
- **Source**: [ESA Gaia Mission](https://sci.esa.int/web/gaia/-/gaia-s-stellar-motion-for-the-next-400-000-years)

### Milky Way
- **Filename**: `milkyway_panorama.jpg`
- **Source**: [NASA/ESA Hubble](https://hubblesite.org/contents/media/images/2016/32/3747-Image.html)

## 📁 Directory Structure

```
assets/
└── textures/
    ├── sun.jpg
    ├── earth_daymap.jpg
    ├── earth_nightmap.jpg
    ├── earth_clouds.jpg
    ├── earth_normal.jpg
    ├── earth_specular.jpg
    ├── moon.jpg
    ├── mars.jpg
    ├── venus.jpg
    ├── mercury.jpg
    ├── jupiter.jpg
    ├── saturn.jpg
    ├── saturn_ring_alpha.png
    ├── uranus.jpg
    ├── neptune.jpg
    ├── ceres.jpg
    ├── eris.jpg
    ├── haumea.jpg
    ├── makemake.jpg
    ├── starfield.jpg
    └── milkyway_panorama.jpg
```

## 🔧 Image Processing Tips

### Recommended Tools
- **GIMP** (free): Image editing and format conversion
- **ImageMagick** (command line): Batch processing
- **Photoshop**: Professional editing

### Format Guidelines
- **JPEG** for most textures (good compression)
- **PNG** for transparency (Saturn rings)
- **Power of 2** dimensions when possible (512x512, 1024x1024, 2048x2048)
- **Maximum 4096x4096** for performance

### Optimization Commands
```bash
# Resize using ImageMagick
magick input.jpg -resize 2048x1024 output.jpg

# Compress JPEG
magick input.jpg -quality 85 output.jpg

# Convert to power of 2
magick input.jpg -resize 2048x2048 output.jpg
```

## 🌍 Alternative Sources

### Free Texture Packs
- [Solar System Scope](https://www.solarsystemscope.com/textures/)
- [JHT's Planetary Pixel Emporium](http://planetpixelemporium.com/planets.html)
- [NASA 3D Resources](https://nasa3d.arc.nasa.gov/models)

### Procedural Generation
The system includes automatic fallback materials if textures are missing:
- Solid colors based on actual planet appearance
- Procedural surface detail for gas giants
- Basic normal mapping for rocky planets

## 🚨 Copyright Notice

All NASA images are in the public domain. When using textures from other sources:
- Check licensing requirements
- Provide proper attribution
- Respect copyright restrictions
- Consider educational use exemptions

## 🛠️ Troubleshooting

### Textures Not Loading
1. Verify file names match exactly (case-sensitive)
2. Check file formats (JPG/PNG only)
3. Ensure local server is running
4. Clear browser cache

### Performance Issues
1. Reduce texture resolution
2. Use JPEG instead of PNG where possible
3. Enable mipmapping in browser
4. Close other applications

### Missing Textures
The system gracefully handles missing textures with:
- Colored fallback materials
- Console warnings for missing files
- Automatic procedural alternatives

---

**Ready to explore the cosmos with NASA-quality visuals! 🚀🌌**