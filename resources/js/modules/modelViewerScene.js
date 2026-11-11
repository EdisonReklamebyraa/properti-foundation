import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { MTLLoader } from "three/addons/loaders/MTLLoader.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

const DEFAULT_MATERIAL = () => new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6, metalness: 0 });

async function loadModel(src, mtl) {
  const ext = src.split("?")[0].split(".").pop().toLowerCase();

  if (ext === "glb" || ext === "gltf") {
    const gltf = await new GLTFLoader().loadAsync(src);
    return gltf.scene;
  }

  if (ext === "obj") {
    const loader = new OBJLoader();
    if (mtl) {
      const materials = await new MTLLoader().loadAsync(mtl);
      materials.preload();
      loader.setMaterials(materials);
    }
    const obj = await loader.loadAsync(src);
    if (!mtl) obj.traverse((c) => c.isMesh && (c.material = DEFAULT_MATERIAL()));
    return obj;
  }

  if (ext === "stl") {
    const geometry = await new STLLoader().loadAsync(src);
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, DEFAULT_MATERIAL());
  }

  throw new Error(`ModelViewer: unsupported file type ".${ext}"`);
}

function frame(object, camera, controls) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  // Center the model on the origin, resting on the floor.
  object.position.sub(center);
  object.position.y += size.y / 2;

  const radius = size.length() / 2 || 1;
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const distance = (radius / Math.sin(fov / 2)) * 1.1;

  camera.near = distance / 100;
  camera.far = distance * 100;
  camera.position.set(distance * 0.6, distance * 0.45, distance * 0.65);
  camera.updateProjectionMatrix();

  controls.target.set(0, size.y / 2, 0);
  controls.minDistance = radius * 0.3;
  controls.maxDistance = distance * 4;
  controls.update();
}

export async function mountModelViewer(el) {
  const { src, mtl, autoRotate } = el.dataset;
  if (!src) return;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "block h-full w-full touch-none outline-none";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.autoRotate = autoRotate === "true";
  controls.autoRotateSpeed = 1;
  // Stop auto-rotation once the visitor takes over.
  controls.addEventListener("start", () => (controls.autoRotate = false));

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(el);
  resize();

  // Only render while the module is on screen.
  let visible = false;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(el);
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    controls.update();
    renderer.render(scene, camera);
  });

  const loading = el.querySelector("[data-model-viewer-loading]");
  try {
    const model = await loadModel(src, mtl);
    scene.add(model);
    frame(model, camera, controls);
    loading?.remove();
  } catch (err) {
    console.error(err);
    if (loading) loading.textContent = "Kunne ikke laste 3D-modellen.";
  }
}
