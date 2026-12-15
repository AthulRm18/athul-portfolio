"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getFrameRect } from "@/components/layout/frameMetrics";
import { useNatureTheme } from "./NatureThemeContext";
import type { SkyAtmosphere } from "./skyAtmosphere";
import { computeFooterMetrics, measureFooterProgress } from "./skyAtmosphere";
import {
  createNoiseGradients,
  MAX_TEXT_BLOCKS,
  NOISE_LATTICE,
  skyFragmentShader,
  skyVertexShader,
} from "./natureShaders";

interface BoatAgent {
  xRatio: number;
  depth: number;
  speed: number;
  scale: number;
  dir: 1 | -1;
  silhouette?: boolean;
}

interface DolphinAgent {
  originXRatio: number;
  arcSpanRatio: number;
  depth: number;
  dir: 1 | -1;
  state: "waiting" | "jumping";
  timer: number;
  duration: number;
  peakHeight: number;
  exitSplashed: boolean;
  entrySplashed: boolean;
  isTransient?: boolean;
}

interface SplashDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  surfaceY: number;
  p: number;
  life: number;
  maxLife: number;
}

interface WaterRipple {
  x: number;
  surfaceY: number;
  p: number;
  life: number;
  maxLife: number;
}

interface DolphinPalette {
  outline: string;
  highlight: string;
  mid: string;
  dark: string;
  belly: string;
  eye: string;
}

interface FireflyAgent {
  xRatio: number;
  yOffsetFrac: number;
  driftPhase: number;
  pulsePhase: number;
  pulseSpeed: number;
  side: "left" | "right";
}

interface ShootingStar {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  duration: number;
  cooldown: number;
}

// Pure orthogonal 22x14 pixel-art dolphin poses (facing right) — never rotated via float matrices
// so every sprite texel stays razor-sharp, using selective 1px shading instead of heavy black outlines:
// H = sunlit dorsal highlight, M = cerulean back, D = deeper flank/fin blue, W = pale silver belly,
// K = selective 1px underside outline, E = small dark eye
const DOLPHIN_FRAMES: readonly (readonly string[])[] = [
  // 0: Breaching Ascent (smoothly angled up-right out of the water)
  [
    "..............HHH.....",
    ".............HHMMH....",
    "......HH....HMMEMMMH..",
    "......KMH..HMMMWWMMMM.",
    "......KMMMHMMMMWWKKKK.",
    ".....KMMMMMMMWWWK.....",
    "....KMMMMMMWWWKMK.....",
    "...KMMMMMWWWK.KK......",
    "..KMMMMMWWK...........",
    ".KDDMMWWK.............",
    ".KDDMMK...............",
    "KMDKDK................",
    "KK..KK................",
    "......................",
  ],
  // 1: Iconic Arched Crest (graceful leap arch above waves)
  [
    "......................",
    ".......HHH............",
    ".......KMMH...........",
    "......KKMMMK..HHHH....",
    ".....KMMMHHHMMMMMMH...",
    "....KMMMMMMMMEMMMMH...",
    "...KMMMMMWWWMMMWWMMMM.",
    "..KMMMWWWKKKKMMWKKKK..",
    "..KMMWK.....KMMK......",
    ".KDDMK.......KK.......",
    ".KDDMK................",
    "KMDKDK................",
    "KK..KK................",
    "......................",
  ],
  // 2: Dive Entry (smoothly curved headfirst entry back into water, zero neck gap)
  [
    "KK..KK................",
    "KDMKDK................",
    ".KDDMK..HHH...........",
    "..KMMMK.KMMH..........",
    "...KMMHHHMMMH.........",
    "....KMMMMMMMMH........",
    ".....KMWWMMMMMH.......",
    "......KMWWWMMMMH......",
    ".......KMMWWMMMEMH....",
    "........KMWWWMMMMMH...",
    ".........KDMKWWMMMMK..",
    "..........KKKWMMMMK...",
    ".............KKMMK....",
    "...............KK.....",
  ],
];

function drawPixelDolphin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  surfaceY: number,
  dir: 1 | -1,
  frameIdx: 0 | 1 | 2,
  p: number,
  palette: DolphinPalette,
  alpha: number,
  scratchCanvas: HTMLCanvasElement
) {
  if (alpha <= 0.02) return;
  const sprite = DOLPHIN_FRAMES[frameIdx];
  const rows = sprite.length;
  const cols = sprite[0].length;
  const sctx = scratchCanvas.getContext("2d");
  if (!sctx) return;

  if (scratchCanvas.width < cols) scratchCanvas.width = cols;
  if (scratchCanvas.height < rows) scratchCanvas.height = rows;
  sctx.clearRect(0, 0, cols, rows);

  const colorMap: Record<string, string> = {
    K: palette.outline,
    H: palette.highlight,
    M: palette.mid,
    D: palette.dark,
    W: palette.belly,
    E: palette.eye,
  };

  for (let r = 0; r < rows; r++) {
    const row = sprite[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === ".") continue;
      sctx.fillStyle = colorMap[ch] ?? palette.outline;
      sctx.fillRect(c, r, 1, 1);
    }
  }

  const dw = cols * p;
  const dh = rows * p;

  ctx.save();
  // Clip cleanly at this dolphin's depth waterline so entry & exit submerge smoothly
  ctx.beginPath();
  ctx.rect(0, 0, ctx.canvas.width, Math.round(surfaceY + 1));
  ctx.clip();

  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(dir, 1);
  ctx.drawImage(
    scratchCanvas,
    0,
    0,
    cols,
    rows,
    Math.round(-dw * 0.5),
    Math.round(-dh * 0.5),
    dw,
    dh
  );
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

/** Size of one dithered art cell in CSS pixels. */
const ART_CELL_PX = 4;

function rgbCss(c: { r: number; g: number; b: number }): string {
  return `rgb(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)})`;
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

    const skyScene = new THREE.Scene();
    const lakeScene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      precision: "highp",
      powerPreference: "high-performance",
    });
    const initDpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    Object.assign(renderer.domElement.style, {
      position: "absolute",
      left: "0",
      bottom: "0",
      imageRendering: "pixelated",
      opacity: "0",
      transition: "opacity 400ms ease-out",
    });
    glContainer.appendChild(renderer.domElement);

    const initAtmo = atmosphereRef.current;
    const noiseGradTexture = new THREE.DataTexture(
      createNoiseGradients(),
      NOISE_LATTICE,
      NOISE_LATTICE,
      THREE.RGFormat,
      THREE.FloatType
    );
    noiseGradTexture.needsUpdate = true;

    const uniforms = {
      uNoiseGrad: { value: noiseGradTexture },
      uTime: { value: 0 },
      uFooterProgress: { value: 0 },
      uHorizonY: { value: -0.34 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uLightText: { value: !initAtmo.isDayTextDark },
      uTextBlocks: {
        value: Array.from({ length: MAX_TEXT_BLOCKS }, () => new THREE.Vector4(0, 0, 0, 0)),
      },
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
      uToneText: {
        value: new THREE.Color(initAtmo.tones.text.r, initAtmo.tones.text.g, initAtmo.tones.text.b),
      },
      uToneMiddle: {
        value: new THREE.Color(initAtmo.tones.middle.r, initAtmo.tones.middle.g, initAtmo.tones.middle.b),
      },
      uToneOuter: {
        value: new THREE.Color(initAtmo.tones.outer.r, initAtmo.tones.outer.g, initAtmo.tones.outer.b),
      },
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

    const quadGeom = new THREE.PlaneGeometry(2, 2);
    const createSkyMaterial = (defines: Record<string, string>) =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertexShader,
        fragmentShader: skyFragmentShader,
        uniforms,
        defines,
        depthWrite: false,
        depthTest: false,
      });
    const skyMat = createSkyMaterial({});
    const lakeMat = createSkyMaterial({ LAKE: "" });
    skyScene.add(new THREE.Mesh(quadGeom, skyMat));
    lakeScene.add(new THREE.Mesh(quadGeom, lakeMat));

    const ctx = overlayCanvas.getContext("2d");
    const dolphinScratchCanvas = document.createElement("canvas");
    dolphinScratchCanvas.width = 24;
    dolphinScratchCanvas.height = 16;
    let { left: frameLeft, width } = getFrameRect();
    let height = window.innerHeight;
    let dpr = initDpr;
    let middleWhiteLocked = false;

    // Tell the sky where the text is, so the clouds can part around it. Every block keeps
    // the width of its longest line; the range measures the words, not the full-width box.
    const textRange = document.createRange();
    function updateTextBlocks(showLake: boolean) {
      const el = document.querySelector(showLake ? "[data-sky-text=footer]" : "[data-sky-text=hero]");
      if (!el) return;
      const found = el.querySelectorAll("[data-sky-block]");
      uniforms.uTextBlocks.value.forEach((block, i) => {
        if (i >= found.length) {
          block.set(0, 0, 0, 0);
          return;
        }
        textRange.selectNodeContents(found[i]);
        const words = textRange.getBoundingClientRect();
        const box = found[i].getBoundingClientRect();
        block
          .set(
            (words.left + words.right) / 2 - frameLeft,
            height - (box.top + box.bottom) / 2,
            words.width / 2,
            box.height / 2
          )
          .divideScalar(ART_CELL_PX);
      });
    }

    function resize() {
      ({ left: frameLeft, width } = getFrameRect());
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio, 2);

      // One fragment per 4px art cell; CSS scales it back up with hard pixel edges
      const cols = Math.ceil(width / ART_CELL_PX);
      const rows = Math.ceil(height / ART_CELL_PX);
      renderer.setSize(cols, rows, false);
      renderer.domElement.style.width = `${cols * ART_CELL_PX}px`;
      renderer.domElement.style.height = `${rows * ART_CELL_PX}px`;
      uniforms.uResolution.value.set(width / ART_CELL_PX, height / ART_CELL_PX);

      if (overlayCanvas) {
        overlayCanvas.width = Math.floor(width * dpr);
        overlayCanvas.height = Math.floor(height * dpr);
        overlayCanvas.style.width = `${width}px`;
        overlayCanvas.style.height = `${height}px`;
      }
      middleWhiteLocked = false;
    }
    resize();

    const boats: BoatAgent[] = [
      { xRatio: 0.51, depth: 0.06, speed: 0.0010, scale: 0.34, dir: -1, silhouette: true },
      { xRatio: 0.38, depth: 0.17, speed: 0.0019, scale: 0.58, dir: 1 },
      { xRatio: 0.59, depth: 0.38, speed: 0.0025, scale: 0.86, dir: -1 },
      { xRatio: 0.48, depth: 0.59, speed: 0.0031, scale: 1.12, dir: 1 },
    ];

    const dolphinDepths = [0.15, 0.27, 0.44, 0.62];
    const dolphins: DolphinAgent[] = dolphinDepths.map((depth, i) => ({
      originXRatio: 0.22 + ((i * 0.19) % 0.56),
      arcSpanRatio: 0.055 + depth * 0.05,
      depth,
      dir: i % 2 === 0 ? 1 : -1,
      state: "waiting",
      timer: 1.2 + i * 3.1 + Math.random() * 1.4,
      duration: 2.35 + depth * 0.55,
      peakHeight: 16 + depth * 36,
      exitSplashed: false,
      entrySplashed: false,
    }));
    const splashes: SplashDroplet[] = [];
    const ripples: WaterRipple[] = [];
    const clickedDolphins: DolphinAgent[] = [];

    const fireflies: FireflyAgent[] = Array.from({ length: 10 }, (_, i) => {
      const side = i < 5 ? "left" : "right";
      return {
        xRatio:
          side === "left"
            ? 0.03 + Math.random() * 0.24
            : 0.73 + Math.random() * 0.24,
        yOffsetFrac: 0.015 + Math.random() * 0.145,
        driftPhase: Math.random() * Math.PI * 2,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 1.1 + Math.random() * 1.1,
        side,
      };
    });

    const shootingStar: ShootingStar = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      duration: 0.65,
      cooldown: 4.5 + Math.random() * 5.0,
    };

    let scrollTarget = 0;
    let scrollCurrent = 0;
    let footerProgressCurrent = 0;
    let mouseActiveTarget = 0;

    // Reading positions makes the browser lay out the page, so it only happens after a
    // scroll, a resize or a change of page height, never on every frame
    let moved = true;
    let heroGone = false;
    const footerEl = document.querySelector<HTMLElement>("[data-footer-sky]");
    const heroEl = document.querySelector("[data-hero-sky]");
    const markMoved = () => {
      moved = true;
    };

    function updateScroll() {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      footerProgressCurrent = measureFooterProgress();
      heroGone = !heroEl || heroEl.getBoundingClientRect().bottom <= 0;
      const { contactReveal } = computeFooterMetrics(footerProgressCurrent);
      footerEl?.style.setProperty("--footer-contact-reveal", contactReveal.toFixed(3));
    }

    function handlePointerMove(e: PointerEvent) {
      mouseActiveTarget = 1;
      uniforms.uMouse.value.set((e.clientX - frameLeft) / width, 1 - e.clientY / height);
    }

    function handlePointerLeave() {
      mouseActiveTarget = 0;
    }

    function handlePointerDown(e: PointerEvent) {
      if (prefersReducedMotion) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, [role='button']")) {
        return;
      }

      const { footerOpacity, horizonNormY } = computeFooterMetrics(footerProgressCurrent);
      if (footerOpacity < 0.25) return;

      const horizonScreenY = (1 - horizonNormY) * height;
      const waterHeight = Math.max(28, height - horizonScreenY);

      const frameX = e.clientX - frameLeft;
      if (frameX < 0 || frameX > width) return;
      if (e.clientY < horizonScreenY + 4 || e.clientY > height - 6) return;

      const clickDepth = THREE.MathUtils.clamp(
        (e.clientY - horizonScreenY) / waterHeight,
        0.05,
        0.90
      );
      const clickP =
        width < 640
          ? clickDepth < 0.34
            ? 1
            : 2
          : clickDepth < 0.32
            ? 1
            : clickDepth < 0.65
              ? 2
              : 3;

      const clickXRatio = THREE.MathUtils.clamp(frameX / Math.max(1, width), 0.08, 0.92);
      const dir: 1 | -1 =
        clickXRatio > 0.62 ? -1 : clickXRatio < 0.38 ? 1 : Math.random() < 0.5 ? 1 : -1;
      const arcSpanRatio = 0.055 + clickDepth * 0.052;
      const originXRatio = THREE.MathUtils.clamp(
        clickXRatio + dir * arcSpanRatio * 0.36,
        0.08,
        0.92
      );

      if (clickedDolphins.length >= 4) {
        clickedDolphins.shift();
      }
      clickedDolphins.push({
        originXRatio,
        arcSpanRatio,
        depth: clickDepth,
        dir,
        state: "jumping",
        timer: 0,
        duration: 2.05 + clickDepth * 0.62,
        peakHeight: (13 + clickDepth * 44) * (width < 640 ? 0.78 : 1),
        exitSplashed: false,
        entrySplashed: false,
        isTransient: true,
      });

      ripples.push({
        x: frameX,
        surfaceY: horizonScreenY + waterHeight * clickDepth,
        p: clickP,
        life: 0,
        maxLife: 0.9,
      });
    }

    updateScroll();
    window.addEventListener("resize", resize);
    window.addEventListener("resize", markMoved);
    window.addEventListener("scroll", markMoved, { passive: true });
    const pageHeight = new ResizeObserver(markMoved);
    pageHeight.observe(document.body);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("mouseleave", handlePointerLeave);

    const clock = new THREE.Clock();
    const tmpColor = new THREE.Color();
    let simTime = 0;
    let rafId = 0;

    // Compile off the main thread so the page stays responsive: first the light hero sky,
    // then the lake while the visitor is still reading. The CSS sky shows until then, and
    // boats and birds stay hidden until there is a lake for them (see globals.css).
    let skyReady = false;
    let lakeReady = false;
    // The art moves slowly, so it is redrawn at these intervals (ms) instead of every frame
    const SKY_INTERVAL = 40;
    const LAKE_INTERVAL = 30;
    let lastDrawAt = 0;
    let lastDrawKey = "";
    let lastTextAt = 0;
    let disposed = false;
    const surfaceEl = glContainer.closest(".sky-surface");
    (async () => {
      await renderer.compileAsync(skyScene, camera);
      if (disposed) return;
      skyReady = true;
      middleWhiteLocked = false;
      renderer.render(skyScene, camera);
      renderer.domElement.style.opacity = "1";
      await renderer.compileAsync(lakeScene, camera);
      if (disposed) return;
      lakeReady = true;
      surfaceEl?.setAttribute("data-lake-ready", "");
    })();

    function animate() {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const motionScale = prefersReducedMotion ? 0.18 : 1.0;
      simTime += dt * motionScale;

      if (moved) {
        moved = false;
        updateScroll();
      }
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * 7.5);
      setScrollProximityRef.current(scrollCurrent);

      const { footerOpacity, horizonNormY } =
        computeFooterMetrics(footerProgressCurrent);

      // While neither framed window is on screen, skip redundant 60fps shader renders
      const inPureMiddleWhite = heroGone && footerProgressCurrent <= 0.002;
      if (inPureMiddleWhite && middleWhiteLocked) {
        return;
      }

      const atmo = atmosphereRef.current;
      const cLerp = Math.min(1, dt * 8.0);

      uniforms.uTime.value = simTime;
      uniforms.uFooterProgress.value = footerProgressCurrent;
      uniforms.uHorizonY.value = horizonNormY;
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
      uniforms.uLightText.value = !atmo.isDayTextDark;
      uniforms.uToneText.value.lerp(
        tmpColor.setRGB(atmo.tones.text.r, atmo.tones.text.g, atmo.tones.text.b),
        cLerp
      );
      uniforms.uToneMiddle.value.lerp(
        tmpColor.setRGB(atmo.tones.middle.r, atmo.tones.middle.g, atmo.tones.middle.b),
        cLerp
      );
      uniforms.uToneOuter.value.lerp(
        tmpColor.setRGB(atmo.tones.outer.r, atmo.tones.outer.g, atmo.tones.outer.b),
        cLerp
      );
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

      if (skyReady) {
        const showLake = lakeReady && footerProgressCurrent > 0.002;
        const now = performance.now();
        // Redraw at once when scrolling moves the horizon or a resize clears the canvas
        const drawKey = `${showLake}:${Math.round(window.scrollY)}:${renderer.domElement.width}x${renderer.domElement.height}`;
        const shifted = drawKey !== lastDrawKey;
        if (shifted || now - lastDrawAt >= (showLake ? LAKE_INTERVAL : SKY_INTERVAL)) {
          lastDrawKey = drawKey;
          lastDrawAt = now;
          // The words only change while the rotating one glides, so a few times a second is enough
          if (shifted || now - lastTextAt > 90) {
            lastTextAt = now;
            updateTextBlocks(showLake);
          }
          renderer.render(showLake ? lakeScene : skyScene, camera);
        }
      }

      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, width, height);
      middleWhiteLocked = inPureMiddleWhite && skyReady;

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

      // ── Boat.dev Sailboats + Jumping Pixel Dolphins (depth-sorted) ──
      if (footerOpacity > 0.05) {
        ctx.imageSmoothingEnabled = false;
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
        const dayLit = THREE.MathUtils.smoothstep(atmo.sunElevation, -0.14, 0.32);
        const goldenLit =
          THREE.MathUtils.smoothstep(atmo.sunElevation, -0.06, 0.10) *
          (1 - THREE.MathUtils.smoothstep(atmo.sunElevation, 0.16, 0.52));

        const makeDolphinPalette = (depth: number): DolphinPalette => {
          const haze = THREE.MathUtils.lerp(0.32, 0.04, THREE.MathUtils.clamp(depth / 0.85, 0, 1));
          const waterFog = mix(atmo.seaShallow, atmo.skyHorizon, 0.25);
          const sunRim = mix({ r: 1, g: 1, b: 1 }, atmo.sunColor, 0.45 * goldenLit);
          const nightTint = mix(atmo.seaDeep, atmo.moonColor, 0.38);

          const tone = (dayRgb: { r: number; g: number; b: number }, nightMix: number) => {
            const sunlit = {
              r: dayRgb.r * sunRim.r,
              g: dayRgb.g * sunRim.g,
              b: dayRgb.b * sunRim.b,
            };
            const dimmed = mix(nightTint, sunlit, 0.36 + 0.64 * dayLit);
            return rgb(mix(dimmed, waterFog, haze * (1 - nightMix * 0.25)));
          };

          return {
            outline: rgb(mix(mix({ r: 0.11, g: 0.27, b: 0.46 }, atmo.silhouette, 0.25), waterFog, haze * 0.85)),
            highlight: tone({ r: 0.52, g: 0.84, b: 1.0 }, 0.18),
            mid: tone({ r: 0.21, g: 0.55, b: 0.87 }, 0.32),
            dark: tone({ r: 0.14, g: 0.39, b: 0.68 }, 0.42),
            belly: tone({ r: 0.90, g: 0.95, b: 0.99 }, 0.15),
            eye: "#102845",
          };
        };

        const drawQueue: { depth: number; draw: () => void }[] = [];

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

          drawQueue.push({
            depth: boat.depth,
            draw: () => {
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
            },
          });
        }

        if (!prefersReducedMotion) {
          const spawnBurst = (sx: number, surfaceY: number, dir: number, p: number) => {
            const count = p > 1 ? 5 : 3;
            for (let s = 0; s < count; s++) {
              splashes.push({
                x: sx + (Math.random() - 0.5) * 6 * p,
                y: surfaceY - p,
                vx: dir * (8 + Math.random() * 14) + (Math.random() - 0.5) * 18,
                vy: -(20 + Math.random() * 24) * (p === 1 ? 0.72 : 1),
                surfaceY,
                p,
                life: 0,
                maxLife: 0.45 + Math.random() * 0.25,
              });
            }
            ripples.push({
              x: sx,
              surfaceY,
              p,
              life: 0,
              maxLife: 0.9,
            });
          };

          const updateAndEnqueueDolphin = (d: DolphinAgent): boolean => {
            const p =
              width < 640
                ? d.depth < 0.34
                  ? 1
                  : 2
                : d.depth < 0.32
                  ? 1
                  : d.depth < 0.65 || !d.isTransient
                    ? 2
                    : 3;
            const surfaceY = horizonScreenY + waterHeight * d.depth;

            if (d.state === "waiting") {
              d.timer -= dt;
              if (d.timer <= 0) {
                d.state = "jumping";
                d.timer = 0;
                d.duration = (2.35 + d.depth * 0.55) * (0.94 + Math.random() * 0.14);
                d.peakHeight = (15 + d.depth * 34) * (width < 640 ? 0.78 : 1) * (0.9 + Math.random() * 0.18);
                d.arcSpanRatio = 0.055 + d.depth * 0.048;
                d.originXRatio = 0.2 + Math.random() * 0.6;
                d.dir = d.originXRatio > 0.58 ? -1 : d.originXRatio < 0.42 ? 1 : Math.random() < 0.5 ? 1 : -1;
                d.exitSplashed = false;
                d.entrySplashed = false;
              }
              return true;
            }

            d.timer += dt;
            const u = d.timer / d.duration;
            if (u >= 1) {
              if (d.isTransient) return false;
              d.state = "waiting";
              d.timer = 5.5 + Math.random() * 4.5;
              return true;
            }

            const arcWidth = d.arcSpanRatio * width;
            const centerX = d.originXRatio * width;
            const dx = centerX + d.dir * (u - 0.5) * arcWidth;
            const submergeDepth = 9 * p;
            const arcAmplitude = d.peakHeight + submergeDepth;
            const dy = surfaceY + submergeDepth - arcAmplitude * 4 * u * (1 - u);

            if (!d.exitSplashed && u >= 0.08) {
              d.exitSplashed = true;
              spawnBurst(dx, surfaceY, -d.dir, p);
            }
            if (!d.entrySplashed && u >= 0.87) {
              d.entrySplashed = true;
              spawnBurst(dx, surfaceY, d.dir, p);
            }

            const frameIdx: 0 | 1 | 2 = u < 0.30 ? 0 : u < 0.70 ? 1 : 2;
            const pal = makeDolphinPalette(d.depth);
            const depthAlpha = d.depth < 0.34 ? 0.86 : 0.96;
            drawQueue.push({
              depth: d.depth,
              draw: () => {
                drawPixelDolphin(
                  ctx,
                  dx,
                  dy,
                  surfaceY,
                  d.dir,
                  frameIdx,
                  p,
                  pal,
                  footerOpacity * depthAlpha,
                  dolphinScratchCanvas
                );
              },
            });
            return true;
          };

          for (const d of dolphins) {
            updateAndEnqueueDolphin(d);
          }
          for (let i = clickedDolphins.length - 1; i >= 0; i--) {
            if (!updateAndEnqueueDolphin(clickedDolphins[i])) {
              clickedDolphins.splice(i, 1);
            }
          }
        }

        drawQueue.sort((a, b) => a.depth - b.depth);
        for (let i = 0; i < drawQueue.length; i++) {
          drawQueue[i].draw();
        }

        // Update & draw pixel splash droplets + expanding water surface ripples
        const foamColor = rgb(
          mix(
            mix({ r: 0.92, g: 0.97, b: 1.0 }, atmo.sunColor, 0.32 * goldenLit),
            mix(atmo.seaShallow, atmo.moonColor, 0.45),
            (1 - dayLit) * 0.45
          )
        );

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.life += dt;
          if (rp.life >= rp.maxLife) {
            ripples.splice(i, 1);
            continue;
          }
          const t = rp.life / rp.maxLife;
          const rw = Math.round((4 + t * 14) * rp.p);
          ctx.save();
          ctx.globalAlpha = footerOpacity * (1 - t) * 0.62;
          ctx.fillStyle = foamColor;
          ctx.fillRect(
            Math.round(rp.x - rw * 0.5),
            Math.round(rp.surfaceY),
            rw,
            rp.p
          );
          ctx.restore();
        }

        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            splashes.splice(i, 1);
            continue;
          }
          sp.vy += 125 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          if (sp.y > sp.surfaceY) continue;

          const t = sp.life / sp.maxLife;
          ctx.save();
          ctx.globalAlpha = footerOpacity * (1 - t) * 0.88;
          ctx.fillStyle = foamColor;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.p, sp.p);
          ctx.restore();
        }

        // ── Nighttime Pixel Fireflies (near pines & shore) + Occasional Shooting Star ──
        if (atmo.phase === "Night") {
          for (const ff of fireflies) {
            const wanderX =
              Math.sin(simTime * 0.45 + ff.driftPhase) * 14 +
              Math.cos(simTime * 0.23 + ff.driftPhase * 1.7) * 8;
            const wanderY =
              Math.cos(simTime * 0.55 + ff.pulsePhase) * 8 +
              Math.sin(simTime * 0.31 + ff.driftPhase) * 5;
            const fx = Math.round(ff.xRatio * width + wanderX);
            const fy = Math.round(
              horizonScreenY - height * ff.yOffsetFrac + wanderY
            );

            const glowWave =
              0.5 + 0.5 * Math.sin(simTime * ff.pulseSpeed + ff.pulsePhase);
            const alpha = glowWave * glowWave * footerOpacity * 0.88;
            if (alpha <= 0.04) continue;

            ctx.save();
            ctx.globalAlpha = alpha * 0.28;
            ctx.fillStyle = "#b8f26b";
            ctx.fillRect(fx - 1, fy - 1, 4, 4);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = "#f2ff9e";
            ctx.fillRect(fx, fy, 2, 2);
            ctx.restore();
          }

          if (!prefersReducedMotion) {
            if (!shootingStar.active) {
              shootingStar.cooldown -= dt;
              if (shootingStar.cooldown <= 0) {
                const goRight = Math.random() < 0.5;
                shootingStar.active = true;
                shootingStar.life = 0;
                shootingStar.duration = 0.55 + Math.random() * 0.22;
                shootingStar.x = width * (goRight ? 0.18 + Math.random() * 0.32 : 0.5 + Math.random() * 0.32);
                shootingStar.y = height * (0.08 + Math.random() * 0.18);
                shootingStar.vx = (goRight ? 1 : -1) * (360 + Math.random() * 140);
                shootingStar.vy = 110 + Math.random() * 70;
              }
            } else {
              shootingStar.life += dt;
              if (shootingStar.life >= shootingStar.duration) {
                shootingStar.active = false;
                shootingStar.cooldown = 9.0 + Math.random() * 8.0;
              } else {
                const u = shootingStar.life / shootingStar.duration;
                const envelope = Math.sin(u * Math.PI);
                const sx = shootingStar.x + shootingStar.vx * shootingStar.life;
                const sy = shootingStar.y + shootingStar.vy * shootingStar.life;
                const len = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
                const ux = shootingStar.vx / len;
                const uy = shootingStar.vy / len;

                ctx.save();
                for (let t = 0; t < 12; t++) {
                  const tx = Math.round(sx - ux * t * 3);
                  const ty = Math.round(sy - uy * t * 3);
                  if (ty >= horizonScreenY - 10) continue;
                  const segAlpha = envelope * footerOpacity * (1 - t / 12) * 0.9;
                  ctx.globalAlpha = segAlpha;
                  ctx.fillStyle = t < 2 ? "#ffffff" : "#9ec8ff";
                  const sz = t < 2 ? 2 : 1;
                  ctx.fillRect(tx, ty, sz, sz);
                }
                ctx.restore();
              }
            }
          }
        }
      }
    }

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("resize", markMoved);
      window.removeEventListener("scroll", markMoved);
      pageHeight.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
      quadGeom.dispose();
      skyMat.dispose();
      lakeMat.dispose();
      noiseGradTexture.dispose();
      surfaceEl?.removeAttribute("data-lake-ready");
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
        className="page-frame fixed inset-y-0 z-0 pointer-events-none select-none overflow-hidden"
        style={{
          background: rgbCss(atmosphere.tones.text),
        }}
        aria-hidden="true"
      />
      <canvas
        ref={overlayCanvasRef}
        className="needs-lake page-frame fixed inset-y-0 z-[5] pointer-events-none select-none"
        aria-hidden="true"
      />
    </>
  );
}
