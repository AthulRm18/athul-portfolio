"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useNatureTheme } from "./NatureThemeContext";
import type { SkyAtmosphere } from "./skyAtmosphere";
import { skyFragmentShader, skyVertexShader } from "./natureShaders";

interface ObstacleBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface BirdAgent {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  flapPhase: number;
  glideTimer: number;
  gliding: boolean;
  alpha: number;
}

interface BoatAgent {
  xRatio: number;
  depth: number;
  speed: number;
  scale: number;
  dir: 1 | -1;
  silhouette?: boolean;
}

function steerAvoidObstacles(
  x: number,
  y: number,
  vx: number,
  vy: number,
  obstacles: ObstacleBox[],
  margin: number
): { ax: number; ay: number } {
  let ax = 0;
  let ay = 0;
  const lookAheadX = x + vx * 0.45;
  const lookAheadY = y + vy * 0.45;

  for (let i = 0; i < obstacles.length; i++) {
    const b = obstacles[i];
    const exL = b.left - margin;
    const exR = b.right + margin;
    const exT = b.top - margin;
    const exB = b.bottom + margin;

    const inside =
      (x > exL && x < exR && y > exT && y < exB) ||
      (lookAheadX > exL && lookAheadX < exR && lookAheadY > exT && lookAheadY < exB);

    if (inside) {
      const cx = (b.left + b.right) * 0.5;
      const cy = (b.top + b.bottom) * 0.5;
      let dx = x - cx;
      let dy = y - cy;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;

      if (y < cy + (b.bottom - b.top) * 0.35) {
        dy -= 0.95;
      }
      ax += dx * 210;
      ay += dy * 210;
    }
  }
  return { ax, ay };
}

// 6 anatomical pixel-art coastal gull wingstroke frames (facing left; flipped cleanly when flying right)
const BIRD_FRAMES: string[][] = [
  // 0: High apex upstroke
  [
    ".......XX.......",
    "......XBBX......",
    ".....XBBX.......",
    "....XBBX........",
    "...XXBX.........",
    "YXBBBXXXXX......",
    ".XLLLLBXXXX.....",
    "...XXXXBBX......",
    ".......XX.......",
  ],
  // 1: High-mid downstroke
  [
    "....XXX.........",
    "...XBBBX........",
    "..XXBBBXX.......",
    "YXBBBBBBBXXX....",
    ".XLLLLLLBXXXX...",
    "...XXBBXXXX.....",
    ".....XXX........",
  ],
  // 2: Wide spread level wingbeat
  [
    "..XXXX..........",
    ".XBBBBXX........",
    "YXLLLLLBXXXX....",
    "..XXXXXBBXXXX...",
    "......XBBX......",
    ".......XX.......",
  ],
  // 3: Deep power downstroke
  [
    "YXBBBBXXXX......",
    ".XLLLLBXXXX.....",
    "...XXBBXXXX.....",
    "....XBBX........",
    "...XBBX.........",
    "..XBBX..........",
    "..XX............",
  ],
  // 4: Low recovery tuck
  [
    ".YXBBBXXXX......",
    "..XLLLBXXXX.....",
    "....XXBBXX......",
    ".....XBBX.......",
    "....XBBX........",
    "....XXX.........",
  ],
  // 5: Graceful soaring glide arc
  [
    "...XXX...XXX....",
    "..XBBBX.XBBX....",
    "YXLLLLLBXXXX....",
    "..XXXXXXBBX.....",
    "........XX......",
  ],
];

// Asymmetric wingstroke cycle: fast downstroke (0->1->2->3), smooth lift recovery (4->1)
const WINGBEAT_CYCLE = [0, 1, 2, 3, 4, 1];

function drawPixelBird(
  ctx: CanvasRenderingContext2D,
  bird: BirdAgent,
  darkColor: string,
  lightColor: string,
  beakColor: string,
  fade: number
) {
  if (fade <= 0.02) return;
  const heading = Math.atan2(bird.vy, bird.vx);
  const facingRight = Math.abs(heading) <= Math.PI * 0.5;
  const climbPitch = Math.atan2(bird.vy, Math.abs(bird.vx)) * 0.38;
  const p = Math.max(1.5, Math.round(2 * bird.scale * 10) / 10);

  let frameIdx = 5;
  if (!bird.gliding) {
    const phaseNorm = (bird.flapPhase / (Math.PI * 2)) % 1;
    // Slight ease toward power downstroke
    const easedPhase = Math.pow(phaseNorm < 0 ? phaseNorm + 1 : phaseNorm, 0.88);
    const step = Math.floor(easedPhase * WINGBEAT_CYCLE.length) % WINGBEAT_CYCLE.length;
    frameIdx = WINGBEAT_CYCLE[step];
  }

  const sprite = BIRD_FRAMES[frameIdx];
  const rows = sprite.length;
  const cols = sprite[0].length;

  ctx.save();
  ctx.translate(Math.round(bird.x), Math.round(bird.y));
  if (facingRight) ctx.scale(-1, 1);
  ctx.rotate(-climbPitch);
  ctx.globalAlpha = bird.alpha * fade;

  const ox = -(cols * p) * 0.5;
  const oy = -(rows * p) * 0.5;

  for (let r = 0; r < rows; r++) {
    const line = sprite[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (ch === ".") continue;
      if (ch === "X" || ch === "B") ctx.fillStyle = darkColor;
      else if (ch === "L") ctx.fillStyle = lightColor;
      else if (ch === "Y") ctx.fillStyle = beakColor;
      ctx.fillRect(
        Math.round(ox + c * p),
        Math.round(oy + r * p),
        Math.ceil(p),
        Math.ceil(p)
      );
    }
  }

  ctx.restore();
}

function drawBoatDevSailboat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  scale: number,
  hullColor: string,
  bandTop: string,
  bandMid: string,
  bandBase: string,
  time: number,
  alpha: number,
  minPixel = 3
) {
  if (alpha <= 0.02) return;
  const p = Math.max(minPixel, Math.round(3.5 * scale));
  const px = Math.round(x / p) * p;
  const py = Math.round(y / p) * p;

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;

  ctx.fillStyle = hullColor;
  ctx.fillRect(-p * 5, -p * 2, p * 9, p);
  ctx.fillRect(-p * 4, -p, p * 7, p);

  const mainRows = 6;
  for (let r = 0; r < mainRows; r++) {
    const rowW = Math.max(1, Math.round(((r + 1) / mainRows) * 4));
    ctx.fillStyle = r < 2 ? bandTop : r < 4 ? bandMid : bandBase;
    ctx.fillRect(-p - rowW * p, -p * (3 + mainRows - r), rowW * p, p);
  }

  const jibRows = 4;
  for (let r = 0; r < jibRows; r++) {
    const rowW = r === 0 ? 1 : r < 3 ? 2 : 3;
    ctx.fillStyle = r < 1 ? bandTop : r < 3 ? bandMid : bandBase;
    ctx.fillRect(p * 3 - rowW * p, -p * (3 + jibRows - r), rowW * p, p);
  }

  ctx.globalAlpha = alpha * 0.28;
  for (let r = 0; r < 3; r++) {
    const sway = Math.round(Math.sin(time * 2.0 + r * 1.3 + x * 0.04)) * p;
    ctx.fillStyle = r === 0 ? hullColor : bandMid;
    ctx.fillRect(-p * (4 - r) + sway, p * (r + 1), p * (7 - r * 2), p);
  }

  ctx.restore();
}

export function NatureScene() {
  const glContainerRef = useRef<HTMLDivElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const { atmosphere, setScrollProximity } = useNatureTheme();
  const atmosphereRef = useRef<SkyAtmosphere>(atmosphere);
  const setScrollProximityRef = useRef(setScrollProximity);

  useEffect(() => {
    atmosphereRef.current = atmosphere;
  }, [atmosphere]);

  useEffect(() => {
    setScrollProximityRef.current = setScrollProximity;
  }, [setScrollProximity]);

  useEffect(() => {
    const glContainer = glContainerRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!glContainer || !overlayCanvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    const initDpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(initDpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    glContainer.appendChild(renderer.domElement);

    const drawSize = new THREE.Vector2();
    renderer.getDrawingBufferSize(drawSize);

    const initAtmo = atmosphereRef.current;
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: drawSize.clone() },
      uDpr: { value: initDpr },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uSkyTop: {
        value: new THREE.Color(initAtmo.skyTop.r, initAtmo.skyTop.g, initAtmo.skyTop.b),
      },
      uSkyMid: {
        value: new THREE.Color(initAtmo.skyMid.r, initAtmo.skyMid.g, initAtmo.skyMid.b),
      },
      uSkyHorizon: {
        value: new THREE.Color(initAtmo.skyHorizon.r, initAtmo.skyHorizon.g, initAtmo.skyHorizon.b),
      },
      uSunColor: {
        value: new THREE.Color(initAtmo.sunColor.r, initAtmo.sunColor.g, initAtmo.sunColor.b),
      },
      uMoonColor: {
        value: new THREE.Color(initAtmo.moonColor.r, initAtmo.moonColor.g, initAtmo.moonColor.b),
      },
      uSunGlow: {
        value: new THREE.Color(initAtmo.sunGlow.r, initAtmo.sunGlow.g, initAtmo.sunGlow.b),
      },
      uSunPos: { value: new THREE.Vector2(initAtmo.sunX, initAtmo.sunY) },
      uMoonPos: { value: new THREE.Vector2(initAtmo.moonX, initAtmo.moonY) },
      uSunAlpha: { value: initAtmo.sunAlpha },
      uMoonAlpha: { value: initAtmo.moonAlpha },
      uCloudColor: {
        value: new THREE.Color(initAtmo.cloudColor.r, initAtmo.cloudColor.g, initAtmo.cloudColor.b),
      },
      uCloudAlpha: { value: initAtmo.cloudAlpha },
      uSeaDeep: {
        value: new THREE.Color(initAtmo.seaDeep.r, initAtmo.seaDeep.g, initAtmo.seaDeep.b),
      },
      uSeaShallow: {
        value: new THREE.Color(initAtmo.seaShallow.r, initAtmo.seaShallow.g, initAtmo.seaShallow.b),
      },
      uSilhouette: {
        value: new THREE.Color(initAtmo.silhouette.r, initAtmo.silhouette.g, initAtmo.silhouette.b),
      },
      uGrassColor: {
        value: new THREE.Color(initAtmo.grassColor.r, initAtmo.grassColor.g, initAtmo.grassColor.b),
      },
    };

    const quadMat = new THREE.ShaderMaterial({
      vertexShader: skyVertexShader,
      fragmentShader: skyFragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const quadGeom = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(quadGeom, quadMat));

    const ctx = overlayCanvas.getContext("2d");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = initDpr;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio, 2);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height);
      renderer.getDrawingBufferSize(uniforms.uResolution.value);
      uniforms.uDpr.value = dpr;

      if (overlayCanvas) {
        overlayCanvas.width = Math.floor(width * dpr);
        overlayCanvas.height = Math.floor(height * dpr);
        overlayCanvas.style.width = `${width}px`;
        overlayCanvas.style.height = `${height}px`;
      }
    }
    resize();

    const birdCount = width < 640 ? 3 : 5;
    const baseScale = width < 640 ? 0.65 : 0.85;
    const birds: BirdAgent[] = Array.from({ length: birdCount }, (_, i) => {
      const goRight = i % 2 === 0;
      return {
        x: Math.random() * width,
        y: height * (0.20 + (i / birdCount) * 0.36),
        vx: (goRight ? 1 : -1) * (38 + Math.random() * 22),
        vy: (Math.random() - 0.5) * 9,
        scale: baseScale + (i % 3) * 0.14,
        flapPhase: Math.random() * Math.PI * 2,
        glideTimer: 1.8 + Math.random() * 3.2,
        gliding: i % 2 === 0,
        alpha: 0.72 + (i % 3) * 0.1,
      };
    });

    const boats: BoatAgent[] = [
      { xRatio: 0.51, depth: 0.06, speed: 0.0010, scale: 0.34, dir: -1, silhouette: true },
      { xRatio: 0.38, depth: 0.17, speed: 0.0019, scale: 0.58, dir: 1 },
      { xRatio: 0.59, depth: 0.38, speed: 0.0025, scale: 0.86, dir: -1 },
      { xRatio: 0.48, depth: 0.59, speed: 0.0031, scale: 1.12, dir: 1 },
    ];

    let scrollTarget = 0;
    let scrollCurrent = 0;
    let mouseX = -999;
    let mouseY = -999;
    let mouseActiveTarget = 0;
    let obstacles: ObstacleBox[] = [];
    let lastObstacleScan = 0;

    function scanObstacles() {
      const els = document.querySelectorAll("[data-wildlife-obstacle]");
      const boxes: ObstacleBox[] = [];
      els.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.bottom > -40 &&
          rect.top < height + 40
        ) {
          boxes.push({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }
      });
      obstacles = boxes;
    }

    function updateScroll() {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    }

    function handlePointerMove(e: PointerEvent) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      mouseActiveTarget = 1;
      uniforms.uMouse.value.set(e.clientX / width, 1 - e.clientY / height);
    }

    function handlePointerLeave() {
      mouseX = -999;
      mouseY = -999;
      mouseActiveTarget = 0;
    }

    updateScroll();
    scanObstacles();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    const clock = new THREE.Clock();
    const tmpColor = new THREE.Color();
    let simTime = 0;
    let rafId = 0;

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const motionScale = prefersReducedMotion ? 0.18 : 1.0;
      simTime += dt * motionScale;

      updateScroll();
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * 7.5);
      setScrollProximityRef.current(scrollCurrent);

      if (performance.now() - lastObstacleScan > 110) {
        scanObstacles();
        lastObstacleScan = performance.now();
      }

      renderer.getDrawingBufferSize(uniforms.uResolution.value);

      const atmo = atmosphereRef.current;
      const cLerp = Math.min(1, dt * 8.0);

      uniforms.uTime.value = simTime;
      uniforms.uScroll.value = scrollCurrent;
      uniforms.uMouseActive.value = THREE.MathUtils.lerp(
        uniforms.uMouseActive.value,
        mouseActiveTarget,
        Math.min(1, dt * 5)
      );

      uniforms.uSkyTop.value.lerp(
        tmpColor.setRGB(atmo.skyTop.r, atmo.skyTop.g, atmo.skyTop.b),
        cLerp
      );
      uniforms.uSkyMid.value.lerp(
        tmpColor.setRGB(atmo.skyMid.r, atmo.skyMid.g, atmo.skyMid.b),
        cLerp
      );
      uniforms.uSkyHorizon.value.lerp(
        tmpColor.setRGB(atmo.skyHorizon.r, atmo.skyHorizon.g, atmo.skyHorizon.b),
        cLerp
      );
      uniforms.uSunColor.value.lerp(
        tmpColor.setRGB(atmo.sunColor.r, atmo.sunColor.g, atmo.sunColor.b),
        cLerp
      );
      uniforms.uMoonColor.value.lerp(
        tmpColor.setRGB(atmo.moonColor.r, atmo.moonColor.g, atmo.moonColor.b),
        cLerp
      );
      uniforms.uSunGlow.value.lerp(
        tmpColor.setRGB(atmo.sunGlow.r, atmo.sunGlow.g, atmo.sunGlow.b),
        cLerp
      );
      uniforms.uSunPos.value.set(atmo.sunX, atmo.sunY);
      uniforms.uMoonPos.value.set(atmo.moonX, atmo.moonY);
      uniforms.uSunAlpha.value = atmo.sunAlpha;
      uniforms.uMoonAlpha.value = atmo.moonAlpha;
      uniforms.uCloudColor.value.lerp(
        tmpColor.setRGB(atmo.cloudColor.r, atmo.cloudColor.g, atmo.cloudColor.b),
        cLerp
      );
      uniforms.uCloudAlpha.value = THREE.MathUtils.lerp(
        uniforms.uCloudAlpha.value,
        atmo.cloudAlpha,
        cLerp
      );
      uniforms.uSeaDeep.value.lerp(
        tmpColor.setRGB(atmo.seaDeep.r, atmo.seaDeep.g, atmo.seaDeep.b),
        cLerp
      );
      uniforms.uSeaShallow.value.lerp(
        tmpColor.setRGB(atmo.seaShallow.r, atmo.seaShallow.g, atmo.seaShallow.b),
        cLerp
      );
      uniforms.uSilhouette.value.lerp(
        tmpColor.setRGB(atmo.silhouette.r, atmo.silhouette.g, atmo.silhouette.b),
        cLerp
      );
      uniforms.uGrassColor.value.lerp(
        tmpColor.setRGB(atmo.grassColor.r, atmo.grassColor.g, atmo.grassColor.b),
        cLerp
      );

      renderer.render(scene, camera);

      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, width, height);

      const footerReveal = THREE.MathUtils.smoothstep(scrollCurrent, 0.87, 0.985);
      const footerOpacity = THREE.MathUtils.smoothstep(scrollCurrent, 0.86, 0.93);
      const horizonNormY = THREE.MathUtils.lerp(-0.34, 0.37, footerReveal);
      const horizonScreenY = (1 - horizonNormY) * height;

      const rgb = (c: { r: number; g: number; b: number }) =>
        `rgb(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(
          c.b * 255
        )})`;
      const mix = (
        a: { r: number; g: number; b: number },
        b: { r: number; g: number; b: number },
        t: number
      ) => ({
        r: a.r + (b.r - a.r) * t,
        g: a.g + (b.g - a.g) * t,
        b: a.b + (b.b - a.b) * t,
      });

      const birdDark = atmo.isDayTextDark
        ? rgb(mix(atmo.silhouette, { r: 0.08, g: 0.12, b: 0.2 }, 0.6))
        : rgb(mix(atmo.silhouette, { r: 0.72, g: 0.82, b: 0.98 }, 0.35));
      const birdLight = rgb(mix(atmo.skyHorizon, atmo.sunColor, 0.45));
      const birdBeak = rgb(mix(atmo.sunGlow, { r: 0.95, g: 0.72, b: 0.3 }, 0.6));

      // ── Crisp Pixel-Art Birds ───────────────────────────────────────
      const skyCeilingBottom = Math.min(height * 0.84, horizonScreenY - 30);
      for (const b of birds) {
        b.glideTimer -= dt * motionScale;
        if (b.glideTimer <= 0) {
          b.gliding = !b.gliding;
          b.glideTimer = b.gliding
            ? 2.0 + Math.random() * 3.0
            : 1.4 + Math.random() * 2.0;
        }
        b.flapPhase += dt * motionScale * (b.gliding ? 0.25 : 2.35);

        const steer = steerAvoidObstacles(
          b.x,
          b.y,
          b.vx,
          b.vy,
          obstacles,
          width < 640 ? 22 : 34
        );

        let curAx = 0;
        let curAy = 0;
        if (mouseX > 0) {
          const cdx = b.x - mouseX;
          const cdy = b.y - mouseY;
          const cdist = Math.hypot(cdx, cdy);
          if (cdist < 120 && cdist > 1) {
            curAx = (cdx / cdist) * 140;
            curAy = (cdy / cdist) * 140;
          }
        }

        let boundAy = 0;
        if (b.y < 98) boundAy += 135;
        if (b.y > skyCeilingBottom) boundAy -= 115;

        b.vx += (steer.ax + curAx) * dt * motionScale;
        b.vy += (steer.ay + curAy + boundAy) * dt * motionScale;

        const speed = Math.hypot(b.vx, b.vy) || 1;
        const targetSpeed = width < 640 ? 38 : 50;
        b.vx = (b.vx / speed) * THREE.MathUtils.lerp(speed, targetSpeed, dt * 2.5);
        b.vy = (b.vy / speed) * THREE.MathUtils.lerp(speed, targetSpeed, dt * 2.5);
        b.vy *= 1 - Math.min(0.4, dt * 0.7);

        b.x += b.vx * dt * motionScale;
        b.y = Math.max(82, b.y + b.vy * dt * motionScale);

        if (b.x < -50) b.x = width + 45;
        if (b.x > width + 50) b.x = -45;

        const horizonFade = THREE.MathUtils.clamp(
          (horizonScreenY - b.y) / 60,
          0,
          1
        );
        drawPixelBird(ctx, b, birdDark, birdLight, birdBeak, horizonFade);
      }

      // ── Boat.dev Sailboats ──────────────────────────────────────────
      if (footerOpacity > 0.05) {
        const darkShadow = rgb(
          mix(atmo.silhouette, { r: 0.04, g: 0.05, b: 0.10 }, 0.65)
        );
        const bandTop = rgb(mix(atmo.sunColor, { r: 1, g: 1, b: 1 }, 0.25));
        const bandMid = rgb(mix(atmo.sunColor, atmo.seaShallow, 0.42));
        const bandBase = rgb(mix(atmo.seaShallow, atmo.silhouette, 0.32));

        const distantSilCol = rgb(
          mix(atmo.silhouette, atmo.seaShallow, 0.36)
        );

        const waterHeight = Math.max(28, height - horizonScreenY);
        for (const boat of boats) {
          boat.xRatio += boat.dir * boat.speed * dt * motionScale;
          if (boat.xRatio < 0.33) {
            boat.xRatio = 0.33;
            boat.dir = 1;
          } else if (boat.xRatio > 0.67) {
            boat.xRatio = 0.67;
            boat.dir = -1;
          }

          const bx = boat.xRatio * width;
          const by =
            horizonScreenY +
            waterHeight * boat.depth +
            Math.sin(simTime * 1.4 + bx * 0.02) * (boat.silhouette ? 0.6 : 1.5);

          if (boat.silhouette) {
            drawBoatDevSailboat(
              ctx,
              bx,
              by,
              boat.dir,
              boat.scale * (width < 640 ? 0.8 : 1.0),
              distantSilCol,
              distantSilCol,
              distantSilCol,
              distantSilCol,
              simTime,
              footerOpacity * 0.85,
              1.6
            );
          } else {
            drawBoatDevSailboat(
              ctx,
              bx,
              by,
              boat.dir,
              boat.scale * (width < 640 ? 0.8 : 1.0),
              darkShadow,
              bandTop,
              bandMid,
              bandBase,
              simTime,
              footerOpacity
            );
          }
        }
      }
    }

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      quadGeom.dispose();
      quadMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === glContainer) {
        glContainer.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={glContainerRef}
        className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      />
      <canvas
        ref={overlayCanvasRef}
        className="fixed inset-0 z-[5] pointer-events-none select-none"
        aria-hidden="true"
      />
    </>
  );
}
