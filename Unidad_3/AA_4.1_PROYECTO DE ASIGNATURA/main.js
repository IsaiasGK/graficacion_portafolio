import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import logoTecNM from './logo-tecnm.webp';
import logoISC from './logo-isc.webp';

const proyecto = {
  alumno: 'Isaias Eliel Gasca Ku',
  asignatura: 'Graficación',
  semestre: '3.º',
  grupo: '3A',
  carrera: 'Ingeniería en Sistemas Computacionales',
  docente: 'MTI. Paloma Gongora Sabido',
  institucion: 'TecNM · Campus Felipe Carrillo Puerto',
  logoInstitucion: logoTecNM,
  logoCarrera: logoISC
};

const escena = new THREE.Scene();
escena.background = new THREE.Color('#182936');

const camara = new THREE.PerspectiveCamera(60, 1, 0.1, 65);
camara.rotation.order = 'YXZ';
camara.position.set(0, 1.85, 8);

const renderizador = new THREE.WebGLRenderer({ antialias: true });
renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;

const lienzo = renderizador.domElement;
lienzo.tabIndex = 0;
lienzo.setAttribute('aria-label', 'Área de exploración 3D');
document.querySelector('#escena').append(lienzo);

function ajustarPantalla() {
  camara.aspect = window.innerWidth / window.innerHeight;
  camara.updateProjectionMatrix();
  renderizador.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', ajustarPantalla);
ajustarPantalla();

function material(color, propiedades = {}) {
  return new THREE.MeshStandardMaterial({ color, ...propiedades });
}

// Texturas dibujadas desde código.
function crearTextura(esPiso) {
  const superficie = document.createElement('canvas');
  superficie.width = superficie.height = 128;
  const ctx = superficie.getContext('2d');

  ctx.fillStyle = esPiso ? '#b3bcc3' : '#c6d1d8';
  ctx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 1000; i++) {
    const x = (i * 47 + Math.floor(i / 13) * 9) % 128;
    const y = (i * 31 + Math.floor(i / 17) * 5) % 128;
    ctx.fillStyle = i % 2 ? '#ffffff40' : '#18273330';
    ctx.fillRect(x, y, esPiso ? 2 : 8, 1);
  }

  if (esPiso) {
    ctx.strokeStyle = '#64717b';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 128, 128);
  }

  const textura = new THREE.CanvasTexture(superficie);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  if (esPiso) textura.repeat.set(14, 9);
  return textura;
}

const piso = material('#b7c2cb', {
  map: crearTextura(true),
  roughness: 0.88
});

const metal = material('#869eaf', {
  map: crearTextura(false),
  roughness: 0.38,
  metalness: 0.36
});

const pared = material('#8a9daa', { roughness: 0.85 });
const oscuro = material('#223748');
const amarillo = material('#f5a939');
const verde = material('#2ccab2');
const azul = material('#74a8f5');

function malla(geometria, acabado, x, y, z, padre = escena) {
  const objeto = new THREE.Mesh(geometria, acabado);
  objeto.position.set(x, y, z);
  objeto.castShadow = true;
  objeto.receiveShadow = true;
  padre.add(objeto);
  return objeto;
}

function caja(ancho, alto, fondo, acabado, x, y, z, padre) {
  return malla(
    new THREE.BoxGeometry(ancho, alto, fondo),
    acabado, x, y, z, padre
  );
}

function cilindro(radio, alto, acabado, x, y, z, padre) {
  return malla(
    new THREE.CylinderGeometry(radio, radio, alto, 24),
    acabado, x, y, z, padre
  );
}

function grupo(x, y, z, padre = escena) {
  const objeto = new THREE.Group();
  objeto.position.set(x, y, z);
  padre.add(objeto);
  return objeto;
}

function letrero(ancho, alto, x, y, z, lineas, color, logos = []) {
  const superficie = document.createElement('canvas');
  superficie.width = 1024;
  superficie.height = Math.round(1024 * alto / ancho);
  const ctx = superficie.getContext('2d');

  ctx.fillStyle = '#102431';
  ctx.fillRect(0, 0, superficie.width, superficie.height);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 15, superficie.height);

  lineas.forEach((linea, indice) => {
    ctx.font = indice === 0 ? 'bold 60px system-ui' : '40px system-ui';
    ctx.fillStyle = indice === 0 ? color : '#eef7ff';
    ctx.fillText(linea, 40, 80 + indice * 63, 944);
  });

  const textura = new THREE.CanvasTexture(superficie);
  textura.colorSpace = THREE.SRGBColorSpace;

  logos.forEach((url, indice) => {
    if (!url) return;
    const imagen = new Image();
    imagen.onload = () => {
      const escala = Math.min(170 / imagen.width, 105 / imagen.height);
      ctx.drawImage(
        imagen, 40 + indice * 205, superficie.height - 125,
        imagen.width * escala, imagen.height * escala
      );
      textura.needsUpdate = true;
    };
    imagen.src = url;
  });

  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: textura })
  );
  panel.position.set(x, y, z);
  escena.add(panel);
  return panel;
}

// Escenario e iluminación del laboratorio.
escena.background = new THREE.Color('#14232f');

const panelOscuro = material('#263c4b', { roughness: 0.65 });
const marcoMetalico = material('#627c8d', {
  metalness: 0.28,
  roughness: 0.52
});

function materialLuminoso(color, intensidad) {
  return material(color, {
    emissive: color,
    emissiveIntensity: intensidad
  });
}

const luzTecho = materialLuminoso('#e4f0ff', 0.7);
const luzPasillo = materialLuminoso('#67cbbb', 0.35);

// Piso y paredes. Dejamos libre el frente por donde inicia el recorrido.
caja(28, 0.2, 18, piso, 0, -0.1, 0).castShadow = false;
caja(28, 5, 0.25, pared, 0, 2.5, -8);
caja(0.25, 5, 18, pared, -14, 2.5, 0);
caja(0.25, 5, 18, pared, 14, 2.5, 0);

// Paneles metálicos detrás de las tres estaciones.
for (const x of [-8, 0, 8]) {
  caja(6.8, 2.95, 0.16, panelOscuro, x, 1.72, -7.76);
  caja(6.8, 0.07, 0.06, marcoMetalico, x, 3.22, -7.64);

  // Ranuras de ventilación en la parte baja del panel.
  for (let i = 0; i < 5; i++) {
    caja(0.65, 0.045, 0.035, oscuro, x + 2.5, 0.62 + i * 0.12, -7.66);
  }
}

// Columnas que separan visualmente las estaciones.
for (const x of [-12, -4, 4, 12]) {
  caja(0.22, 4.9, 0.35, marcoMetalico, x, 2.45, -7.58);
}

// Canaleta lateral con una línea de luz discreta.
for (const x of [-13.78, 13.78]) {
  caja(0.12, 0.27, 17.2, panelOscuro, x, 2.7, 0);
  caja(0.035, 0.035, 17, luzPasillo, x * 0.993, 2.7, 0);
}

// Luminarias suspendidas. Las placas de color coinciden con cada estación.
const coloresEstacion = ['#ffc26a', '#7ce8cf', '#abc9ff'];

[-8, 0, 8].forEach((x, i) => {
  caja(0.12, 0.28, 0.28, marcoMetalico, x, 4.85, -7.62);

  // Desactivamos su sombra para mantener visibles las piezas de abajo.
  caja(6.3, 0.16, 0.58, panelOscuro, x, 4.65, -3.7).castShadow = false;
  caja(5.4, 0.035, 0.31, luzTecho, x, 4.55, -3.7).castShadow = false;

  // Marcas de piso frente a cada estación.
  const marca = materialLuminoso(coloresEstacion[i], 0.25);
  caja(2.7, 0.012, 0.08, marca, x, 0.01, -0.65).castShadow = false;
  caja(0.08, 0.012, 0.8, marca, x - 1.31, 0.01, -1.01).castShadow = false;
  caja(0.08, 0.012, 0.8, marca, x + 1.31, 0.01, -1.01).castShadow = false;
});

// Dos líneas delgadas marcan el pasillo de exploración.
for (const z of [0.35, 1.8]) {
  caja(23.5, 0.012, 0.045, luzPasillo, 0, 0.01, z).castShadow = false;
}

// Luz general y luz principal con sombras suaves.
// Los focos de cada estación se agregan más adelante en el archivo.
escena.add(new THREE.HemisphereLight('#e3f2ff', '#485762', 1.65));

const sol = new THREE.DirectionalLight('#fff1de', 2.1);
sol.position.set(-7, 12, 7);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, {
  left: -17,
  right: 17,
  top: 14,
  bottom: -14,
  near: 0.5,
  far: 42
});
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.normalBias = 0.035;
escena.add(sol);

const estaciones = [
  { x: -8, nombre: 'Brazo mecánico', color: '#ffc26a' },
  { x: 0, nombre: 'Carrito robot', color: '#7ce8cf' },
  { x: 8, nombre: 'Robot y compuerta', color: '#abc9ff' }
];

const interactivos = [];

function registrar(objeto, accion) {
  objeto.userData.accion = accion;
  interactivos.push(objeto);
}

estaciones.forEach(({ x, nombre, color }, indice) => {
  caja(6.2, 0.3, 4.4, oscuro, x, 0.15, -3.8);
  const borde = material(color, { emissive: color, emissiveIntensity: 0.3 });
  caja(6.2, 0.06, 0.06, borde, x, 0.23, -1.58);

  letrero(
    6.2, 1.35, x, 3.8, -7.56,
    [nombre, 'Estación ' + (indice + 1)], color
  );

  const placa = letrero(
    2.7, 0.7, x, 0.95, -1.52,
    [nombre, 'Clic para controlar'], color
  );
  registrar(placa, () => abrirEstacion(indice));

  const foco = new THREE.SpotLight(color, 58, 15, 0.53, 0.65);
  foco.position.set(x, 5, -1.4);
  foco.target.position.set(x, 0.6, -3.9);
  escena.add(foco, foco.target);
});

// Estación 1. Las articulaciones se mueven con sus grupos hijos.
const brazo = grupo(-8, 0.3, -3.9);
cilindro(0.9, 0.23, metal, 0, 0.12, 0, brazo);

const baseGiratoria = grupo(0, 0.24, 0, brazo);
cilindro(0.56, 0.3, amarillo, 0, 0.15, 0, baseGiratoria);

const hombro = grupo(0, 0.35, 0, baseGiratoria);
caja(0.4, 1.25, 0.45, amarillo, 0, 0.6, 0, hombro);

const codo = grupo(0, 1.2, 0, hombro);
cilindro(0.3, 0.5, oscuro, 0, 0, 0, codo).rotation.z = Math.PI / 2;
caja(0.33, 1, 0.38, metal, 0, 0.47, 0, codo);
caja(0.82, 0.17, 0.3, amarillo, 0, 0.95, 0, codo);

const dedoIzquierdo = caja(0.14, 0.3, 0.24, amarillo, -0.24, 1.13, 0, codo);
const dedoDerecho = caja(0.14, 0.3, 0.24, amarillo, 0.24, 1.13, 0, codo);
registrar(brazo, () => abrirEstacion(0));

const brazoManual = {
  activo: false,
  base: 0,
  hombro: -0.3,
  codo: -0.85,
  pinza: 0.24
};

function leerPoseBrazo() {
  brazoManual.base = baseGiratoria.rotation.y;
  brazoManual.hombro = hombro.rotation.z;
  brazoManual.codo = codo.rotation.z;
  brazoManual.pinza = dedoDerecho.position.x;
}

function animarBrazo(tiempo) {
  const manual = brazoManual.activo;
  baseGiratoria.rotation.y = manual ? brazoManual.base : Math.sin(tiempo * 0.85) * 0.9;
  hombro.rotation.z = manual ? brazoManual.hombro : -0.3 + Math.sin(tiempo) * 0.22;
  codo.rotation.z = manual ? brazoManual.codo : -0.85 + Math.cos(tiempo * 1.2) * 0.28;

  const apertura = manual ? brazoManual.pinza : 0.23 + Math.sin(tiempo * 1.4) * 0.05;
  dedoIzquierdo.position.x = -apertura;
  dedoDerecho.position.x = apertura;
}

// Estación 2. El frente del carrito apunta hacia su eje Z positivo.
const carrito = grupo(0, 0.3, -3.9);
caja(1.55, 0.33, 1.9, verde, 0, 0.41, 0, carrito);
caja(1.17, 0.22, 1.15, metal, 0, 0.68, -0.15, carrito);
caja(0.16, 0.48, 0.16, metal, 0, 1, 0.27, carrito);
caja(0.62, 0.23, 0.34, amarillo, 0, 1.27, 0.27, carrito);
caja(0.72, 0.13, 0.09, amarillo, 0, 0.46, 0.97, carrito);

const ruedas = [];

for (const x of [-0.8, 0.8]) {
  for (const z of [-0.61, 0.61]) {
    const eje = grupo(x, 0.32, z, carrito);
    cilindro(0.32, 0.24, oscuro, 0, 0, 0, eje).rotation.z = Math.PI / 2;

    const lado = Math.sign(x);
    cilindro(0.21, 0.04, metal, lado * 0.13, 0, 0, eje).rotation.z = Math.PI / 2;
    caja(0.03, 0.09, 0.04, amarillo, lado * 0.16, 0.13, 0, eje);

    ruedas.push(eje);
  }
}

registrar(carrito, () => abrirEstacion(1));

let carritoManual = false;

function moverCarrito(paso) {
  carritoManual = true;

  const xAnterior = carrito.position.x;
  const zAnterior = carrito.position.z;
  const angulo = carrito.rotation.y;

  carrito.position.x = THREE.MathUtils.clamp(
    xAnterior + Math.sin(angulo) * paso, -1.9, 1.9
  );
  carrito.position.z = THREE.MathUtils.clamp(
    zAnterior + Math.cos(angulo) * paso, -4.85, -2.75
  );

  const distancia = Math.hypot(
    carrito.position.x - xAnterior,
    carrito.position.z - zAnterior
  ) * Math.sign(paso);

  ruedas.forEach(rueda => {
    rueda.rotation.x += distancia / 0.32;
  });
}

function girarCarrito(angulo) {
  carritoManual = true;
  carrito.rotation.y += angulo;
}

// Estación 3. Banda transportadora y compuerta.
const celda = grupo(8, 0.3, -3.4);
caja(4.7, 0.45, 1.55, metal, 0, 0.32, 0, celda);
caja(4.55, 0.12, 1.42, oscuro, 0, 0.56, 0, celda);

for (let i = -8; i <= 8; i++) {
  caja(0.05, 0.03, 1.36, metal, i * 0.25, 0.63, 0, celda);
}

for (const z of [-0.73, 0.73]) {
  caja(0.17, 1.75, 0.16, amarillo, 0.75, 1.03, z, celda);
}

caja(0.22, 0.18, 1.6, amarillo, 0.75, 1.92, 0, celda);
const compuerta = caja(0.15, 0.72, 1.37, metal, 0.75, 0.98, 0, celda);
const paquete = caja(0.42, 0.3, 0.5, amarillo, -1.65, 0.8, 0, celda);

const materialSemaforo = material('#ff654f', {
  emissive: '#ff4239',
  emissiveIntensity: 0.65
});
cilindro(0.13, 0.18, materialSemaforo, 0.75, 2.1, 0.57, celda);
registrar(celda, () => abrirEstacion(2));

let compuertaAbierta = false;

function alternarCompuerta() {
  compuertaAbierta = !compuertaAbierta;
  const color = compuertaAbierta ? '#53e7a3' : '#ff654f';
  materialSemaforo.color.set(color);
  materialSemaforo.emissive.set(color);
  actualizarEstadoRobot();
}

// Robot articulado local para que los controles funcionen también sin Internet.
const baseRobot = grupo(6.3, 0.3, -5.07);
const robotLocal = grupo(0, 0, 0, baseRobot);

caja(0.56, 0.67, 0.34, azul, 0, 0.98, 0, robotLocal);
caja(0.37, 0.11, 0.04, verde, 0, 1, 0.19, robotLocal);
caja(0.48, 0.38, 0.36, metal, 0, 1.54, 0, robotLocal);

for (const x of [-0.12, 0.12]) {
  caja(0.08, 0.075, 0.04, verde, x, 1.57, 0.19, robotLocal);
  caja(0.17, 0.49, 0.18, metal, x * 1.25, 0.4, 0, robotLocal);
  caja(0.22, 0.15, 0.35, oscuro, x * 1.25, 0.1, 0.055, robotLocal);
}

const brazoRobotIzq = grupo(-0.36, 1.2, 0, robotLocal);
const brazoRobotDer = grupo(0.36, 1.2, 0, robotLocal);
caja(0.15, 0.5, 0.17, metal, 0, -0.22, 0, brazoRobotIzq);
caja(0.15, 0.5, 0.17, metal, 0, -0.22, 0, brazoRobotDer);

registrar(baseRobot, () => abrirEstacion(2));

let mezclador;
let accionExterna;
let robotExterno;
const clipsRobot = new Map();
let modoRobot = 'reposo';
let tiempoRobot = 0;
let compuertaPendiente = false;

const nombresModo = {
  reposo: 'En reposo',
  baile: 'Bailando',
  señal: 'Enviando señal'
};

function actualizarEstadoRobot() {
  const indicador = document.querySelector('#estado-robot');
  if (indicador) {
    const puerta = compuertaAbierta ? 'abierta' : 'cerrada';
    indicador.textContent = 'Robot: ' + nombresModo[modoRobot] + ' · Compuerta: ' + puerta;
  }
}

function aplicarAnimacionExterna() {
  if (!mezclador) return;

  const nombre = { reposo: 'Idle', baile: 'Dance', señal: 'Wave' }[modoRobot];
  const clip = clipsRobot.get(nombre);

  accionExterna?.stop();
  accionExterna = undefined;

  robotLocal.visible = !clip;
  robotExterno.visible = Boolean(clip);

  if (!clip) return;

  accionExterna = mezclador.clipAction(clip);
  accionExterna.reset();

  if (modoRobot === 'señal') {
    accionExterna.setLoop(THREE.LoopOnce, 1);
    accionExterna.clampWhenFinished = true;
  } else {
    accionExterna.setLoop(THREE.LoopRepeat, Infinity);
    accionExterna.clampWhenFinished = false;
  }

  accionExterna.play();
  accionExterna.time = Math.min(tiempoRobot, clip.duration);
}

function cambiarModoRobot(modo) {
  modoRobot = modo;
  tiempoRobot = 0;
  compuertaPendiente = modo === 'señal';
  aplicarAnimacionExterna();
  actualizarEstadoRobot();
}

// Modelo externo de ejemplo de Three.js.
const modeloRobot = 'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb';

new GLTFLoader().load(
  modeloRobot,
  ({ scene: modelo, animations }) => {
    robotExterno = modelo;
    robotExterno.scale.setScalar(0.42);

    robotExterno.traverse(objeto => {
      if (!objeto.isMesh) return;
      objeto.castShadow = true;
      objeto.receiveShadow = true;
    });

    baseRobot.add(robotExterno);
    mezclador = new THREE.AnimationMixer(robotExterno);
    animations.forEach(clip => clipsRobot.set(clip.name, clip));
    aplicarAnimacionExterna();
  },
  undefined,
  () => {
    // El robot local ya está disponible y conserva todos los controles.
  }
);

function animarRobot(delta) {
  tiempoRobot += delta;
  mezclador?.update(delta);

  const t = tiempoRobot;
  let altura = 0;
  let giro = 0;
  let inclinacion = 0;
  let izquierdo = -0.12;
  let derecho = 0.12;

  if (modoRobot === 'baile') {
    altura = Math.abs(Math.sin(t * 6)) * 0.14;
    giro = Math.sin(t * 3) * 0.5;
    inclinacion = Math.sin(t * 6) * 0.15;
    izquierdo = -0.9 - Math.sin(t * 6) * 0.55;
    derecho = 0.9 - Math.sin(t * 6) * 0.55;
  }

  if (modoRobot === 'señal') {
    derecho = 2.1 + Math.sin(t * 10) * 0.24;
    const duracion = clipsRobot.get('Wave')?.duration ?? 1.7;

    if (t >= duracion && compuertaPendiente) {
      cambiarModoRobot('reposo');
      alternarCompuerta();
    }
  }

  robotLocal.position.y = altura;
  robotLocal.rotation.y = giro;
  robotLocal.rotation.z = inclinacion;
  brazoRobotIzq.rotation.z = izquierdo;
  brazoRobotDer.rotation.z = derecho;
}

// Ficha institucional.
const datosFicha = [
  proyecto.alumno,
  proyecto.institucion,
  proyecto.carrera,
  proyecto.asignatura + ' · ' + proyecto.semestre + ' semestre',
  'Grupo: ' + proyecto.grupo,
  'Docente: ' + proyecto.docente
];

const placaInstitucional = letrero(
  4.1, 2.75, -5.6, 1.75, 3.1,
  ['Ficha del proyecto', ...datosFicha],
  '#7ce8cf',
  [proyecto.logoInstitucion, proyecto.logoCarrera]
);

caja(4.16, 2.81, 0.12, oscuro, -5.6, 1.75, 3.02);

// Interfaz de controles.
const ficha = document.querySelector('#ficha');
const tituloFicha = document.querySelector('#titulo-ficha');
const textoFicha = document.querySelector('#texto-ficha');
const controles = document.querySelector('#controles');
const estado = document.querySelector('#estado');

function mostrarFicha(titulo, texto) {
  controles.replaceChildren();
  tituloFicha.textContent = titulo;
  textoFicha.textContent = texto;
  ficha.hidden = false;
}

function abrirFichaInstitucional() {
  mostrarFicha('Ficha del proyecto', datosFicha.join('\n'));
}

registrar(placaInstitucional, abrirFichaInstitucional);
document.querySelector('#institucional').onclick = abrirFichaInstitucional;
document.querySelector('#cerrar').onclick = () => {
  ficha.hidden = true;
};

function agregarBoton(texto, accion, destino = controles) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.textContent = texto;
  boton.addEventListener('click', accion);
  destino.append(boton);
}

function agregarDeslizador(texto, propiedad, minimo, maximo) {
  const etiqueta = document.createElement('label');
  etiqueta.textContent = texto;

  const entrada = document.createElement('input');
  entrada.type = 'range';
  entrada.name = propiedad;
  entrada.min = minimo;
  entrada.max = maximo;
  entrada.step = '0.01';
  entrada.value = brazoManual[propiedad];

  entrada.addEventListener('input', () => {
    const valor = Number(entrada.value);

    if (!brazoManual.activo) {
      leerPoseBrazo();
      brazoManual.activo = true;

      for (const control of controles.querySelectorAll('input')) {
        if (control !== entrada) control.value = brazoManual[control.name];
      }
    }

    brazoManual[propiedad] = valor;
  });

  etiqueta.append(entrada);
  controles.append(etiqueta);
}

function abrirEstacion(indice) {
  const nombre = estaciones[indice].nombre;

  if (indice === 0) {
    mostrarFicha(nombre, 'Usa los controles para colocar el brazo y mover la pinza.');
    if (!brazoManual.activo) leerPoseBrazo();

    agregarDeslizador('Giro de la base', 'base', -1.6, 1.6);
    agregarDeslizador('Inclinación del hombro', 'hombro', -0.95, 0.6);
    agregarDeslizador('Flexión del codo', 'codo', -1.55, 0.35);
    agregarDeslizador('Apertura de la pinza', 'pinza', 0.08, 0.34);
    agregarBoton('Movimiento automático', () => {
      brazoManual.activo = false;
    });
    return;
  }

  if (indice === 1) {
    mostrarFicha(nombre, 'Gira el carrito para elegir la dirección y después hazlo avanzar.');

    const botones = document.createElement('div');
    botones.className = 'botones-direccion';
    controles.append(botones);

    agregarBoton('↑ Avanzar', () => moverCarrito(0.28), botones);
    agregarBoton('↓ Retroceder', () => moverCarrito(-0.28), botones);
    agregarBoton('← Girar a la izquierda', () => girarCarrito(Math.PI / 8), botones);
    agregarBoton('Girar a la derecha →', () => girarCarrito(-Math.PI / 8), botones);
    agregarBoton('Movimiento automático', () => {
      carritoManual = false;
    });
    return;
  }

  mostrarFicha(
    nombre,
    'El robot puede bailar o saludar. Cuando termina de saludar, envía una señal que cambia la posición de la compuerta.'
  );

  agregarBoton('Bailar', () => cambiarModoRobot('baile'));
  agregarBoton('Saludar y enviar señal', () => cambiarModoRobot('señal'));
  agregarBoton('Volver a reposo', () => cambiarModoRobot('reposo'));
  agregarBoton('Abrir o cerrar compuerta', () => {
    if (compuertaPendiente) cambiarModoRobot('reposo');
    alternarCompuerta();
  });

  const indicador = document.createElement('p');
  indicador.id = 'estado-robot';
  indicador.setAttribute('role', 'status');
  controles.append(indicador);
  actualizarEstadoRobot();
}

// Navegación libre y recorrido guiado.
const botonLibre = document.querySelector('#libre');
const botonGuiado = document.querySelector('#guiado');
const teclas = new Set();

const teclasMovimiento = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
]);

let giroCamara = 0;
let inclinacionCamara = 0;
let puntero = null;
let recorrido = null;

function modoLibre() {
  recorrido = null;
  giroCamara = camara.rotation.y;
  inclinacionCamara = camara.rotation.x;
  botonLibre.setAttribute('aria-pressed', 'true');
  botonGuiado.setAttribute('aria-pressed', 'false');
  estado.textContent = 'Exploración libre';
}

function iniciarTramo(indice) {
  estado.textContent = 'Recorrido · ' + estaciones[indice].nombre;
  return {
    indice,
    tiempo: 0,
    origen: camara.position.clone(),
    orientacion: camara.quaternion.clone()
  };
}

botonLibre.onclick = modoLibre;
botonGuiado.onclick = () => {
  ficha.hidden = true;
  teclas.clear();
  recorrido = iniciarTramo(0);
  botonLibre.setAttribute('aria-pressed', 'false');
  botonGuiado.setAttribute('aria-pressed', 'true');
};

window.addEventListener('keydown', evento => {
  if (evento.code === 'Escape') {
    ficha.hidden = true;
    modoLibre();
    return;
  }

  if (!teclasMovimiento.has(evento.code)) return;
  if (evento.target instanceof HTMLInputElement) return;
  if (evento.target instanceof HTMLButtonElement) return;

  evento.preventDefault();
  teclas.add(evento.code);
});

window.addEventListener('keyup', evento => teclas.delete(evento.code));
window.addEventListener('blur', () => teclas.clear());

canvasControles();

function canvasControles() {
  const rayo = new THREE.Raycaster();
  const coordenadas = new THREE.Vector2();

  lienzo.addEventListener('pointerdown', evento => {
    if (evento.button !== 0 || puntero) return;
    lienzo.focus();
    lienzo.setPointerCapture(evento.pointerId);
    puntero = {
      id: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      distancia: 0
    };
  });

  lienzo.addEventListener('pointermove', evento => {
    if (puntero?.id !== evento.pointerId) return;

    const dx = evento.clientX - puntero.x;
    const dy = evento.clientY - puntero.y;
    puntero.x = evento.clientX;
    puntero.y = evento.clientY;
    puntero.distancia += Math.hypot(dx, dy);

    if (recorrido || puntero.distancia < 5) return;
    giroCamara -= dx * 0.004;
    inclinacionCamara = THREE.MathUtils.clamp(
      inclinacionCamara - dy * 0.004, -1, 1
    );
  });

  lienzo.addEventListener('pointercancel', () => {
    puntero = null;
  });

  lienzo.addEventListener('pointerup', evento => {
    if (puntero?.id !== evento.pointerId) return;

    const clic = puntero.distancia < 5;
    puntero = null;
    if (!clic) return;

    const rect = lienzo.getBoundingClientRect();
    coordenadas.set(
      ((evento.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((evento.clientY - rect.top) / rect.height) * 2
    );

    rayo.setFromCamera(coordenadas, camara);

    const impacto = rayo.intersectObjects(interactivos, true)
      .find(({ object }) => {
        for (let padre = object; padre; padre = padre.parent) {
          if (!padre.visible) return false;
        }
        return true;
      });

    let objeto = impacto?.object;
    while (objeto && !objeto.userData.accion) objeto = objeto.parent;
    objeto?.userData.accion();
  });
}

function avanzarLibre(delta) {
  camara.rotation.set(inclinacionCamara, giroCamara, 0);

  const frente = Number(teclas.has('KeyW') || teclas.has('ArrowUp'))
    - Number(teclas.has('KeyS') || teclas.has('ArrowDown'));
  const lateral = Number(teclas.has('KeyD') || teclas.has('ArrowRight'))
    - Number(teclas.has('KeyA') || teclas.has('ArrowLeft'));

  const paso = 4 * delta / Math.max(1, Math.hypot(frente, lateral));
  const x = camara.position.x + (lateral * Math.cos(giroCamara) - frente * Math.sin(giroCamara)) * paso;
  const z = camara.position.z - (frente * Math.cos(giroCamara) + lateral * Math.sin(giroCamara)) * paso;

  camara.position.x = THREE.MathUtils.clamp(x, -13.4, 13.4);
  camara.position.z = THREE.MathUtils.clamp(z, -7.4, 8.6);
}

const vistaGuiada = new THREE.PerspectiveCamera();
const destino = new THREE.Vector3();

function avanzarGuiado(delta) {
  recorrido.tiempo += delta;
  const estacion = estaciones[recorrido.indice];
  const progreso = Math.min(recorrido.tiempo / 4, 1);
  const suavizado = progreso * progreso * (3 - 2 * progreso);

  destino.set(estacion.x, 1.85, 2.4);
  camara.position.lerpVectors(recorrido.origen, destino, suavizado);

  vistaGuiada.position.copy(destino);
  vistaGuiada.lookAt(estacion.x, 1.6, -4.1);
  camara.quaternion.slerpQuaternions(
    recorrido.orientacion, vistaGuiada.quaternion, suavizado
  );

  if (recorrido.tiempo >= 8) {
    const siguiente = recorrido.indice + 1;
    if (siguiente < estaciones.length) recorrido = iniciarTramo(siguiente);
    else modoLibre();
  }
}

// Ciclo de animación.
const reloj = new THREE.Clock();

renderizador.setAnimationLoop(() => {
  const delta = Math.min(reloj.getDelta(), 0.05);
  const tiempo = reloj.elapsedTime;

  animarBrazo(tiempo);

  if (!carritoManual) {
    carrito.position.x = Math.sin(tiempo * 0.9) * 1.65;
    carrito.position.z = -3.9;
    carrito.rotation.y = Math.sin(tiempo * 0.9) * 0.52;
    ruedas.forEach(rueda => {
      rueda.rotation.x = tiempo * 1.8;
    });
  }

  compuerta.position.y = THREE.MathUtils.damp(
    compuerta.position.y, compuertaAbierta ? 1.48 : 0.98, 6, delta
  );

  const avance = (1 - Math.cos(tiempo * 1.4)) / 2;
  const puedePasar = compuertaAbierta && compuerta.position.y > 1.29;
  const destinoPaquete = -1.65 + avance * (puedePasar ? 3.35 : 2.08);

  paquete.position.x = THREE.MathUtils.damp(
    paquete.position.x, destinoPaquete, 9, delta
  );

  animarRobot(delta);

  if (recorrido) avanzarGuiado(delta);
  else avanzarLibre(delta);

  renderizador.render(escena, camara);
});
