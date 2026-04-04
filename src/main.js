import * as THREE from "three";
import { OrbitControls } from "../vendor/three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "../vendor/three/examples/jsm/loaders/GLTFLoader.js";

THREE.Object3D.DEFAULT_UP.set(0, 0, 1);

const DATA_URL = new URL("../data/artemis_ii_viewer_data.json", import.meta.url).href;
const EARTH_TEXTURE_URL = new URL("../assets/earth_4096.jpg", import.meta.url).href;
const MOON_TEXTURE_URL = new URL("../assets/moon_4096.jpg", import.meta.url).href;
const STAR_TEXTURE_URL = new URL("../assets/stars_4096.jpg", import.meta.url).href;
const ORION_MODEL_URL = new URL("../assets/orion_official.glb", import.meta.url).href;
const SHIP_BASE_LENGTH = 1.16;
const DENSE_PATH_SUBDIVISIONS = 5;
const EARTH_MU_KM3_S2 = 398600.4418;
const MOON_MU_KM3_S2 = 4902.800066;
const GRAVITY_CURVE_POINTS = 28;
const GRAVITY_PARTICLE_COUNT = 7;
const TRANSLATIONS = {
  uk: {
    locale: "uk-UA",
    htmlLang: "uk",
    documentTitle: "Artemis II Науковий візуалізатор траєкторії",
    eyebrow: "Локальний науковий візуалізатор",
    subtitle: "Точна траєкторія, Земля й Місяць за даними NASA/JPL, красивий рух корабля, події місії та вільне обертання камери мишею в будь-який момент.",
    cameraLabels: {
      auto: "Авто",
      overview: "Огляд",
      follow: "За кораблем",
      moon: "Місяць",
      free: "Вільна орбіта",
    },
    solarLabel: "Земля навколо Сонця",
    solarNote: "Геліоцентрична орбіта Землі навколо Сонця. Положення обчислюється з реального Sun-вектора, масштаб стиснений лише для наочності.",
    currentEvent: "Поточна подія",
    phase: "Фаза",
    distance: "Відстань від Землі",
    speed: "Швидкість",
    shortDisclaimer: "Неофіційна візуалізація. Не афілійовано з NASA або JPL.",
    scientificNote:
      "Розмір корабля візуально збільшено для читабельності. Публічні NASA OEM-вектори діють з 2026-04-02 01:57:37 UTC до межі входу в атмосферу; старт і приводнення відновлені за офіційним таймінгом місії.",
    panels: {
      leftLabel: "Керування",
      rightLabel: "Телеметрія",
      collapse: "Згорнути",
      expand: "Розгорнути",
    },
    gravity: {
      title: "Гравітаційна допомога",
      driverLabel: "Домінує",
      earthLabel: "Земля",
      moonLabel: "Місяць",
      netLabel: "Сумарне",
      driverEarth: "Тяжіння Землі",
      driverMoon: "Тяжіння Місяця",
      driverBalanced: "Баланс Земля / Місяць",
      noteEarth: "Земне тяжіння все ще головним чином веде корабель уздовж траєкторії.",
      noteMoon: "Місячне тяжіння перехоплює корабель і розвертає його на траєкторію повернення.",
      noteBalanced: "Вплив Землі та Місяця близький: формується ділянка гравітаційного перехоплення.",
    },
    loading: "Завантаження...",
    errorTitle: "Помилка завантаження",
    pause: "Пауза",
    play: "Відтворити",
    frame: "Кадр",
    publicVectors: "Публічний інтервал векторів NASA OEM",
    reconstructed: "Реконструкція за офіційним таймінгом місії",
    notAvailable: "н/д",
    legalLabel: "Документи",
    legalLinks: {
      center: "Юридичний центр",
      privacy: "Конфіденційність",
      attribution: "Атрибуція",
      disclaimer: "Дисклеймер",
    },
    segments: {
      launch: "Старт",
      ascent: "Набір висоти",
      outbound: "Політ до Місяця",
      flyby: "Обліт Місяця",
      return: "Повернення до Землі",
      entry: "Вхід в атмосферу",
      descent: "Спуск на парашутах",
    },
    events: {
      liftoff: {
        title: "Старт",
        caption: "Artemis II стартує з комплексу Launch Complex 39B на SLS Block 1, відкриваючи першу пілотовану місячну місію NASA після епохи Apollo.",
      },
      max_q: {
        title: "Max-Q",
        caption: "Максимальний динамічний тиск. Аеродинамічні та керувальні навантаження на ракету досягають піку в щільних шарах атмосфери.",
      },
      srb_separation: {
        title: "Відділення прискорювачів",
        caption: "Два твердопаливні прискорювачі завершують роботу й відокремлюються, а центральний ступінь продовжує виведення корабля.",
      },
      las_jettison: {
        title: "Скидання LAS",
        caption: "Система аварійного порятунку LAS відокремлюється після завершення найризикованішої ділянки стартового підйому.",
      },
      core_stage_sep: {
        title: "Відділення центрального ступеня",
        caption: "Після вироблення палива центральний ступінь відокремлюється, і політ переходить до верхнього ступеня та Orion.",
      },
      public_vectors_begin: {
        title: "Початок публічної ефемериди",
        caption: "Із цього моменту анімація прив'язана до опублікованих NASA векторів стану CCSDS OEM у земно-центричній системі EME2000.",
      },
      solar_arrays: {
        title: "Розгортання сонячних батарей",
        caption: "Orion розгортає стулки сонячних батарей і переходить від стартової конфігурації до автономного живлення в далекому космосі.",
      },
      perigee_raise: {
        title: "Імпульс підняття перигею",
        caption: "Плановий імпульс службового модуля піднімає перигей і уточнює фазування перед транслюнарною ін'єкцією.",
      },
      apogee_raise: {
        title: "Імпульс підняття апогею",
        caption: "Додатковий коригувальний імпульс піднімає апогей і готує геометрію траєкторії до відльоту від Землі.",
      },
      tli: {
        title: "Транслюнарна ін'єкція",
        caption: "Імпульс транслюнарної ін'єкції переводить Orion на вільноповоротну цислунарну траєкторію в бік Місяця.",
      },
      lunar_soi_entry: {
        title: "Вхід у сферу впливу Місяця",
        caption: "Тепер локальну динаміку починає визначати гравітація Місяця, і Orion входить у ділянку місячного обльоту.",
      },
      closest_approach: {
        title: "Найближче зближення",
        caption: "У точці найближчого зближення Orion проходить повз Місяць по вільноповоротній траєкторії та розвертається на повернення до Землі.",
      },
      lunar_soi_exit: {
        title: "Вихід зі сфери впливу Місяця",
        caption: "Місячний обліт завершено. Orion залишає сферу впливу Місяця й переходить на довгу зворотну ділянку польоту.",
      },
      csm_sep: {
        title: "Відділення командного модуля",
        caption: "Командний модуль відокремлюється від службового перед входом у земну атмосферу та фінальною посадковою ділянкою.",
      },
      entry_interface: {
        title: "Межа входу в атмосферу",
        caption: "Ця межа означає перехід від позаатмосферної навігації до високошвидкісного коридору повернення на Землю.",
      },
      splashdown: {
        title: "Приводнення в Тихому океані",
        caption: "Після гальмування в атмосфері та роботи парашутної системи екіпажний модуль приводнюється в Тихому океані.",
      },
    },
  },
  en: {
    locale: "en-US",
    htmlLang: "en",
    documentTitle: "Artemis II Scientific Trajectory Viewer",
    eyebrow: "Local Scientific Viewer",
    subtitle: "Precise trajectory, Earth and Moon from NASA/JPL data, smooth spacecraft motion, mission events, and free mouse camera control at any moment.",
    cameraLabels: {
      auto: "Auto",
      overview: "Overview",
      follow: "Follow Ship",
      moon: "Moon",
      free: "Free Orbit",
    },
    solarLabel: "Earth Around Sun",
    solarNote: "Heliocentric Earth orbit around the Sun. Position is computed from the real Sun vector; scale is compressed only for clarity.",
    currentEvent: "Current Event",
    phase: "Phase",
    distance: "Distance From Earth",
    speed: "Speed",
    shortDisclaimer: "Unofficial visualization. Not affiliated with NASA or JPL.",
    scientificNote:
      "Spacecraft size is visually enlarged for readability. Public NASA OEM vectors are available from 2026-04-02 01:57:37 UTC to entry interface; launch and splashdown are reconstructed from the official mission timeline.",
    panels: {
      leftLabel: "Controls",
      rightLabel: "Telemetry",
      collapse: "Collapse",
      expand: "Expand",
    },
    gravity: {
      title: "Gravity Assist",
      driverLabel: "Dominant",
      earthLabel: "Earth",
      moonLabel: "Moon",
      netLabel: "Net",
      driverEarth: "Earth gravity",
      driverMoon: "Lunar gravity",
      driverBalanced: "Earth / Moon balance",
      noteEarth: "Earth remains the primary gravitational guide for the spacecraft along this leg.",
      noteMoon: "Lunar gravity is taking over and bending the trajectory back toward Earth.",
      noteBalanced: "Earth and Moon are close in influence here: the transfer is in a true handoff corridor.",
    },
    loading: "Loading...",
    errorTitle: "Load Error",
    pause: "Pause",
    play: "Play",
    frame: "Frame",
    publicVectors: "NASA OEM public vector interval",
    reconstructed: "Event-constrained reconstruction",
    notAvailable: "n/a",
    legalLabel: "Legal",
    legalLinks: {
      center: "Legal Center",
      privacy: "Privacy",
      attribution: "Credits",
      disclaimer: "Disclaimer",
    },
    segments: {
      launch: "Launch",
      ascent: "Ascent",
      outbound: "Outbound to Moon",
      flyby: "Lunar Flyby",
      return: "Return to Earth",
      entry: "Entry Interface",
      descent: "Parachute Descent",
    },
    events: {},
  },
};

const ui = {
  canvas: document.getElementById("scene"),
  leftPanel: document.getElementById("leftPanel"),
  rightPanel: document.getElementById("rightPanel"),
  leftPanelLabel: document.getElementById("leftPanelLabel"),
  rightPanelLabel: document.getElementById("rightPanelLabel"),
  leftPanelToggle: document.getElementById("leftPanelToggle"),
  rightPanelToggle: document.getElementById("rightPanelToggle"),
  playPause: document.getElementById("playPause"),
  timeline: document.getElementById("timeline"),
  eventTitle: document.getElementById("eventTitle"),
  eventCaption: document.getElementById("eventCaption"),
  utcValue: document.getElementById("utcValue"),
  segmentValue: document.getElementById("segmentValue"),
  distanceValue: document.getElementById("distanceValue"),
  speedValue: document.getElementById("speedValue"),
  sourceBadge: document.getElementById("sourceBadge"),
  frameValue: document.getElementById("frameValue"),
  timeValue: document.getElementById("timeValue"),
  legalLabel: document.getElementById("legalLabel"),
  legalCenterLink: document.getElementById("legalCenterLink"),
  privacyLink: document.getElementById("privacyLink"),
  attributionLink: document.getElementById("attributionLink"),
  disclaimerLink: document.getElementById("disclaimerLink"),
  timelineMarkers: document.getElementById("timelineMarkers"),
  eventChips: document.getElementById("eventChips"),
  eyebrow: document.getElementById("eyebrow"),
  subtitle: document.getElementById("subtitle"),
  languageModes: document.getElementById("languageModes"),
  cameraModes: document.getElementById("cameraModes"),
  speedModes: document.getElementById("speedModes"),
  solarLabel: document.getElementById("solarLabel"),
  solarEarth: document.getElementById("solarEarth"),
  solarDate: document.getElementById("solarDate"),
  solarNote: document.getElementById("solarNote"),
  currentEventLabel: document.getElementById("currentEventLabel"),
  phaseLabel: document.getElementById("phaseLabel"),
  distanceLabel: document.getElementById("distanceLabel"),
  speedLabel: document.getElementById("speedLabel"),
  statusDisclaimer: document.getElementById("statusDisclaimer"),
  scientificNote: document.getElementById("scientificNote"),
  gravityTitle: document.getElementById("gravityTitle"),
  gravityDriverLabel: document.getElementById("gravityDriverLabel"),
  gravityDriverValue: document.getElementById("gravityDriverValue"),
  gravityEarthLabel: document.getElementById("gravityEarthLabel"),
  gravityEarthValue: document.getElementById("gravityEarthValue"),
  gravityMoonLabel: document.getElementById("gravityMoonLabel"),
  gravityMoonValue: document.getElementById("gravityMoonValue"),
  gravityNetLabel: document.getElementById("gravityNetLabel"),
  gravityNetValue: document.getElementById("gravityNetValue"),
  gravityNote: document.getElementById("gravityNote"),
};

const clock = new THREE.Clock();
const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
const isCompactViewport = () => window.innerWidth <= 820;
const isTabletViewport = () => window.innerWidth <= 1180 || window.innerHeight <= 900;
const getMaxPixelRatio = () => (isCompactViewport() ? 1.45 : 2.2);

const renderer = new THREE.WebGLRenderer({
  canvas: ui.canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio * 1.1, getMaxPixelRatio()));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.34;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x04080d, 0.0072);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.001, 5000);
camera.position.set(6.2, -4.2, 2.4);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.panSpeed = 0.8;
controls.rotateSpeed = 0.5;
controls.zoomSpeed = 0.8;
controls.enablePan = false;
controls.minDistance = 0.12;
controls.maxDistance = 160;
controls.enabled = true;

const cameraTarget = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();
const desiredOffset = new THREE.Vector3(6.2, -4.2, 2.4);
const activeCameraOffset = new THREE.Vector3(6.2, -4.2, 2.4);
const desiredCamera = new THREE.Vector3();
const shipDirection = new THREE.Vector3(0, 1, 0);
const smoothShipDirection = new THREE.Vector3(0, 1, 0);
const tempVecA = new THREE.Vector3();
const tempVecB = new THREE.Vector3();
const tempVecC = new THREE.Vector3();
const tempVecD = new THREE.Vector3();
const tempVecE = new THREE.Vector3();
const tempVecF = new THREE.Vector3();
const tempQuatA = new THREE.Quaternion();
const tempQuatB = new THREE.Quaternion();
const tempQuatC = new THREE.Quaternion();
const worldUp = new THREE.Vector3(0, 0, 1);
const gravityEarthColor = new THREE.Color(0x63d8ff);
const gravityMoonColor = new THREE.Color(0xffbd6c);
const gravityBlendColor = new THREE.Color();
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();

const state = {
  data: null,
  scale: 1,
  frameTimesSec: null,
  shipTangentsKmps: null,
  frame: 1,
  playing: true,
  speed: 0.5,
  cameraMode: "auto",
  smoothFrame: 1,
  lastOrbitChange: 0,
  userOrbiting: false,
  hasManualOrbit: false,
  currentSample: null,
  focusTargetName: "ship",
  pointerDown: null,
  language: "uk",
  collapsedPanels: {
    left: false,
    right: false,
  },
};

const stage = {};

init().catch((error) => {
  console.error(error);
  ui.eventTitle.textContent = getText().errorTitle;
  ui.eventCaption.textContent = String(error);
});

async function init() {
  const storedLanguage = readStoredLanguage();
  if (storedLanguage) {
    state.language = storedLanguage;
  }
  const defaultPanels = getDefaultCollapsedPanels();
  state.collapsedPanels.left = readStoredPanelState("left") ?? defaultPanels.left;
  state.collapsedPanels.right = readStoredPanelState("right") ?? defaultPanels.right;
  if (isTabletViewport() && !state.collapsedPanels.left && !state.collapsedPanels.right) {
    state.collapsedPanels.right = true;
  }

  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Failed to load data: ${response.status}`);
  }

  state.data = await response.json();
  state.scale = 1 / state.data.meta.earth_radius_km;
  state.frameTimesSec = state.data.frames.map((frame) => Date.parse(frame.utc) / 1000);
  state.shipTangentsKmps = buildShipTangents();

  ui.timeline.max = String(state.data.frames.length);

  buildScene();
  bindUi();
  applyLanguage();
  applyPanelStates();
  jumpToFrame(1);
  animate();
}

function buildScene() {
  const earthRadius = 1;
  const moonRadius = state.data.meta.moon_radius_km * state.scale;

  const ambient = new THREE.AmbientLight(0xaed7ff, 0.72);
  scene.add(ambient);

  stage.sunLight = new THREE.DirectionalLight(0xffffff, 3.35);
  scene.add(stage.sunLight);

  stage.rimLight = new THREE.DirectionalLight(0x7fb8ff, 0.85);
  scene.add(stage.rimLight);

  stage.fillLight = new THREE.DirectionalLight(0xffc98a, 0.38);
  stage.fillLight.position.set(-6, 4, 3);
  scene.add(stage.fillLight);

  const starsTexture = textureLoader.load(STAR_TEXTURE_URL);
  starsTexture.colorSpace = THREE.SRGBColorSpace;
  starsTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const starSphere = new THREE.Mesh(
    new THREE.SphereGeometry(220, 64, 32),
    new THREE.MeshBasicMaterial({ map: starsTexture, side: THREE.BackSide, toneMapped: false, transparent: true, opacity: 1.0 })
  );
  scene.add(starSphere);

  const earthTexture = textureLoader.load(EARTH_TEXTURE_URL);
  earthTexture.colorSpace = THREE.SRGBColorSpace;
  earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  stage.earth = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, 96, 64),
    new THREE.MeshPhysicalMaterial({
      map: earthTexture,
      roughness: 0.86,
      metalness: 0.0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.42,
    })
  );
  stage.earth.userData.focusName = "earth";
  scene.add(stage.earth);

  stage.atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.028, 72, 48),
    new THREE.MeshBasicMaterial({
      color: 0x5fb7ff,
      transparent: true,
      opacity: 0.18,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stage.atmosphere);

  stage.atmosphereGlow = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.065, 64, 40),
    new THREE.MeshBasicMaterial({
      color: 0x69c5ff,
      transparent: true,
      opacity: 0.11,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stage.atmosphereGlow);

  const moonTexture = textureLoader.load(MOON_TEXTURE_URL);
  moonTexture.colorSpace = THREE.SRGBColorSpace;
  moonTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  stage.moon = new THREE.Mesh(
    new THREE.SphereGeometry(moonRadius, 72, 48),
    new THREE.MeshPhysicalMaterial({
      map: moonTexture,
      roughness: 0.98,
      metalness: 0.0,
      clearcoat: 0.02,
    })
  );
  stage.moon.userData.focusName = "moon";
  scene.add(stage.moon);

  stage.moonGlow = new THREE.Mesh(
    new THREE.SphereGeometry(moonRadius * 1.12, 48, 32),
    new THREE.MeshBasicMaterial({
      color: 0xd7e9ff,
      transparent: true,
      opacity: 0.095,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(stage.moonGlow);

  stage.ship = createVehicle();
  stage.ship.userData.focusName = "ship";
  scene.add(stage.ship);
  loadOfficialOrionModel(stage.ship);

  stage.shipPickTarget = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 16),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
    })
  );
  stage.shipPickTarget.userData.focusName = "ship";
  stage.shipPickTarget.frustumCulled = false;
  scene.add(stage.shipPickTarget);

  stage.shipBillboard = createShipBillboard();
  stage.shipBillboard.userData.focusName = "ship";
  scene.add(stage.shipBillboard);

  stage.focusMarkers = {
    ship: createFocusMarker(0x97eeff),
    earth: createFocusMarker(0x4fc8ff),
    moon: createFocusMarker(0xf3f7ff),
  };
  Object.entries(stage.focusMarkers).forEach(([name, marker]) => {
    marker.userData.focusName = name;
    scene.add(marker);
  });
  stage.interactables = [stage.shipPickTarget, stage.shipBillboard, stage.earth, stage.moon, stage.focusMarkers.earth, stage.focusMarkers.moon];

  const pathPoints = buildDenseShipPathPoints();
  const pathGeometry = new THREE.BufferGeometry().setFromPoints(pathPoints);
  stage.pathSubdivisions = DENSE_PATH_SUBDIVISIONS;
  stage.pathPointCount = pathPoints.length;

  stage.fullPath = new THREE.Line(
    pathGeometry,
    new THREE.LineBasicMaterial({
      color: 0x5fe1ff,
      transparent: true,
      opacity: 0.32,
    })
  );
  scene.add(stage.fullPath);

  stage.fullPathGlow = new THREE.Line(
    pathGeometry.clone(),
    new THREE.LineBasicMaterial({
      color: 0x9ff9ff,
      transparent: true,
      opacity: 0.18,
    })
  );
  scene.add(stage.fullPathGlow);

  stage.progressPath = new THREE.Line(
    pathGeometry.clone(),
    new THREE.LineBasicMaterial({
      color: 0xb8ffff,
      transparent: true,
      opacity: 1.0,
    })
  );
  scene.add(stage.progressPath);

  const earthArcStart = findEventFrame("public_vectors_begin") - 1;
  const earthArcEnd = findEventFrame("tli");
  const earthArcPoints = state.data.frames.slice(earthArcStart, earthArcEnd).map((frame) => kmToScene(frame.shipPosKm));
  stage.earthArc = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(earthArcPoints),
    new THREE.LineBasicMaterial({
      color: 0xffb25b,
      transparent: true,
      opacity: 1.0,
    })
  );
  scene.add(stage.earthArc);

  const earthOrbitPreview = state.data.frames.slice(earthArcStart, Math.min(earthArcStart + 160, earthArcEnd)).map((frame) => kmToScene(frame.shipPosKm));
  const earthOrbitRadius =
    earthOrbitPreview.reduce((sum, point) => sum + point.length(), 0) / Math.max(earthOrbitPreview.length, 1);
  const orbitReference = earthOrbitPreview[0]?.clone().normalize() ?? new THREE.Vector3(1, 0, 0);
  const orbitNormal = new THREE.Vector3();
  if (earthOrbitPreview.length >= 3) {
    orbitNormal
      .crossVectors(
        earthOrbitPreview[1].clone().sub(earthOrbitPreview[0]),
        earthOrbitPreview[2].clone().sub(earthOrbitPreview[1])
      )
      .normalize();
  }
  if (orbitNormal.lengthSq() < 1e-6) {
    orbitNormal.copy(worldUp);
  }
  const orbitTangent = orbitReference.clone().sub(orbitNormal.clone().multiplyScalar(orbitReference.dot(orbitNormal))).normalize();
  const orbitBitangent = new THREE.Vector3().crossVectors(orbitNormal, orbitTangent).normalize();
  const earthOrbitCirclePoints = [];
  for (let i = 0; i <= 256; i += 1) {
    const angle = (i / 256) * Math.PI * 2;
    earthOrbitCirclePoints.push(
      orbitTangent
        .clone()
        .multiplyScalar(Math.cos(angle) * earthOrbitRadius)
        .add(orbitBitangent.clone().multiplyScalar(Math.sin(angle) * earthOrbitRadius))
    );
  }

  stage.earthOrbit = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(earthOrbitCirclePoints),
    new THREE.LineBasicMaterial({
      color: 0xffa54d,
      transparent: true,
      opacity: 0.72,
    })
  );
  scene.add(stage.earthOrbit);

  stage.earthOrbitGlow = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(earthOrbitCirclePoints),
    new THREE.LineBasicMaterial({
      color: 0xffcf8d,
      transparent: true,
      opacity: 0.2,
    })
  );
  scene.add(stage.earthOrbitGlow);

  const lunarArcStart = findEventFrame("lunar_soi_entry") - 1;
  const lunarArcEnd = findEventFrame("lunar_soi_exit");
  const lunarArcPoints = state.data.frames.slice(lunarArcStart, lunarArcEnd).map((frame) => kmToScene(frame.shipPosKm));
  stage.lunarArc = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(lunarArcPoints),
    new THREE.LineBasicMaterial({
      color: 0xecf7ff,
      transparent: true,
      opacity: 1.0,
    })
  );
  scene.add(stage.lunarArc);

  const moonOrbitPoints = state.data.frames.filter((_, index) => index % 4 === 0).map((frame) => kmToScene(frame.moonPosKm));
  stage.moonOrbit = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(moonOrbitPoints),
    new THREE.LineBasicMaterial({
      color: 0x87dcff,
      transparent: true,
      opacity: 0.42,
    })
  );
  scene.add(stage.moonOrbit);

  stage.gravityEarth = createDynamicCurveLine(0x63d8ff, 0.68);
  stage.gravityEarthGlow = createDynamicCurveLine(0xbef6ff, 0.2);
  stage.gravityMoon = createDynamicCurveLine(0xffbd6c, 0.76);
  stage.gravityMoonGlow = createDynamicCurveLine(0xffefcf, 0.22);
  scene.add(stage.gravityEarthGlow);
  scene.add(stage.gravityMoonGlow);
  scene.add(stage.gravityEarth);
  scene.add(stage.gravityMoon);

  stage.gravityEarthParticles = createGravityParticles(0x8febff, GRAVITY_PARTICLE_COUNT);
  stage.gravityMoonParticles = createGravityParticles(0xffd6a0, GRAVITY_PARTICLE_COUNT);
  scene.add(stage.gravityEarthParticles);
  scene.add(stage.gravityMoonParticles);

  stage.gravityNet = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 0.3, 0xe9f8ff, 0.13, 0.08);
  stage.gravityNet.line.material.transparent = true;
  stage.gravityNet.line.material.opacity = 0.9;
  stage.gravityNet.cone.material.transparent = true;
  stage.gravityNet.cone.material.opacity = 0.92;
  scene.add(stage.gravityNet);

  buildTimelineUi();
}

function loadOfficialOrionModel(shipRoot) {
  gltfLoader.load(
    ORION_MODEL_URL,
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      model.rotation.x = -Math.PI / 2;

      const scale = SHIP_BASE_LENGTH / Math.max(size.x, size.y, size.z, 1e-6);
      model.scale.setScalar(scale);

      model.traverse((child) => {
        if (!child.isMesh) {
          return;
        }
        child.castShadow = false;
        child.receiveShadow = false;
        child.frustumCulled = false;
        if (child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material) => {
            if ("roughness" in material) {
              material.roughness = Math.min(material.roughness ?? 0.8, 0.82);
            }
            if ("metalness" in material) {
              material.metalness = Math.max(material.metalness ?? 0.0, 0.06);
            }
            if ("clearcoat" in material) {
              material.clearcoat = Math.max(material.clearcoat ?? 0.0, 0.12);
            }
            if ("emissive" in material) {
              material.emissive.setHex(0x0d131a);
              material.emissiveIntensity = 0.28;
            }
            material.needsUpdate = true;
          });
        }
      });

      shipRoot.userData.officialAnchor.add(model);
      shipRoot.userData.officialModel = model;
      shipRoot.userData.officialLoaded = true;
    },
    undefined,
    (error) => {
      console.error("Official Orion GLB failed to load", error);
    }
  );
}

function createVehicle() {
  const root = new THREE.Group();
  root.matrixAutoUpdate = true;

  const white = new THREE.MeshStandardMaterial({ color: 0xe8edf3, roughness: 0.64, metalness: 0.16 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x222a34, roughness: 0.88, metalness: 0.06 });
  const warm = new THREE.MeshStandardMaterial({ color: 0xbe7a3f, roughness: 0.7, metalness: 0.22 });
  const panel = new THREE.MeshStandardMaterial({ color: 0x274460, roughness: 0.6, metalness: 0.12 });

  const fallbackCruise = new THREE.Group();
  root.add(fallbackCruise);

  const cruiseStack = new THREE.Group();
  fallbackCruise.add(cruiseStack);

  const entryCapsule = new THREE.Group();
  fallbackCruise.add(entryCapsule);

  const serviceModule = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.6, 24), white);
  serviceModule.rotation.x = Math.PI / 2;
  cruiseStack.add(serviceModule);

  const aftRing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 24), dark);
  aftRing.position.y = -0.34;
  aftRing.rotation.x = Math.PI / 2;
  cruiseStack.add(aftRing);

  const engineBell = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 18), warm);
  engineBell.rotation.x = -Math.PI / 2;
  engineBell.position.y = -0.48;
  cruiseStack.add(engineBell);

  const capsule = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.19, 0.34, 28), white);
  capsule.position.y = 0.36;
  capsule.rotation.x = Math.PI / 2;
  entryCapsule.add(capsule);

  const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), warm);
  heatShield.position.y = 0.2;
  heatShield.rotation.x = Math.PI / 2;
  entryCapsule.add(heatShield);

  const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 20), white);
  noseCap.position.y = 0.54;
  noseCap.scale.set(1.0, 1.25, 1.0);
  entryCapsule.add(noseCap);

  const solarPanels = new THREE.Group();
  const panelGeometry = new THREE.PlaneGeometry(0.9, 0.16);
  for (let i = 0; i < 4; i += 1) {
    const mesh = new THREE.Mesh(panelGeometry, panel);
    mesh.position.y = 0.02;
    mesh.rotation.y = (Math.PI / 2) * i;
    mesh.position.x = Math.cos((Math.PI / 2) * i) * 0.62;
    mesh.position.z = Math.sin((Math.PI / 2) * i) * 0.62;
    solarPanels.add(mesh);
  }
  cruiseStack.add(solarPanels);

  const officialAnchor = new THREE.Group();
  officialAnchor.visible = false;
  root.add(officialAnchor);

  const parachutes = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 18, 1, true), white);
    canopy.rotation.x = Math.PI;
    canopy.position.set((i - 1) * 0.34, 1.05, 0.0);
    parachutes.add(canopy);

    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3((i - 1) * 0.34, 0.96, 0),
    ]);
    const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0xe8edf3, opacity: 0.9, transparent: true }));
    parachutes.add(line);
  }
  parachutes.visible = false;
  root.add(parachutes);

  const glow = new THREE.PointLight(0x7fe4ff, 1.8, 8, 2);
  glow.position.set(0, 0, 0);
  root.add(glow);

  root.userData = {
    fallbackCruise,
    cruiseStack,
    entryCapsule,
    officialAnchor,
    serviceModule,
    aftRing,
    engineBell,
    capsule,
    heatShield,
    noseCap,
    solarPanels,
    parachutes,
    officialLoaded: false,
  };
  return root;
}

function buildTimelineUi() {
  const totalFrames = state.data.frames.length;

  state.data.events.forEach((event) => {
    const localizedEvent = localizeEvent(event);
    const marker = document.createElement("button");
    marker.className = "timeline-marker";
    marker.dataset.slug = event.slug;
    marker.dataset.title = localizedEvent.title;
    marker.style.left = `${((event.frame - 1) / (totalFrames - 1)) * 100}%`;
    marker.addEventListener("click", () => jumpToFrame(event.frame));
    ui.timelineMarkers.appendChild(marker);

    const chip = document.createElement("button");
    chip.className = "event-chip";
    chip.textContent = localizedEvent.title;
    chip.addEventListener("click", () => jumpToFrame(event.frame));
    chip.dataset.slug = event.slug;
    ui.eventChips.appendChild(chip);
  });
}

function bindUi() {
  controls.addEventListener("start", () => {
    state.userOrbiting = true;
    state.hasManualOrbit = true;
    state.lastOrbitChange = performance.now();
  });
  controls.addEventListener("change", () => {
    state.hasManualOrbit = true;
    state.lastOrbitChange = performance.now();
  });
  controls.addEventListener("end", () => {
    state.userOrbiting = false;
    state.hasManualOrbit = true;
    state.lastOrbitChange = performance.now();
  });

  ui.playPause.addEventListener("click", () => {
    state.playing = !state.playing;
    ui.playPause.textContent = state.playing ? getText().pause : getText().play;
  });

  ui.timeline.addEventListener("input", (event) => {
    state.playing = false;
    ui.playPause.textContent = getText().play;
    jumpToFrame(Number(event.target.value));
  });

  ui.cameraModes.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      setCameraMode(button.dataset.camera);
    });
  });

  ui.speedModes.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.speed = Number(button.dataset.speed);
      ui.speedModes.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
    });
  });

  ui.languageModes.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.language = button.dataset.language;
      applyLanguage();
    });
  });

  ui.leftPanelToggle.addEventListener("click", () => {
    setPanelCollapsed("left", !state.collapsedPanels.left);
  });

  ui.rightPanelToggle.addEventListener("click", () => {
    setPanelCollapsed("right", !state.collapsedPanels.right);
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio * 1.1, getMaxPixelRatio()));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (isTabletViewport() && !state.collapsedPanels.left && !state.collapsedPanels.right) {
      setPanelCollapsed("right", true, { persist: false });
    } else {
      applyPanelStates();
    }
  });

  renderer.domElement.addEventListener("pointerdown", (event) => {
    state.pointerDown = { x: event.clientX, y: event.clientY };
  });

  renderer.domElement.addEventListener("pointerup", (event) => {
    if (!state.pointerDown) {
      return;
    }
    const dx = event.clientX - state.pointerDown.x;
    const dy = event.clientY - state.pointerDown.y;
    state.pointerDown = null;
    if (dx * dx + dy * dy <= 36) {
      pickFocusTarget(event);
    }
  });

  renderer.domElement.addEventListener("pointerleave", () => {
    state.pointerDown = null;
    renderer.domElement.style.cursor = "default";
  });

  renderer.domElement.addEventListener("pointermove", (event) => {
    if (event.buttons !== 0) {
      return;
    }
    renderer.domElement.style.cursor = getHoveredFocusName(event) ? "pointer" : "default";
  });
}

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  if (state.playing) {
    state.smoothFrame += dt * 30 * state.speed;
    if (state.smoothFrame > state.data.frames.length) {
      state.smoothFrame = 1;
    }
  }
  state.frame = Math.max(1, Math.min(state.data.frames.length, Math.round(state.smoothFrame)));

  updateSceneForFrame(state.smoothFrame);
  updateCameraForFrame(dt);
  controls.update();
  updateShipScale();
  updateFocusMarkers();

  renderer.render(scene, camera);
}

function jumpToFrame(frame) {
  state.frame = Math.max(1, Math.min(state.data.frames.length, frame));
  state.smoothFrame = state.frame;
  ui.timeline.value = String(state.frame);
  updateSceneForFrame(state.smoothFrame);
  updateCameraForFrame(1 / 30, true);
  controls.update();
  updateShipScale();
  updateFocusMarkers();
}

function updateSceneForFrame(frameFloat) {
  const frame = sampleInterpolatedFrame(frameFloat);
  if (!frame) {
    return;
  }
  state.currentSample = frame;

  setQuaternionFromBlender(stage.earth, frame.earthQuat);
  setQuaternionFromBlender(stage.atmosphere, frame.earthQuat);
  setQuaternionFromBlender(stage.atmosphereGlow, frame.earthQuat);

  stage.moon.position.copy(kmToScene(frame.moonPosKm));
  setQuaternionFromBlender(stage.moon, frame.moonQuat);
  stage.moonGlow.position.copy(stage.moon.position);

  const sunDir = kmToScene(frame.sunPosKm).normalize();
  stage.sunLight.position.copy(sunDir.multiplyScalar(18));
  stage.rimLight.position.copy(tempVecA.copy(sunDir).multiplyScalar(-11));

  if (Array.isArray(frame.shipPosKm)) {
    stage.ship.position.copy(kmToScene(frame.shipPosKm));
  }

  if (Array.isArray(frame.shipVelKm)) {
    const direction = kmToScene(frame.shipVelKm).normalize();
    if (direction.lengthSq() > 0.0) {
      smoothShipDirection.lerp(direction, 0.22).normalize();
      const alignment = new THREE.Quaternion().setFromUnitVectors(shipDirection, smoothShipDirection);
      stage.ship.quaternion.slerp(alignment, 0.14);
    }
  }

  const gravityInfluence = computeGravityInfluence(frame);
  updateShipVisuals(frame.frameFloat, frame);
  updateGravityVisualization(frame.frameFloat, gravityInfluence);
  updateUi(frame.frameIndex, frame, gravityInfluence);
}

function updateShipVisuals(frameFloat, frame) {
  const csmFrame = findEventFrame("csm_sep");
  const splashFrame = findEventFrame("splashdown");
  const publicFrame = findEventFrame("public_vectors_begin");
  const lunarEntryFrame = findEventFrame("lunar_soi_entry");
  const lunarExitFrame = findEventFrame("lunar_soi_exit");
  const usingOfficialCruise = stage.ship.userData.officialLoaded && frame.frameIndex < csmFrame;

  stage.ship.userData.officialAnchor.visible = usingOfficialCruise;
  stage.ship.userData.fallbackCruise.visible = !usingOfficialCruise;
  stage.ship.userData.cruiseStack.visible = frame.frameIndex < csmFrame;
  stage.ship.userData.entryCapsule.visible = true;
  stage.ship.userData.serviceModule.visible = frame.frameIndex < csmFrame;
  stage.ship.userData.aftRing.visible = frame.frameIndex < csmFrame;
  stage.ship.userData.engineBell.visible = frame.frameIndex < csmFrame;
  stage.ship.userData.solarPanels.visible = frame.frameIndex >= publicFrame && frame.frameIndex < csmFrame;
  stage.ship.userData.parachutes.visible = frame.frameIndex >= splashFrame - 120;

  const billboardMode = frame.frameIndex < csmFrame ? "cruise" : "capsule";
  if (stage.shipBillboard.userData.mode !== billboardMode) {
    stage.shipBillboard.userData.mode = billboardMode;
    stage.shipBillboard.material.map = stage.shipBillboard.userData.maps[billboardMode];
    stage.shipBillboard.material.needsUpdate = true;
  }

  const shipFrames = Math.floor((frameFloat - 1) * stage.pathSubdivisions) + 1;
  stage.progressPath.geometry.setDrawRange(0, Math.min(Math.max(shipFrames, 2), stage.pathPointCount));
  stage.earthArc.visible = frame.frameIndex <= findEventFrame("apogee_raise") + 180;
  stage.earthOrbit.visible = frame.frameIndex <= findEventFrame("tli") + 120;
  stage.earthOrbitGlow.visible = stage.earthOrbit.visible;
  stage.lunarArc.visible = frame.frameIndex >= lunarEntryFrame - 80 && frame.frameIndex <= lunarExitFrame + 180;
}

function updateUi(frameIndex, frame, gravityInfluence) {
  const event = localizeEvent(frame.activeEvent);
  ui.eventTitle.textContent = event.title;
  ui.eventCaption.textContent = event.caption;
  ui.utcValue.textContent = formatUtc(frame.utc);
  ui.segmentValue.textContent = humanizeSegment(frame.segment);
  ui.distanceValue.textContent = frame.earthDistanceKm ? `${Math.round(frame.earthDistanceKm).toLocaleString(getText().locale)} km` : getText().notAvailable;
  ui.speedValue.textContent = frame.speedKmApprox ? `${frame.speedKmApprox.toFixed(2)} km/s` : getText().notAvailable;
  ui.sourceBadge.textContent = frame.hasPublicVector ? getText().publicVectors : getText().reconstructed;
  ui.frameValue.textContent = `${getText().frame} ${frameIndex}`;
  ui.timeValue.textContent = `${formatMissionClock(frame.frameFloat - 1)} / ${formatMissionClock(state.data.frames.length - 1)}`;
  ui.timeline.value = String(frameIndex);

  ui.eventChips.querySelectorAll(".event-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.slug === event.slug);
  });

  updateSolarInset(frame);
  updateGravityUi(gravityInfluence);
}

function updateCameraForFrame(dt, force = false) {
  const frame = state.currentSample;
  if (!frame) {
    return;
  }
  const shipPos = stage.ship.position;
  const focusName = state.focusTargetName || "ship";
  const focusPos = getFocusTargetPosition(focusName, tempVecC) ?? shipPos;

  if (state.cameraMode === "free") {
    desiredOffset.copy(activeCameraOffset);
    desiredTarget.copy(focusPos);
  } else if (focusName !== "ship") {
    desiredOffset.copy(getFocusOffsetPreset(focusName));
    desiredTarget.copy(focusPos);
  } else if (state.cameraMode === "overview") {
    desiredOffset.set(8.8, -5.8, 2.8);
    desiredTarget.copy(shipPos).multiplyScalar(0.45);
  } else if (state.cameraMode === "follow") {
    const shipVel = Array.isArray(frame.shipVelKm) ? kmToScene(frame.shipVelKm).normalize() : tempVecA.set(0, 1, 0);
    const lateral = tempVecB.crossVectors(shipVel, worldUp).normalize().multiplyScalar(0.58);
    desiredOffset.copy(shipVel).multiplyScalar(-1.6).add(new THREE.Vector3(0.0, 0.0, 0.7)).add(lateral);
    desiredTarget.copy(shipPos);
  } else if (state.cameraMode === "moon") {
    desiredOffset.copy(new THREE.Vector3(1.6, -1.3, 0.62));
    desiredTarget.copy(shipPos);
  } else {
    if (frame.frameIndex < findEventFrame("public_vectors_begin")) {
      const launchBlend = THREE.MathUtils.smoothstep(frame.frameIndex, 1, 180);
      const launchNormal = tempVecA.copy(shipPos).normalize();
      const launchPad = tempVecB.copy(launchNormal).multiplyScalar(1.002);
      const launchSide = tempVecC.crossVectors(worldUp, launchNormal);
      if (launchSide.lengthSq() < 1e-6) {
        launchSide.set(1, 0, 0);
      } else {
        launchSide.normalize();
      }
      desiredTarget.copy(launchPad).lerp(shipPos, 0.18 + launchBlend * 0.72);
      desiredOffset
        .copy(launchNormal)
        .multiplyScalar(0.78 + launchBlend * 0.36)
        .add(launchSide.multiplyScalar(-1.2 + launchBlend * 0.28))
        .add(new THREE.Vector3(0, 0, 0.26 + launchBlend * 0.14));
    } else if (frame.frameIndex < findEventFrame("lunar_soi_entry")) {
      const shipVel = Array.isArray(frame.shipVelKm) ? kmToScene(frame.shipVelKm).normalize() : tempVecA.set(0, 1, 0);
      desiredOffset.copy(shipVel).multiplyScalar(-1.9).add(new THREE.Vector3(0.38, -0.22, 0.7));
      desiredTarget.copy(shipPos);
    } else if (frame.frameIndex < findEventFrame("lunar_soi_exit")) {
      desiredOffset.set(1.95, -1.45, 0.65);
      desiredTarget.copy(shipPos);
    } else if (frame.frameIndex < findEventFrame("entry_interface")) {
      desiredOffset.set(-3.2, 2.8, 1.35);
      desiredTarget.copy(shipPos);
    } else {
      desiredOffset.set(0.44, -5.1, 1.75);
      desiredTarget.copy(shipPos);
    }
  }

  const interactionRecently = state.cameraMode === "free" || state.userOrbiting || state.hasManualOrbit;
  activeCameraOffset.copy(camera.position).sub(controls.target);

  const offsetBlend = force ? 1.0 : 1 - Math.exp(-dt * 2.4);
  if (!interactionRecently && state.cameraMode !== "free") {
    activeCameraOffset.lerp(desiredOffset, offsetBlend);
  }

  const targetBlend = force ? 1.0 : 1 - Math.exp(-dt * 3.8);
  cameraTarget.lerp(desiredTarget, targetBlend);
  desiredCamera.copy(cameraTarget).add(activeCameraOffset);
  camera.position.lerp(desiredCamera, force ? 1.0 : 1 - Math.exp(-dt * 5.0));
  controls.target.copy(cameraTarget);
}

function setQuaternionFromBlender(object, values) {
  object.quaternion.set(values[1], values[2], values[3], values[0]);
}

function getText() {
  return TRANSLATIONS[state.language] ?? TRANSLATIONS.uk;
}

function applyLanguage() {
  const text = getText();

  try {
    window.localStorage.setItem("artemis-viewer-language", state.language);
  } catch {}

  document.documentElement.lang = text.htmlLang;
  document.title = text.documentTitle;

  ui.eyebrow.textContent = text.eyebrow;
  ui.subtitle.textContent = text.subtitle;
  ui.solarLabel.textContent = text.solarLabel;
  ui.solarNote.textContent = text.solarNote;
  ui.currentEventLabel.textContent = text.currentEvent;
  ui.phaseLabel.textContent = text.phase;
  ui.distanceLabel.textContent = text.distance;
  ui.speedLabel.textContent = text.speed;
  ui.statusDisclaimer.textContent = text.shortDisclaimer;
  ui.scientificNote.textContent = text.scientificNote;
  ui.gravityTitle.textContent = text.gravity.title;
  ui.gravityDriverLabel.textContent = text.gravity.driverLabel;
  ui.gravityEarthLabel.textContent = text.gravity.earthLabel;
  ui.gravityMoonLabel.textContent = text.gravity.moonLabel;
  ui.gravityNetLabel.textContent = text.gravity.netLabel;
  ui.gravityNote.textContent = text.gravity.noteEarth;
  ui.legalLabel.textContent = text.legalLabel;
  ui.leftPanelLabel.textContent = text.panels.leftLabel;
  ui.rightPanelLabel.textContent = text.panels.rightLabel;
  ui.legalCenterLink.textContent = text.legalLinks.center;
  ui.privacyLink.textContent = text.legalLinks.privacy;
  ui.attributionLink.textContent = text.legalLinks.attribution;
  ui.disclaimerLink.textContent = text.legalLinks.disclaimer;
  applyPanelStates();

  ui.cameraModes.querySelectorAll("button").forEach((button) => {
    button.textContent = text.cameraLabels[button.dataset.camera] ?? button.textContent;
  });

  ui.languageModes.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("active", button.dataset.language === state.language);
  });

  ui.playPause.textContent = state.playing ? text.pause : text.play;

  ui.timelineMarkers.querySelectorAll(".timeline-marker").forEach((marker) => {
    const event = getEventBySlug(marker.dataset.slug);
    if (event) {
      marker.dataset.title = localizeEvent(event).title;
    }
  });

  ui.eventChips.querySelectorAll(".event-chip").forEach((chip) => {
    const event = getEventBySlug(chip.dataset.slug);
    if (event) {
      chip.textContent = localizeEvent(event).title;
    }
  });

  if (state.currentSample) {
    updateUi(state.frame, state.currentSample);
  } else {
    ui.eventTitle.textContent = text.loading;
    ui.eventCaption.textContent = "";
    ui.frameValue.textContent = `${text.frame} 1`;
  }
}

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem("artemis-viewer-language");
    return stored && TRANSLATIONS[stored] ? stored : null;
  } catch {
    return null;
  }
}

function readStoredPanelState(name) {
  try {
    const stored = window.localStorage.getItem(`artemis-viewer-panel-${name}`);
    if (stored === "collapsed") {
      return true;
    }
    if (stored === "expanded") {
      return false;
    }
    return null;
  } catch {
    return null;
  }
}

function getDefaultCollapsedPanels() {
  if (isCompactViewport()) {
    return { left: true, right: true };
  }
  if (isTabletViewport()) {
    return { left: true, right: true };
  }
  return { left: false, right: false };
}

function setPanelCollapsed(name, collapsed, options = {}) {
  const { persist = true } = options;
  state.collapsedPanels[name] = collapsed;
  if (!collapsed && isTabletViewport()) {
    const other = name === "left" ? "right" : "left";
    state.collapsedPanels[other] = true;
  }
  if (persist) {
    try {
      window.localStorage.setItem(`artemis-viewer-panel-${name}`, collapsed ? "collapsed" : "expanded");
    } catch {}
  }
  applyPanelStates();
}

function applyPanelStates() {
  const text = getText().panels;
  const panels = [
    { name: "left", shell: ui.leftPanel, toggle: ui.leftPanelToggle, label: ui.leftPanelLabel, title: text.leftLabel },
    { name: "right", shell: ui.rightPanel, toggle: ui.rightPanelToggle, label: ui.rightPanelLabel, title: text.rightLabel },
  ];

  panels.forEach(({ name, shell, toggle, label, title }) => {
    const collapsed = Boolean(state.collapsedPanels[name]);
    shell.classList.toggle("collapsed", collapsed);
    label.textContent = title;
    toggle.textContent = collapsed ? "+" : "-";
    toggle.title = collapsed ? text.expand : text.collapse;
    toggle.setAttribute("aria-label", `${collapsed ? text.expand : text.collapse}: ${title}`);
    toggle.setAttribute("aria-expanded", String(!collapsed));
  });
}

function updateShipScale() {
  const cameraDistance = camera.position.distanceTo(stage.ship.position);
  const readabilityPixels = state.focusTargetName === "ship" ? 18 : 12;
  const physicalBias = THREE.MathUtils.clamp(0.0026 + cameraDistance * 0.00052, 0.0026, isCompactViewport() ? 0.011 : 0.015);
  const readableBias = worldUnitsForPixels(cameraDistance, readabilityPixels) / SHIP_BASE_LENGTH;
  const readabilityMix = state.focusTargetName === "ship" ? 0.16 : 0.08;
  const visualScale = THREE.MathUtils.clamp(
    THREE.MathUtils.lerp(physicalBias, readableBias, readabilityMix),
    0.0026,
    isCompactViewport() ? 0.013 : 0.018
  );
  stage.ship.scale.lerp(tempVecA.setScalar(visualScale), 0.24);
}

function updateFocusMarkers() {
  if (!stage.focusMarkers) {
    return;
  }
  const shipDistance = camera.position.distanceTo(stage.ship.position);
  const shipPixelLength = (stage.ship.scale.x * SHIP_BASE_LENGTH) / worldUnitsForPixels(shipDistance, 1);
  const showShipBillboard = shipPixelLength < (state.focusTargetName === "ship" ? 56 : 40);
  const showShipMarker = !showShipBillboard && shipPixelLength < 12;

  stage.shipPickTarget.position.copy(stage.ship.position);
  const pickRadius = Math.max(stage.ship.scale.x * SHIP_BASE_LENGTH * 0.6, worldUnitsForPixels(shipDistance, 20));
  stage.shipPickTarget.scale.setScalar(pickRadius);

  stage.shipBillboard.visible = showShipBillboard;
  stage.shipBillboard.position.copy(stage.ship.position);
  const billboardScale = worldUnitsForPixels(shipDistance, state.focusTargetName === "ship" ? 68 : 56);
  stage.shipBillboard.scale.set(billboardScale, billboardScale, 1);
  stage.shipBillboard.material.opacity = state.focusTargetName === "ship" ? 0.98 : 0.88;

  setMarkerState(stage.focusMarkers.ship, stage.ship.position, 28, state.focusTargetName === "ship", showShipMarker);
  setMarkerState(stage.focusMarkers.earth, stage.earth.position, 24, state.focusTargetName === "earth", true);
  setMarkerState(stage.focusMarkers.moon, stage.moon.position, 24, state.focusTargetName === "moon", true);
}

function setMarkerState(marker, position, pixelSize, selected, visible) {
  if (!marker) {
    return;
  }
  marker.visible = visible;
  if (!visible) {
    return;
  }
  const distance = camera.position.distanceTo(position);
  const scale = worldUnitsForPixels(distance, selected ? pixelSize * 1.25 : pixelSize);
  marker.position.copy(position);
  marker.scale.set(scale, scale, 1);
  marker.material.opacity = selected ? 0.92 : 0.58;
}

function worldUnitsForPixels(distance, pixelSize) {
  const viewportHeight = Math.max(renderer.domElement.clientHeight, 1);
  return (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distance * pixelSize) / viewportHeight;
}

function createFocusMarker(color) {
  const material = new THREE.SpriteMaterial({
    map: createFocusMarkerTexture(),
    color,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    opacity: 0.68,
  });
  const marker = new THREE.Sprite(material);
  marker.renderOrder = 1000;
  return marker;
}

function createShipBillboard() {
  const maps = {
    cruise: createShipBillboardTexture("cruise"),
    capsule: createShipBillboardTexture("capsule"),
  };
  const material = new THREE.SpriteMaterial({
    map: maps.cruise,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    opacity: 0.92,
  });
  const sprite = new THREE.Sprite(material);
  sprite.renderOrder = 1001;
  sprite.userData.maps = maps;
  sprite.userData.mode = "cruise";
  return sprite;
}

function createShipBillboardTexture(mode) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);

  const glow = context.createRadialGradient(cx, cy, 8, cx, cy, 110);
  glow.addColorStop(0, "rgba(170,235,255,0.34)");
  glow.addColorStop(0.45, "rgba(170,235,255,0.14)");
  glow.addColorStop(1, "rgba(170,235,255,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(cx, cy, 110, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.translate(cx, cy + 2);
  context.lineJoin = "round";
  context.lineCap = "round";

  if (mode === "cruise") {
    context.fillStyle = "rgba(36,65,92,0.96)";
    context.fillRect(-102, -16, 54, 32);
    context.fillRect(48, -16, 54, 32);
    context.strokeStyle = "rgba(148,214,255,0.92)";
    context.lineWidth = 4;
    context.strokeRect(-102, -16, 54, 32);
    context.strokeRect(48, -16, 54, 32);
  }

  const bodyGradient = context.createLinearGradient(0, -56, 0, 56);
  bodyGradient.addColorStop(0, "#eef6ff");
  bodyGradient.addColorStop(0.52, "#cfd9e7");
  bodyGradient.addColorStop(1, "#7a8796");
  context.fillStyle = bodyGradient;
  context.beginPath();
  context.moveTo(0, -58);
  context.lineTo(17, -28);
  context.lineTo(19, 38);
  context.lineTo(0, 60);
  context.lineTo(-19, 38);
  context.lineTo(-17, -28);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(255,255,255,0.95)";
  context.lineWidth = 4;
  context.stroke();

  context.fillStyle = "#ba7d46";
  context.beginPath();
  context.moveTo(-20, 34);
  context.lineTo(20, 34);
  context.lineTo(16, 58);
  context.lineTo(-16, 58);
  context.closePath();
  context.fill();

  if (mode === "cruise") {
    context.fillStyle = "#3b4b5f";
    context.fillRect(-14, -26, 28, 54);

    context.strokeStyle = "rgba(193,230,255,0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, -68);
    context.lineTo(0, 72);
    context.stroke();
  } else {
    context.strokeStyle = "rgba(255,214,171,0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.arc(0, 42, 22, Math.PI * 0.08, Math.PI * 0.92);
    context.stroke();
  }

  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFocusMarkerTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const center = canvas.width / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);

  const glow = context.createRadialGradient(center, center, 0, center, center, center);
  glow.addColorStop(0, "rgba(255,255,255,0.95)");
  glow.addColorStop(0.28, "rgba(255,255,255,0.28)");
  glow.addColorStop(0.62, "rgba(255,255,255,0.10)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(center, center, center, 0, Math.PI * 2);
  context.fill();

  context.lineWidth = 8;
  context.strokeStyle = "rgba(255,255,255,0.92)";
  context.beginPath();
  context.arc(center, center, 34, 0, Math.PI * 2);
  context.stroke();

  const core = context.createRadialGradient(center, center, 0, center, center, 12);
  core.addColorStop(0, "rgba(255,255,255,1)");
  core.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = core;
  context.beginPath();
  context.arc(center, center, 12, 0, Math.PI * 2);
  context.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createDynamicCurveLine(color, opacity) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(GRAVITY_CURVE_POINTS * 3);
  const attribute = new THREE.BufferAttribute(positions, 3);
  attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", attribute);

  const line = new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  );
  line.frustumCulled = false;
  return line;
}

function createGravityParticles(color, count) {
  const group = new THREE.Group();
  const texture = createGravityParticleTexture();
  group.frustumCulled = false;

  for (let i = 0; i < count; i += 1) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: texture,
        color,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    );
    sprite.renderOrder = 1002;
    group.add(sprite);
  }

  group.visible = false;
  return group;
}

function createGravityParticleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const context = canvas.getContext("2d");
  const center = canvas.width / 2;

  const glow = context.createRadialGradient(center, center, 0, center, center, center);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.18, "rgba(255,255,255,0.92)");
  glow.addColorStop(0.42, "rgba(255,255,255,0.34)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(center, center, center, 0, Math.PI * 2);
  context.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function computeGravityInfluence(frame) {
  if (!Array.isArray(frame.shipPosKm) || !Array.isArray(frame.moonPosKm)) {
    return null;
  }

  const shipToEarthKm = tempVecD.set(-frame.shipPosKm[0], -frame.shipPosKm[1], -frame.shipPosKm[2]);
  const shipToMoonKm = tempVecE.set(
    frame.moonPosKm[0] - frame.shipPosKm[0],
    frame.moonPosKm[1] - frame.shipPosKm[1],
    frame.moonPosKm[2] - frame.shipPosKm[2]
  );

  const earthDistanceKm = shipToEarthKm.length();
  const moonDistanceKm = shipToMoonKm.length();
  if (earthDistanceKm < 1e-6 || moonDistanceKm < 1e-6) {
    return null;
  }

  const earthScale = EARTH_MU_KM3_S2 / Math.max(earthDistanceKm ** 3, 1e-6);
  const moonScale = MOON_MU_KM3_S2 / Math.max(moonDistanceKm ** 3, 1e-6);

  const earthAx = shipToEarthKm.x * earthScale;
  const earthAy = shipToEarthKm.y * earthScale;
  const earthAz = shipToEarthKm.z * earthScale;
  const moonAx = shipToMoonKm.x * moonScale;
  const moonAy = shipToMoonKm.y * moonScale;
  const moonAz = shipToMoonKm.z * moonScale;

  const earthAccelKmps2 = Math.hypot(earthAx, earthAy, earthAz);
  const moonAccelKmps2 = Math.hypot(moonAx, moonAy, moonAz);
  const netAx = earthAx + moonAx;
  const netAy = earthAy + moonAy;
  const netAz = earthAz + moonAz;
  const netAccelKmps2 = Math.hypot(netAx, netAy, netAz);

  const total = Math.max(earthAccelKmps2 + moonAccelKmps2, 1e-9);
  const earthShare = earthAccelKmps2 / total;
  const moonShare = moonAccelKmps2 / total;

  let dominant = "balanced";
  if (moonShare >= 0.58) {
    dominant = "moon";
  } else if (earthShare >= 0.58) {
    dominant = "earth";
  }

  return {
    earthAccelMs2: earthAccelKmps2 * 1000,
    moonAccelMs2: moonAccelKmps2 * 1000,
    netAccelMs2: netAccelKmps2 * 1000,
    earthShare,
    moonShare,
    dominant,
    netDirection:
      netAccelKmps2 > 1e-9 ? [netAx / netAccelKmps2, netAy / netAccelKmps2, netAz / netAccelKmps2] : [0, 1, 0],
  };
}

function updateGravityVisualization(frameFloat, gravityInfluence) {
  const gravityObjects = [
    stage.gravityEarth,
    stage.gravityEarthGlow,
    stage.gravityMoon,
    stage.gravityMoonGlow,
    stage.gravityEarthParticles,
    stage.gravityMoonParticles,
    stage.gravityNet,
  ];

  if (!gravityInfluence) {
    gravityObjects.forEach((object) => {
      if (object) {
        object.visible = false;
      }
    });
    return;
  }

  const netDirection = tempVecF.set(
    gravityInfluence.netDirection[0],
    gravityInfluence.netDirection[1],
    gravityInfluence.netDirection[2]
  ).normalize();
  const phase = (frameFloat * 0.022) % 1;

  updateGravityLink(stage.gravityEarth, stage.gravityEarthGlow, stage.gravityEarthParticles, stage.earth.position, stage.ship.position, netDirection, gravityInfluence.earthShare, phase, 1);
  updateGravityLink(stage.gravityMoon, stage.gravityMoonGlow, stage.gravityMoonParticles, stage.moon.position, stage.ship.position, netDirection, gravityInfluence.moonShare, phase + 0.31, -1);

  const arrowLength = THREE.MathUtils.clamp(0.2 + Math.log10(1 + gravityInfluence.netAccelMs2 * 18) * 0.28, 0.2, 1.08);
  stage.gravityNet.visible = true;
  stage.gravityNet.position.copy(stage.ship.position);
  stage.gravityNet.setDirection(netDirection.lengthSq() > 0 ? netDirection : smoothShipDirection);
  stage.gravityNet.setLength(arrowLength, Math.min(0.24, arrowLength * 0.34), Math.min(0.14, arrowLength * 0.24));
  gravityBlendColor.lerpColors(gravityEarthColor, gravityMoonColor, gravityInfluence.moonShare);
  stage.gravityNet.setColor(gravityBlendColor);
  stage.gravityNet.line.material.opacity = 0.62;
  stage.gravityNet.cone.material.opacity = 0.9;
}

function updateGravityLink(line, glow, particles, start, end, netDirection, share, phase, bendSign) {
  const chord = tempVecA.copy(end).sub(start);
  const chordLength = chord.length();
  if (chordLength < 1e-5) {
    line.visible = false;
    glow.visible = false;
    particles.visible = false;
    return;
  }

  const forward = chord.normalize();
  const side = tempVecB.crossVectors(forward, smoothShipDirection);
  if (side.lengthSq() < 1e-6) {
    side.crossVectors(forward, worldUp);
  }
  if (side.lengthSq() < 1e-6) {
    side.set(1, 0, 0);
  } else {
    side.normalize();
  }

  const bendAmount = THREE.MathUtils.clamp(chordLength * 0.1, 0.08, 1.15);
  const control = tempVecC
    .copy(start)
    .lerp(end, 0.5)
    .add(side.multiplyScalar(bendAmount * 0.44 * bendSign))
    .add(tempVecD.copy(netDirection).setLength(bendAmount * 0.72));

  const opacity = THREE.MathUtils.lerp(0.16, 0.94, Math.pow(THREE.MathUtils.clamp(share, 0, 1), 0.8));
  line.visible = true;
  glow.visible = true;
  line.material.opacity = opacity;
  glow.material.opacity = opacity * 0.32;

  setDynamicCurveLine(line, start, control, end);
  setDynamicCurveLine(glow, start, control, end);
  updateGravityParticles(particles, start, control, end, phase, opacity);
}

function setDynamicCurveLine(line, start, control, end) {
  const positions = line.geometry.attributes.position.array;
  for (let i = 0; i < GRAVITY_CURVE_POINTS; i += 1) {
    const t = i / (GRAVITY_CURVE_POINTS - 1);
    const invT = 1 - t;
    const index = i * 3;
    positions[index] = invT * invT * start.x + 2 * invT * t * control.x + t * t * end.x;
    positions[index + 1] = invT * invT * start.y + 2 * invT * t * control.y + t * t * end.y;
    positions[index + 2] = invT * invT * start.z + 2 * invT * t * control.z + t * t * end.z;
  }
  line.geometry.attributes.position.needsUpdate = true;
}

function updateGravityParticles(group, start, control, end, phase, opacity) {
  group.visible = opacity > 0.08;
  if (!group.visible) {
    return;
  }

  const count = group.children.length;
  for (let i = 0; i < count; i += 1) {
    const sprite = group.children[i];
    const travel = THREE.MathUtils.euclideanModulo(phase + i / count, 1);
    const t = 1 - travel;
    sampleQuadraticPoint(start, control, end, t, tempVecE);
    sprite.position.copy(tempVecE);

    const distance = camera.position.distanceTo(sprite.position);
    const size = worldUnitsForPixels(distance, 8 + t * 10);
    sprite.scale.set(size, size, 1);
    sprite.material.opacity = opacity * (0.26 + t * 0.72);
  }
}

function sampleQuadraticPoint(start, control, end, t, target) {
  const invT = 1 - t;
  return target.set(
    invT * invT * start.x + 2 * invT * t * control.x + t * t * end.x,
    invT * invT * start.y + 2 * invT * t * control.y + t * t * end.y,
    invT * invT * start.z + 2 * invT * t * control.z + t * t * end.z
  );
}

function updateGravityUi(gravityInfluence) {
  if (!gravityInfluence) {
    ui.gravityDriverValue.textContent = getText().notAvailable;
    ui.gravityEarthValue.textContent = getText().notAvailable;
    ui.gravityMoonValue.textContent = getText().notAvailable;
    ui.gravityNetValue.textContent = getText().notAvailable;
    return;
  }

  const gravityText = getText().gravity;
  if (gravityInfluence.dominant === "earth") {
    ui.gravityDriverValue.textContent = gravityText.driverEarth;
    ui.gravityNote.textContent = gravityText.noteEarth;
  } else if (gravityInfluence.dominant === "moon") {
    ui.gravityDriverValue.textContent = gravityText.driverMoon;
    ui.gravityNote.textContent = gravityText.noteMoon;
  } else {
    ui.gravityDriverValue.textContent = gravityText.driverBalanced;
    ui.gravityNote.textContent = gravityText.noteBalanced;
  }

  ui.gravityEarthValue.textContent = `${formatAcceleration(gravityInfluence.earthAccelMs2)} / ${Math.round(gravityInfluence.earthShare * 100)}%`;
  ui.gravityMoonValue.textContent = `${formatAcceleration(gravityInfluence.moonAccelMs2)} / ${Math.round(gravityInfluence.moonShare * 100)}%`;
  ui.gravityNetValue.textContent = formatAcceleration(gravityInfluence.netAccelMs2);
}

function formatAcceleration(valueMs2) {
  if (typeof valueMs2 !== "number" || !Number.isFinite(valueMs2)) {
    return getText().notAvailable;
  }

  if (valueMs2 >= 0.02) {
    const digits = valueMs2 >= 1 ? 2 : 3;
    return `${valueMs2.toLocaleString(getText().locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    })} m/s^2`;
  }

  const milliValue = valueMs2 * 1000;
  return `${milliValue.toLocaleString(getText().locale, {
    minimumFractionDigits: milliValue >= 1 ? 1 : 2,
    maximumFractionDigits: milliValue >= 1 ? 1 : 2,
  })} mm/s^2`;
}

function getFocusTargetPosition(name, target) {
  if (name === "earth") {
    return target.copy(stage.earth.position);
  }
  if (name === "moon") {
    return target.copy(stage.moon.position);
  }
  return target.copy(stage.ship.position);
}

function getFocusOffsetPreset(name) {
  if (name === "earth") {
    return new THREE.Vector3(4.2, -3.1, 1.7);
  }
  if (name === "moon") {
    return new THREE.Vector3(2.25, -1.75, 0.86);
  }
  return new THREE.Vector3(1.9, -1.55, 0.82);
}

function getPreferredFocusOffset(name) {
  const preset = getFocusOffsetPreset(name);
  const currentOffset = tempVecB.copy(camera.position).sub(controls.target);
  const presetLength = preset.length();
  if (currentOffset.lengthSq() < 1e-6 || currentOffset.length() > presetLength * 5 || currentOffset.length() < presetLength * 0.3) {
    return preset.clone();
  }
  return currentOffset.clone().setLength(THREE.MathUtils.clamp(currentOffset.length(), presetLength * 0.8, presetLength * 1.6));
}

function setCameraMode(mode) {
  state.cameraMode = mode;
  if (mode !== "free") {
    state.focusTargetName = "ship";
  }
  controls.enablePan = state.cameraMode === "free" && !state.focusTargetName;
  state.hasManualOrbit = state.cameraMode === "free";
  state.lastOrbitChange = 0;
  ui.cameraModes.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item.dataset.camera === mode));
}

function pickFocusTarget(event) {
  const focusName = getHoveredFocusName(event);
  if (!focusName) {
    return;
  }
  focusCameraOn(focusName);
}

function getHoveredFocusName(event) {
  if (!stage.interactables) {
    return null;
  }
  const rect = renderer.domElement.getBoundingClientRect();
  pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointerNdc, camera);
  const intersections = raycaster.intersectObjects(stage.interactables, true);
  for (const hit of intersections) {
    const focusName = resolveFocusName(hit.object);
    if (focusName) {
      return focusName;
    }
  }
  return null;
}

function resolveFocusName(object) {
  let current = object;
  while (current) {
    if (current.userData?.focusName) {
      return current.userData.focusName;
    }
    current = current.parent;
  }
  return null;
}

function focusCameraOn(name) {
  state.focusTargetName = name;
  setCameraMode("free");

  const focusPos = getFocusTargetPosition(name, tempVecC);
  const preferredOffset = getPreferredFocusOffset(name);

  cameraTarget.copy(focusPos);
  controls.target.copy(focusPos);
  activeCameraOffset.copy(preferredOffset);
  desiredOffset.copy(preferredOffset);
  desiredCamera.copy(focusPos).add(preferredOffset);
  camera.position.copy(desiredCamera);

  state.userOrbiting = false;
  state.hasManualOrbit = true;
  updateShipScale();
  updateFocusMarkers();
}

function updateSolarInset(frame) {
  const date = new Date(frame.utc);
  let angle = -Math.PI / 2;
  let radius = 49;

  if (Array.isArray(frame.sunPosKm)) {
    const heliocentric = tempVecA.set(-frame.sunPosKm[0], -frame.sunPosKm[1], -frame.sunPosKm[2]);
    const obliquity = THREE.MathUtils.degToRad(23.439281);
    const eclipticX = heliocentric.x;
    const eclipticY = heliocentric.y * Math.cos(obliquity) + heliocentric.z * Math.sin(obliquity);
    const heliocentricDistanceKm = heliocentric.length();
    angle = Math.atan2(eclipticY, eclipticX);
    radius = 49 * THREE.MathUtils.clamp(heliocentricDistanceKm / 149597870.7, 0.972, 1.028);
  }

  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  ui.solarEarth.style.transform = `translate(${x}px, ${y}px)`;
  ui.solarDate.textContent = new Intl.DateTimeFormat(getText().locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

function kmToScene(values) {
  return new THREE.Vector3(values[0] * state.scale, values[1] * state.scale, values[2] * state.scale);
}

function buildDenseShipPathPoints() {
  const points = [];
  const totalFrames = state.data.frames.length;
  const step = 1 / DENSE_PATH_SUBDIVISIONS;

  for (let frameFloat = 1; frameFloat < totalFrames; frameFloat += step) {
    const positionKm = sampleShipPositionKm(frameFloat);
    if (Array.isArray(positionKm)) {
      points.push(kmToScene(positionKm));
    }
  }

  const finalPositionKm = sampleShipPositionKm(totalFrames);
  if (Array.isArray(finalPositionKm)) {
    points.push(kmToScene(finalPositionKm));
  }

  return points;
}

function sampleInterpolatedFrame(frameFloat) {
  const totalFrames = state.data.frames.length;
  const clamped = THREE.MathUtils.clamp(frameFloat, 1, totalFrames);
  const lowerIndex = Math.max(0, Math.floor(clamped) - 1);
  const upperIndex = Math.min(totalFrames - 1, lowerIndex + 1);
  const alpha = THREE.MathUtils.clamp(clamped - (lowerIndex + 1), 0, 1);
  const lower = state.data.frames[lowerIndex];
  const upper = state.data.frames[upperIndex];
  const roundedIndex = Math.max(1, Math.min(totalFrames, Math.round(clamped)));
  const rounded = state.data.frames[roundedIndex - 1];

  return {
    frameFloat: clamped,
    frameIndex: roundedIndex,
    utc: rounded.utc,
    segment: rounded.segment,
    activeEvent: rounded.activeEvent,
    hasPublicVector: rounded.hasPublicVector,
    earthQuat: slerpQuaternionArray(lower.earthQuat, upper.earthQuat, alpha),
    moonPosKm: lerpArray(lower.moonPosKm, upper.moonPosKm, alpha),
    moonQuat: slerpQuaternionArray(lower.moonQuat, upper.moonQuat, alpha),
    sunPosKm: lerpArray(lower.sunPosKm, upper.sunPosKm, alpha),
    shipPosKm: sampleShipPositionKm(clamped),
    shipVelKm: sampleShipVelocityKm(clamped),
    earthDistanceKm: lerpMaybeNumber(lower.earthDistanceKm, upper.earthDistanceKm, alpha),
    speedKmApprox: lerpMaybeNumber(lower.speedKmApprox, upper.speedKmApprox, alpha),
  };
}

function buildShipTangents() {
  return state.data.frames.map((_, index) => estimateShipVelocity(index));
}

function estimateShipVelocity(index) {
  const frames = state.data.frames;
  const times = state.frameTimesSec;
  const current = frames[index];

  if (!Array.isArray(current?.shipPosKm)) {
    return Array.isArray(current?.shipVelKm) ? current.shipVelKm : null;
  }

  if (index > 0 && index < frames.length - 1 && Array.isArray(frames[index - 1].shipPosKm) && Array.isArray(frames[index + 1].shipPosKm)) {
    const dt = Math.max(times[index + 1] - times[index - 1], 1e-6);
    return [
      (frames[index + 1].shipPosKm[0] - frames[index - 1].shipPosKm[0]) / dt,
      (frames[index + 1].shipPosKm[1] - frames[index - 1].shipPosKm[1]) / dt,
      (frames[index + 1].shipPosKm[2] - frames[index - 1].shipPosKm[2]) / dt,
    ];
  }

  if (index < frames.length - 1 && Array.isArray(frames[index + 1].shipPosKm)) {
    const dt = Math.max(times[index + 1] - times[index], 1e-6);
    return [
      (frames[index + 1].shipPosKm[0] - current.shipPosKm[0]) / dt,
      (frames[index + 1].shipPosKm[1] - current.shipPosKm[1]) / dt,
      (frames[index + 1].shipPosKm[2] - current.shipPosKm[2]) / dt,
    ];
  }

  if (index > 0 && Array.isArray(frames[index - 1].shipPosKm)) {
    const dt = Math.max(times[index] - times[index - 1], 1e-6);
    return [
      (current.shipPosKm[0] - frames[index - 1].shipPosKm[0]) / dt,
      (current.shipPosKm[1] - frames[index - 1].shipPosKm[1]) / dt,
      (current.shipPosKm[2] - frames[index - 1].shipPosKm[2]) / dt,
    ];
  }

  return Array.isArray(current.shipVelKm) ? current.shipVelKm : null;
}

function sampleShipPositionKm(frameFloat) {
  const sample = sampleShipHermite(frameFloat);
  return sample?.position ?? null;
}

function sampleShipVelocityKm(frameFloat) {
  const sample = sampleShipHermite(frameFloat);
  return sample?.velocity ?? null;
}

function sampleShipHermite(frameFloat) {
  const totalFrames = state.data.frames.length;
  const clamped = THREE.MathUtils.clamp(frameFloat, 1, totalFrames);
  const lowerIndex = Math.max(0, Math.floor(clamped) - 1);
  const upperIndex = Math.min(totalFrames - 1, lowerIndex + 1);
  const alpha = THREE.MathUtils.clamp(clamped - (lowerIndex + 1), 0, 1);
  const lower = state.data.frames[lowerIndex];
  const upper = state.data.frames[upperIndex];

  if (!Array.isArray(lower.shipPosKm) || !Array.isArray(upper.shipPosKm)) {
    return {
      position: lerpMaybeArray(lower.shipPosKm, upper.shipPosKm, alpha),
      velocity: lerpMaybeArray(lower.shipVelKm, upper.shipVelKm, alpha),
    };
  }

  const dt = Math.max(state.frameTimesSec[upperIndex] - state.frameTimesSec[lowerIndex], 1 / 30);
  const tangentLower = state.shipTangentsKmps?.[lowerIndex] ?? lower.shipVelKm;
  const tangentUpper = state.shipTangentsKmps?.[upperIndex] ?? upper.shipVelKm;
  if (!Array.isArray(tangentLower) || !Array.isArray(tangentUpper)) {
    return {
      position: lerpArray(lower.shipPosKm, upper.shipPosKm, alpha),
      velocity: lerpMaybeArray(lower.shipVelKm, upper.shipVelKm, alpha),
    };
  }

  const alpha2 = alpha * alpha;
  const alpha3 = alpha2 * alpha;
  const h00 = 2 * alpha3 - 3 * alpha2 + 1;
  const h10 = alpha3 - 2 * alpha2 + alpha;
  const h01 = -2 * alpha3 + 3 * alpha2;
  const h11 = alpha3 - alpha2;
  const dh00 = 6 * alpha2 - 6 * alpha;
  const dh10 = 3 * alpha2 - 4 * alpha + 1;
  const dh01 = -6 * alpha2 + 6 * alpha;
  const dh11 = 3 * alpha2 - 2 * alpha;

  const position = [0, 0, 0];
  const velocity = [0, 0, 0];

  for (let axis = 0; axis < 3; axis += 1) {
    const p0 = lower.shipPosKm[axis];
    const p1 = upper.shipPosKm[axis];
    const m0 = tangentLower[axis] * dt;
    const m1 = tangentUpper[axis] * dt;
    position[axis] = h00 * p0 + h10 * m0 + h01 * p1 + h11 * m1;
    velocity[axis] = (dh00 * p0 + dh10 * m0 + dh01 * p1 + dh11 * m1) / dt;
  }

  return { position, velocity };
}

function lerpArray(a, b, alpha) {
  if (!Array.isArray(a) || !Array.isArray(b)) {
    return Array.isArray(a) ? a : b;
  }
  return [
    THREE.MathUtils.lerp(a[0], b[0], alpha),
    THREE.MathUtils.lerp(a[1], b[1], alpha),
    THREE.MathUtils.lerp(a[2], b[2], alpha),
  ];
}

function lerpMaybeArray(a, b, alpha) {
  if (Array.isArray(a) && Array.isArray(b)) {
    return lerpArray(a, b, alpha);
  }
  if (Array.isArray(a)) {
    return a;
  }
  if (Array.isArray(b)) {
    return b;
  }
  return null;
}

function lerpMaybeNumber(a, b, alpha) {
  if (typeof a === "number" && typeof b === "number") {
    return THREE.MathUtils.lerp(a, b, alpha);
  }
  if (typeof a === "number") {
    return a;
  }
  if (typeof b === "number") {
    return b;
  }
  return null;
}

function slerpQuaternionArray(a, b, alpha) {
  tempQuatA.set(a[1], a[2], a[3], a[0]);
  tempQuatB.set(b[1], b[2], b[3], b[0]);
  tempQuatC.copy(tempQuatA).slerp(tempQuatB, alpha);
  return [tempQuatC.w, tempQuatC.x, tempQuatC.y, tempQuatC.z];
}

function findEventFrame(slug) {
  return state.data.events.find((event) => event.slug === slug).frame;
}

function getEventBySlug(slug) {
  return state.data.events.find((event) => event.slug === slug) ?? null;
}

function humanizeSegment(segment) {
  return getText().segments[segment] || segment;
}

function formatUtc(value) {
  const date = new Date(value);
  return new Intl.DateTimeFormat(getText().locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

function localizeEvent(event) {
  const localized = getText().events[event.slug];
  if (!localized) {
    return event;
  }
  return {
    ...event,
    title: localized.title,
    caption: localized.caption,
  };
}

function formatMissionClock(frameCount) {
  const totalSeconds = Math.max(0, Math.floor(frameCount / 30));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
