---
name: threejs-game-skills
description: 'Agent skills for building playable, polished Three.js browser games with gameplay, AAA-style graphics, UI, QA, and optional AI-generated 3D, image, and audio assets.'
---

# Three.js Game Skills

Build interactive, high-performance 3D web games and experiences using Three.js, React Three Fiber (R3F), and WebGL.

## Core Focus Areas

### 1. 3D Scene Setup & Camera Architecture
- Perspective vs Orthographic Camera configuration
- Scene graph hierarchy and transform management
- Environment mapping, skyboxes, and HDRI lighting setup
- Shadow maps optimization (Cascaded Shadow Maps, PCFSoftShadowMap)

### 2. Model & Character Animation Pipeline
- Loading `.gltf` / `.glb` assets via `GLTFLoader` & `DRACOLoader`
- Managing skeletal animations with `AnimationMixer`, `AnimationAction`, and cross-fading blends
- SkinnedMesh management for 3D Paperdoll / equipable items attachments

### 3. 3D Physics & Character Controllers
- Integration with Cannon.js / Rapier 3D physics engines
- Third-person & First-person character controllers with collision bounding boxes
- Raycasting for mouse picking, target selection, and UI interaction in 3D space

### 4. Performance Optimization
- InstancedMesh for rendering thousands of repeated objects in a single draw call
- Texture compression (KTX2 / Basis Universal) and LOD (Level of Detail) management
- Memory management: explicit disposal of Geometries, Materials, and Textures upon scene unmount
