// ------------------------------
// CONFIG
// ------------------------------
const BACKEND_URL = "https://organic-couscous-4j6vq6r9vgqhjg79-8000.app.github.dev";


// ------------------------------
// CUBE STATE
// ------------------------------
const cubeState = {
    U: Array(9).fill('W'),
    R: Array(9).fill('R'),
    F: Array(9).fill('G'),
    D: Array(9).fill('Y'),
    L: Array(9).fill('O'),
    B: Array(9).fill('B'),
};

// ------------------------------
// SOLVER STRING CONVERSION
// ------------------------------
function cubeToSolverString(cube) {
    return (
        cube.U.join('') + 
        cube.R.join('') + 
        cube.F.join('') + 
        cube.D.join('') + 
        cube.L.join('') + 
        cube.B.join('') 
    );
}


// ------------------------------
// SOLVER BUTTON LOGIC
// ------------------------------
document.getElementById("solveBtn").onclick = async () =>{
    const solverString = cubeToSolverString(cubeState);

    const res = await fetch(BACKEND_URL + "/solve",{
        method: "POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({state:solverString})
    });

    const data = await res.json();
    document.getElementById("output").textContent = data.solution;

};

// ------------------------------
// THREE.JS SCENE SETUP
// ------------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x111111);

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(5,5,5);
camera.lookAt(0,0,0);

const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ==============================
// LIGHTS
// ==============================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// ==============================
// COLORS
// ==============================
const COLOR_MAP = {
  W: 0xffffff,
  Y: 0xffff00,
  R: 0xff0000,
  O: 0xff8c00,
  G: 0x00ff00,
  B: 0x0000ff,
};

// ==============================
// FACE INDEX MAPPING
// ==============================
function getFaceIndex(x,y,z, face){
    if(face === 'U') return (1-z) * 3 + (x+1);
    if(face === 'D') return (1+z) * 3 + (x+1);
    
    if(face === 'F') return (1-y) * 3 + (x+1);
    if(face === 'B') return (1-y) * 3 + (1-x);

    if(face === 'R') return (1-y) * 3 + (1-z);
    if(face === 'L') return (1-y) * 3 + (z+1);
}

// ==============================
// CREATE ONE CUBIE
// ==============================
function createCubie(x, y, z, colors) {
  const materials = [
    new THREE.MeshLambertMaterial({ color: colors.R ?? 0x000000 }), // right
    new THREE.MeshLambertMaterial({ color: colors.L ?? 0x000000 }), // left
    new THREE.MeshLambertMaterial({ color: colors.U ?? 0x000000 }), // top
    new THREE.MeshLambertMaterial({ color: colors.D ?? 0x000000 }), // bottom
    new THREE.MeshLambertMaterial({ color: colors.F ?? 0x000000 }), // front
    new THREE.MeshLambertMaterial({ color: colors.B ?? 0x000000 }), // back
  ];

  const geometry = new THREE.BoxGeometry(0.98, 0.98, 0.98);
  const cubie = new THREE.Mesh(geometry, materials);

  cubie.position.set(x, y, z);
  scene.add(cubie);
}

// ==============================
// BUILD CUBE FROM STATE
// ==============================
function buildCubeFromState(cube) {
  scene.clear();
  scene.add(ambientLight);
  scene.add(directionalLight);

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const colors = {};

        if (x === 1) {
          const i = getFaceIndex(x, y, z, 'R');
          colors.R = COLOR_MAP[cube.R[i]];
        }
        if (x === -1) {
          const i = getFaceIndex(x, y, z, 'L');
          colors.L = COLOR_MAP[cube.L[i]];
        }
        if (y === 1) {
          const i = getFaceIndex(x, y, z, 'U');
          colors.U = COLOR_MAP[cube.U[i]];
        }
        if (y === -1) {
          const i = getFaceIndex(x, y, z, 'D');
          colors.D = COLOR_MAP[cube.D[i]];
        }
        if (z === 1) {
          const i = getFaceIndex(x, y, z, 'F');
          colors.F = COLOR_MAP[cube.F[i]];
        }
        if (z === -1) {
          const i = getFaceIndex(x, y, z, 'B');
          colors.B = COLOR_MAP[cube.B[i]];
        }

        createCubie(x, y, z, colors);
      }
    }
  }
}

// ==============================
// INITIAL BUILD + RENDER LOOP
// ==============================
buildCubeFromState(cubeState);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

// ==============================
// RESIZE HANDLER
// ==============================
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
