import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";
import { OrbitControls } from "https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import { TWEEN } from "https://unpkg.com/three@0.160.0/examples/jsm/libs/tween.module.min.js";

console.clear();

/*=========================
  ESCENA
=========================*/

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

/*=========================
  CÁMARA
=========================*/

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
);

camera.position.set(0, 2, 8);

/*=========================
  RENDERER
=========================*/

const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById("webgl"),
    antialias: true,
    alpha: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));

/*=========================
  CONTROLES
=========================*/

const orbit = new OrbitControls(camera,renderer.domElement);

orbit.enableDamping = true;
orbit.dampingFactor = 0.05;
orbit.autoRotate = false;
orbit.autoRotateSpeed = 0.4;

/*=========================
  VARIABLES
=========================*/

const GALAXY_COUNT = 45000;

const galaxyGeometry = new THREE.BufferGeometry();

const positions = new Float32Array(GALAXY_COUNT * 3);
const colors = new Float32Array(GALAXY_COUNT * 3);
const sizes = new Float32Array(GALAXY_COUNT);

const colorInside = new THREE.Color("#ffffff");
const colorOutside = new THREE.Color("#6d5cff");

/*=========================
  GENERAR GALAXIA
=========================*/

const radius = 5;
const branches = 5;
const spin = 2;

for(let i=0;i<GALAXY_COUNT;i++){

    const i3=i*3;

    const r=Math.random()*radius;

    const branchAngle=(i%branches)/branches*Math.PI*2;

    const spinAngle=r*spin;

    const randomX=(Math.random()-0.5)*0.3*r;
    const randomY=(Math.random()-0.5)*0.15*r;
    const randomZ=(Math.random()-0.5)*0.3*r;

    positions[i3]=
        Math.cos(branchAngle+spinAngle)*r+randomX;

    positions[i3+1]=
        randomY;

    positions[i3+2]=
        Math.sin(branchAngle+spinAngle)*r+randomZ;

    const mixed=colorInside.clone();

    mixed.lerp(colorOutside,r/radius);

    colors[i3]=mixed.r;
    colors[i3+1]=mixed.g;
    colors[i3+2]=mixed.b;

    sizes[i]=Math.random()*3+1;

}

galaxyGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions,3)
);

galaxyGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colors,3)
);

galaxyGeometry.setAttribute(
    "size",
    new THREE.BufferAttribute(sizes,1)
);

/*=========================
  TEXTURA CIRCULAR
=========================*/

const canvasTexture=document.createElement("canvas");

canvasTexture.width=128;
canvasTexture.height=128;

const ctx=canvasTexture.getContext("2d");

const gradient=ctx.createRadialGradient(
64,
64,
0,
64,
64,
64
);

gradient.addColorStop(0,"rgba(255,255,255,1)");
gradient.addColorStop(0.2,"rgba(255,255,255,.8)");
gradient.addColorStop(0.5,"rgba(160,180,255,.3)");
gradient.addColorStop(1,"rgba(0,0,0,0)");

ctx.fillStyle=gradient;
ctx.fillRect(0,0,128,128);

const texture=new THREE.CanvasTexture(canvasTexture);
/*=========================
  MATERIAL DE LA GALAXIA
=========================*/

const galaxyMaterial = new THREE.ShaderMaterial({

    uniforms: {

        uTime: { value: 0 },
        uTexture: { value: texture }

    },

    vertexShader: `
        attribute float size;
        varying vec3 vColor;

        void main(){

            vColor = color;

            vec4 mvPosition = modelViewMatrix * vec4(position,1.0);

            gl_PointSize = size * 14.0;

            gl_PointSize *= (1.0 / -mvPosition.z);

            gl_Position = projectionMatrix * mvPosition;

        }
    `,

    fragmentShader: `
        uniform sampler2D uTexture;

        varying vec3 vColor;

        void main(){

            vec4 tex = texture2D(uTexture, gl_PointCoord);

            gl_FragColor = vec4(vColor,1.0) * tex;

        }
    `,

    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true

});

/*=========================
  CREAR GALAXIA
=========================*/

const galaxy = new THREE.Points(
    galaxyGeometry,
    galaxyMaterial
);

scene.add(galaxy);

/*=========================
  ESTRELLAS DE FONDO
=========================*/

const starGeometry = new THREE.BufferGeometry();

const STAR_COUNT = 12000;

const starPositions = new Float32Array(STAR_COUNT * 3);

for (let i = 0; i < STAR_COUNT; i++) {

    const i3 = i * 3;

    starPositions[i3] =
        (Math.random() - 0.5) * 800;

    starPositions[i3 + 1] =
        (Math.random() - 0.5) * 800;

    starPositions[i3 + 2] =
        (Math.random() - 0.5) * 800;

}

starGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(
        starPositions,
        3
    )

);

const starMaterial = new THREE.PointsMaterial({

    color: 0xffffff,

    size: 0.9,

    transparent: true,

    opacity: 0.8,

    blending: THREE.AdditiveBlending,

    depthWrite: false

});

const stars = new THREE.Points(

    starGeometry,

    starMaterial

);

scene.add(stars);

/*=========================
  NEBULOSA
=========================*/

const nebulaGeometry = new THREE.SphereGeometry(

    150,

    64,

    64

);

const nebulaMaterial = new THREE.MeshBasicMaterial({

    color: 0x201040,

    transparent: true,

    opacity: 0.08,

    side: THREE.BackSide

});

const nebula = new THREE.Mesh(

    nebulaGeometry,

    nebulaMaterial

);

scene.add(nebula);

/*=========================
  LUZ AMBIENTAL
=========================*/

const ambientLight = new THREE.AmbientLight(

    0xffffff,

    0.8

);

scene.add(ambientLight);

/*=========================
  LUZ PUNTUAL
=========================*/

const pointLight = new THREE.PointLight(

    0xffffff,

    5,

    100

);

pointLight.position.set(

    4,

    8,

    5

);

scene.add(pointLight);

/*=========================
  GRUPO GENERAL
=========================*/

const universe = new THREE.Group();

universe.add(galaxy);

universe.add(stars);

scene.add(universe);
/*=========================
    RELOJ
=========================*/

const clock = new THREE.Clock();

let mouse = {
    x: 0,
    y: 0
};

let targetRotation = {
    x: 0,
    y: 0
};

/*=========================
    EVENTOS DEL MOUSE
=========================*/

window.addEventListener("mousemove", (event) => {

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    targetRotation.y = mouse.x * 0.25;
    targetRotation.x = mouse.y * 0.12;

});

/*=========================
    EFECTO ZOOM
=========================*/

window.addEventListener("wheel", (event) => {

    camera.position.z += event.deltaY * 0.002;

    camera.position.z = THREE.MathUtils.clamp(
        camera.position.z,
        4,
        20
    );

});

/*=========================
    REDIMENSIONAR
=========================*/

window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

});

/*=========================
    TWEEN INICIAL
=========================*/

new TWEEN.Tween(camera.position)
.to(
    {
        x:0,
        y:1.5,
        z:7
    },
    2500
)
.easing(TWEEN.Easing.Quadratic.Out)
.start();

/*=========================
    ANIMACIÓN
=========================*/

function animate(){

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    TWEEN.update();

    orbit.update();

    /*-------------------------
        ROTACIÓN
    -------------------------*/

    universe.rotation.y += 0.0008;

    galaxy.rotation.y += 0.0005;

    stars.rotation.y += 0.00015;

    nebula.rotation.y -= 0.0002;

    /*-------------------------
        EFECTO RESPIRACIÓN
    -------------------------*/

    const scale =
        1 + Math.sin(elapsed * 0.8) * 0.03;

    galaxy.scale.set(
        scale,
        scale,
        scale
    );

    /*-------------------------
        MOVER CÁMARA
    -------------------------*/

    camera.rotation.x +=
        (targetRotation.x - camera.rotation.x)
        * 0.03;

    camera.rotation.y +=
        (targetRotation.y - camera.rotation.y)
        * 0.03;

    /*-------------------------
        MOVIMIENTO ESTRELLAS
    -------------------------*/

    stars.rotation.x =
        Math.sin(elapsed * 0.08) * 0.05;

    stars.rotation.z =
        Math.cos(elapsed * 0.05) * 0.05;

    /*-------------------------
        GALAXIA GIRANDO
    -------------------------*/

    galaxy.rotation.z =
        Math.sin(elapsed * 0.15) * 0.08;

    galaxy.rotation.x =
        Math.cos(elapsed * 0.12) * 0.04;

    /*-------------------------
        LUZ
    -------------------------*/

    pointLight.position.x =
        Math.sin(elapsed * 0.5) * 8;

    pointLight.position.z =
        Math.cos(elapsed * 0.5) * 8;
        animateEffects(elapsed);
    renderer.render(
        scene,
        camera
    );

}

animate();
/*==================================================
        NÚCLEO DE LA GALAXIA
==================================================*/

const coreGeometry = new THREE.SphereGeometry(
    0.28,
    32,
    32
);

const coreMaterial = new THREE.MeshBasicMaterial({

    color: 0xffffff,

    transparent: true,

    opacity: 1

});

const core = new THREE.Mesh(
    coreGeometry,
    coreMaterial
);

scene.add(core);

/*==================================================
        HALO DEL NÚCLEO
==================================================*/

const haloGeometry = new THREE.SphereGeometry(
    0.55,
    32,
    32
);

const haloMaterial = new THREE.MeshBasicMaterial({

    color: 0x88bbff,

    transparent: true,

    opacity: 0.22,

    blending: THREE.AdditiveBlending,

    side: THREE.DoubleSide

});

const halo = new THREE.Mesh(
    haloGeometry,
    haloMaterial
);

scene.add(halo);

/*==================================================
        POLVO ESPACIAL
==================================================*/

const dustGeometry = new THREE.BufferGeometry();

const DUST_COUNT = 7000;

const dustPositions = new Float32Array(
    DUST_COUNT * 3
);

for(let i=0;i<DUST_COUNT;i++){

    const i3 = i * 3;

    dustPositions[i3] =
        (Math.random()-0.5)*80;

    dustPositions[i3+1] =
        (Math.random()-0.5)*18;

    dustPositions[i3+2] =
        (Math.random()-0.5)*80;

}

dustGeometry.setAttribute(

    "position",

    new THREE.BufferAttribute(
        dustPositions,
        3
    )

);

const dustMaterial = new THREE.PointsMaterial({

    color:0xaaccff,

    size:0.12,

    transparent:true,

    opacity:0.35,

    depthWrite:false,

    blending:THREE.AdditiveBlending

});

const dust = new THREE.Points(
    dustGeometry,
    dustMaterial
);

scene.add(dust);

/*==================================================
        METEOROS
==================================================*/

const meteors = [];

for(let i=0;i<35;i++){

    const geometry =
        new THREE.SphereGeometry(
            0.03,
            8,
            8
        );

    const material =
        new THREE.MeshBasicMaterial({

            color:0xffffff

        });

    const meteor =
        new THREE.Mesh(
            geometry,
            material
        );

    meteor.position.set(

        (Math.random()-0.5)*60,

        (Math.random()-0.5)*20,

        (Math.random()-0.5)*60

    );

    meteor.userData.velocity =
        new THREE.Vector3(

            -0.15-Math.random()*0.25,

            (Math.random()-0.5)*0.02,

            -0.15-Math.random()*0.25

        );

    scene.add(meteor);

    meteors.push(meteor);

}

/*==================================================
        ANIMACIONES EXTRA
==================================================*/

function animateEffects(time){

    core.rotation.y += 0.01;

    halo.rotation.y -= 0.005;

    halo.scale.setScalar(

        1 +
        Math.sin(time*2)*0.08

    );

    dust.rotation.y += 0.0003;

    dust.rotation.x += 0.00005;

    meteors.forEach(meteor=>{

        meteor.position.add(
            meteor.userData.velocity
        );

        if(

            meteor.position.x < -35 ||

            meteor.position.z < -35

        ){

            meteor.position.set(

                35+Math.random()*10,

                (Math.random()-0.5)*20,

                35+Math.random()*10

            );

        }

    });

}
/*====================================
        COMETAS CON ESTELA
====================================*/

const cometGroup = new THREE.Group();
scene.add(cometGroup);

const comets = [];

for (let i = 0; i < 8; i++) {

    const comet = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 12, 12),
        new THREE.MeshBasicMaterial({
            color: 0xffffff
        })
    );

    comet.position.set(
        (Math.random() - 0.5) * 80,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 80
    );

    comet.velocity = new THREE.Vector3(
        -0.35 - Math.random() * 0.2,
        (Math.random() - 0.5) * 0.02,
        -0.25 - Math.random() * 0.2
    );

    cometGroup.add(comet);
    comets.push(comet);
}

/*====================================
        PARPADEO DE ESTRELLAS
====================================*/

let twinkle = 0;

function updateStars(delta){

    twinkle += delta;

    starMaterial.opacity =
        0.65 + Math.sin(twinkle * 2.5) * 0.2;

}

/*====================================
        MOVIMIENTO DE COMETAS
====================================*/

function updateComets(){

    comets.forEach(comet=>{

        comet.position.add(comet.velocity);

        if(
            comet.position.x < -50 ||
            comet.position.z < -50
        ){

            comet.position.set(
                50 + Math.random()*20,
                (Math.random()-0.5)*20,
                50 + Math.random()*20
            );

        }

    });

}

/*====================================
        PULSO DEL NÚCLEO
====================================*/

function updateCore(time){

    const pulse =
        1 + Math.sin(time * 4) * 0.15;

    core.scale.setScalar(pulse);

    halo.scale.setScalar(
        1.2 + Math.sin(time * 2) * 0.15
    );

}

/*====================================
        ROTACIÓN SUAVE
====================================*/

function updateUniverse(delta){

    universe.rotation.y += delta * 0.04;

    nebula.rotation.y -= delta * 0.01;

    dust.rotation.y += delta * 0.015;

}