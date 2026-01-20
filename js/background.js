
// Three.js Background Setup
const canvas = document.querySelector('#bg-canvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020202); // Deepest black
// Dark fog that fades into gold slightly
scene.fog = new THREE.FogExp2(0x020202, 0.002); 

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 50;
camera.position.y = 15;

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2; // Boost brightness

// --- Lighting (The Radiant Vibe) ---

// 1. Ambient - base low light
const ambientLight = new THREE.AmbientLight(0x222222, 0.5); 
scene.add(ambientLight);

// 2. Hemisphere - Warm Sky, Dark Ground (Creates the "Vibe")
const hemiLight = new THREE.HemisphereLight(0xffeeb1, 0x080820, 1.5);
scene.add(hemiLight);

// 3. Main Golden Spotlight (The Rays Source)
const spotLight = new THREE.SpotLight(0xffd700, 15); // Much brighter
spotLight.position.set(10, 60, 20);
spotLight.angle = Math.PI / 4;
spotLight.penumbra = 1;
spotLight.decay = 2;
spotLight.distance = 200;
spotLight.castShadow = true;
spotLight.shadow.bias = -0.0001;
spotLight.shadow.mapSize.width = 2048;
spotLight.shadow.mapSize.height = 2048;
scene.add(spotLight);

// 4. Rim Light (Blue/White) for contrast on edges
const rimLight = new THREE.DirectionalLight(0x4455ff, 2);
rimLight.position.set(-20, 10, -20);
scene.add(rimLight);

// --- Pillars (The Rays) ---
const geometry = new THREE.BoxGeometry(1.5, 120, 1.5);
const material = new THREE.MeshStandardMaterial({ 
    color: 0x111111, 
    roughness: 0.1,   // Very smooth -> high reflection
    metalness: 0.95,  // Very metallic
    emissive: 0x110f00, // Slight inner glow
    emissiveIntensity: 0.2
});

const pillars = [];
const pillarsCount = 120;

for ( let i = 0; i < pillarsCount; i ++ ) {
    const mesh = new THREE.Mesh( geometry, material );
    
    const spreadX = 180;
    const spreadZ = 100;
    
    mesh.position.x = ( Math.random() - 0.5 ) * spreadX;
    mesh.position.y = ( Math.random() - 0.5 ) * 40 - 10;
    mesh.position.z = ( Math.random() - 0.5 ) * spreadZ - 20;
    
    // Random rotation
    mesh.rotation.x = (Math.random() - 0.5) * 0.5;
    mesh.rotation.z = (Math.random() - 0.5) * 0.5;
    mesh.rotation.y = Math.random() * Math.PI;

    // Random thickness
    const scale = Math.random() * 2 + 0.2;
    mesh.scale.set(scale, 1, scale);

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    scene.add( mesh );
    
    pillars.push({
        mesh: mesh,
        baseY: mesh.position.y,
        speed: Math.random() * 0.01 + 0.005,
        offset: Math.random() * Math.PI * 2
    });
}

// --- Stars (White/Blue distant points) ---
const starGeo = new THREE.BufferGeometry();
const starCount = 1500;
const starPos = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);

for(let i=0; i<starCount; i++) {
    starPos[i*3] = (Math.random() - 0.5) * 300;
    starPos[i*3+1] = (Math.random() - 0.5) * 200 + 50; // Mostly upper
    starPos[i*3+2] = (Math.random() - 0.5) * 200 - 50; // Mostly back
    starSizes[i] = Math.random() * 2;
}

starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));

const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.5,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true
});

const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// --- Golden Dust (Floating Particles) ---
const dustGeo = new THREE.BufferGeometry();
const dustCount = 1000;
const dustPos = new Float32Array(dustCount * 3);

for(let i=0; i<dustCount; i++) {
    dustPos[i*3] = (Math.random() - 0.5) * 150;
    dustPos[i*3+1] = (Math.random() - 0.5) * 80; 
    dustPos[i*3+2] = (Math.random() - 0.5) * 100 + 20; 
}

dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));

// Create soft glow texture
const canvasParticle = document.createElement('canvas');
canvasParticle.width = 32;
canvasParticle.height = 32;
const ctx = canvasParticle.getContext('2d');
const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
grad.addColorStop(0, 'rgba(255, 215, 0, 1)'); // Gold
grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 32, 32);
const dustTexture = new THREE.CanvasTexture(canvasParticle);

const dustMat = new THREE.PointsMaterial({
    color: 0xffd700,
    size: 0.8,
    map: dustTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.8
});

const dustSystem = new THREE.Points(dustGeo, dustMat);
scene.add(dustSystem);


// --- Floor ---
const planeGeometry = new THREE.PlaneGeometry( 2000, 2000 );
const planeMaterial = new THREE.MeshStandardMaterial( { 
    color: 0x050505, 
    roughness: 0.3, // More reflective floor
    metalness: 0.6 
} );
const plane = new THREE.Mesh( planeGeometry, planeMaterial );
plane.rotation.x = - Math.PI / 2;
plane.position.y = -40;
plane.receiveShadow = true;
scene.add( plane );

// --- Interaction ---
let mouseX = 0;
let mouseY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener( 'mousemove', (event) => {
    mouseX = ( event.clientX - windowHalfX );
    mouseY = ( event.clientY - windowHalfY );
});

// --- Animation ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame( animate );

    const time = clock.getElapsedTime();

    // Camera subtle float
    const targetCamX = mouseX * 0.005;
    const targetCamY = mouseY * 0.005;
    
    camera.position.x += ( targetCamX - camera.position.x ) * 0.03;
    camera.position.y += ( 15 + targetCamY - camera.position.y ) * 0.03;
    camera.lookAt(0, 0, -10);

    // Pillars breathing
    pillars.forEach(p => {
        p.mesh.position.y = p.baseY + Math.sin(time * 0.8 + p.offset) * 3;
        // Slight rotation for dynamism
        p.mesh.rotation.y += 0.001; 
    });

    // Light movement
    spotLight.position.x = Math.sin(time * 0.3) * 40;
    spotLight.position.z = Math.cos(time * 0.3) * 20 + 20;

    // Particles movement
    dustSystem.rotation.y = time * 0.05;
    dustSystem.position.y = Math.sin(time * 0.2) * 2;
    
    // Stars subtle twinkle
    stars.rotation.z = time * 0.005;

    renderer.render( scene, camera );
}

animate();

window.addEventListener( 'resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize( window.innerWidth, window.innerHeight );
});
