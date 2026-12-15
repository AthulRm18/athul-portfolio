export const skyVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

/** How many blocks of text (heading, paragraph, row of links) the sky can wrap around. */
export const MAX_TEXT_BLOCKS = 6;

/** Side of the tileable gradient lattice behind noise(). Must be a power of two. */
export const NOISE_LATTICE = 64;

/**
 * Unit gradient vectors (x, y per cell) for the shader's noise(). Precomputing them
 * replaces four hash + sin/cos evaluations per noise call, which made the shader take
 * 10s+ to compile on Windows (ANGLE/D3D11).
 */
export function createNoiseGradients(): Float32Array {
  const fract = (v: number) => v - Math.floor(v);
  const out = new Float32Array(NOISE_LATTICE * NOISE_LATTICE * 2);
  for (let y = 0; y < NOISE_LATTICE; y++) {
    for (let x = 0; x < NOISE_LATTICE; x++) {
      // Same arithmetic as hash2().x in the shader
      let a = fract((x + 0.17) * 0.1031);
      let b = fract((y + 0.17) * 0.1136);
      let c = fract((x + 0.17) * 0.1378);
      const d = a * (b + 0.31) + b * (c + 0.31) + c * (a + 0.31);
      a += d;
      b += d;
      c += d;
      [a, b, c] = [fract(a * b), fract(b * c), fract(c * a)];
      const e = a * (c + 0.23) + b * (a + 0.23) + c * (b + 0.23);
      const angle = fract((a + e) * (c + e)) * 6.2831853;
      const i = (y * NOISE_LATTICE + x) * 2;
      out[i] = Math.cos(angle);
      out[i + 1] = Math.sin(angle);
    }
  }
  return out;
}

/**
 * Compiled twice: without LAKE it is only the sky and clouds (quick to compile, used by
 * the hero); with LAKE defined it adds the whole footer vista.
 *
 * Handcrafted Pixel-Art Alpine Lake Vista:
 * - Craggy Bayer-dithered pixel mountain peaks with alpine snow/rock ridges (subtle natural asymmetry)
 * - Lush organic wind-swaying pine trees with Bayer-dithered foliage & deep green forest backdrop
 * - Clean land-to-water shoreline (no white edge line), no flat gray center bar,
 *   centered Sun/Moon reflection, and smooth horizontal pixel-dither water hover
 */
export const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFooterProgress;
  uniform float uHorizonY;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform bool uLightText; // white text at dusk and night needs dark clouds
  uniform vec4 uTextBlocks[${MAX_TEXT_BLOCKS}]; // each block of text: centre, half size, in art cells
  uniform highp sampler2D uNoiseGrad;

  uniform vec3 uToneText; // the three flat colours of the sky
  uniform vec3 uToneMiddle;
  uniform vec3 uToneOuter;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyMid;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uMoonColor;
  uniform vec3 uSunGlow;
  uniform vec2 uSunPos;
  uniform vec2 uMoonPos;
  uniform float uSunAlpha;
  uniform float uMoonAlpha;
  uniform vec3 uCloudColor;
  uniform float uCloudAlpha;
  uniform vec3 uSeaDeep;
  uniform vec3 uSeaShallow;
  uniform vec3 uSilhouette;
  uniform vec3 uGrassColor;

  varying vec2 vUv;

  vec2 hash2(vec2 p) {
    vec2 m = mod(p, 64.0) + 0.17;
    vec3 p3 = fract(vec3(m.xyx) * vec3(0.1031, 0.1136, 0.1378));
    p3 += dot(p3, p3.yzx + 0.31);
    p3 = fract(vec3(p3.x * p3.y, p3.y * p3.z, p3.z * p3.x));
    p3 += dot(p3, p3.zxy + 0.23);
    return fract(vec2(p3.x * p3.z, p3.y * p3.x + p3.z));
  }

  float hash(vec2 p) {
    return hash2(p).x;
  }

  vec2 gradDir(vec2 cell) {
    return texelFetch(uNoiseGrad, ivec2(cell) & ${NOISE_LATTICE - 1}, 0).xy;
  }

  // Mediump-safe C2 quintic gradient noise normalized to [0, 1] centered at 0.5
  // (avoids 16-bit half-float precision collapse and blocky lattice facets on phones/iGPUs)
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

    float a = dot(gradDir(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
    float b = dot(gradDir(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
    float c = dot(gradDir(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
    float d = dot(gradDir(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));

    return clamp(mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 0.72 + 0.5, 0.0, 1.0);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float bayer4x4(vec2 cell) {
    int x = int(mod(cell.x, 4.0));
    int y = int(mod(cell.y, 4.0));
    int idx = x + y * 4;
    float m = 0.0;
    if (idx == 0) m = 0.0;
    else if (idx == 1) m = 8.0;
    else if (idx == 2) m = 2.0;
    else if (idx == 3) m = 10.0;
    else if (idx == 4) m = 12.0;
    else if (idx == 5) m = 4.0;
    else if (idx == 6) m = 14.0;
    else if (idx == 7) m = 6.0;
    else if (idx == 8) m = 3.0;
    else if (idx == 9) m = 11.0;
    else if (idx == 10) m = 1.0;
    else if (idx == 11) m = 9.0;
    else if (idx == 12) m = 15.0;
    else if (idx == 13) m = 7.0;
    else if (idx == 14) m = 13.0;
    else m = 5.0;
    return m / 16.0;
  }

  // Flat tones, with a Bayer-dithered blend over the last part (band) of each step
  float stepTone(float level, float band, float bayerVal) {
    float tone = floor(level);
    return tone + step(bayerVal + 0.03, (level - tone - 1.0 + band) / band);
  }

  vec3 vivid(vec3 c, float amount) {
    return mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, amount);
  }

  // Three octaves only: bigger, rounder shapes than fbm(), and cheaper
  float puffs(vec2 p) {
    return noise(p) * 0.60 + noise(p * 2.1 + 5.3) * 0.27 + noise(p * 4.3 + 1.7) * 0.13;
  }

  // How far the open space around the text spreads: tighter in the footer, where the text
  // is small and the mountains need their sky
#ifdef LAKE
  const float TEXT_REACH_X = 0.85;
  const float TEXT_FALLOFF = 8.0;
#else
  const float TEXT_REACH_X = 0.55;
  const float TEXT_FALLOFF = 17.0;
#endif

  // Distance in cells to the text, with the blocks melted together so the outline follows
  // the long and short lines without corners
  float textGap(vec2 p) {
    float gap = 400.0;
    for (int i = 0; i < ${MAX_TEXT_BLOCKS}; i++) {
      vec4 b = uTextBlocks[i];
      if (b.z <= 0.0) continue;
      vec2 q = abs(p - b.xy) - b.zw;
      q.x *= q.x > 0.0 ? TEXT_REACH_X : 1.0; // it reaches further sideways than up or down
      float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
      float h = max(28.0 - abs(gap - d), 0.0) / 28.0;
      gap = min(gap, d) - h * h * 7.0;
    }
    return gap;
  }

  // Ridgeline of one craggy peak. p: centre x, height, left width, right width
  float craggyPeakHeight(float x, vec4 p, float seed) {
    float dist = x < p.x ? (p.x - x) / p.z : (x - p.x) / p.w;
    float baseCone = max(0.0, 1.0 - dist);
    float shoulder = sin(x * 26.0 + seed * 4.0) * 0.014
                   + (noise(vec2(x * 28.0 + seed, seed * 2.0)) - 0.5) * 0.042
                   + (noise(vec2(x * 64.0 + seed * 3.0, 1.7)) - 0.5) * 0.018;
    return baseCone <= 0.001 ? 0.0 : max(0.0, p.y * baseCone + shoulder * smoothstep(0.05, 0.35, baseCone));
  }

  // Bayer-dithered tonal facets for the peak that covers this cell (0 deep .. 3 snow)
  float craggyPeakShade(float x, float px, float ph, float h, float seed, float lightDir, float localY, float bayerVal) {
    float down = max(0.0, h - localY);
    float elevFrac = clamp(localY / max(0.001, ph), 0.0, 1.0);

    float spine = px
      + (noise(vec2(localY * 18.0 + seed, seed * 5.0)) - 0.5) * 0.036
      - down * 0.12 * lightDir;

    bool onLitFace = lightDir < 0.0 ? (x <= spine) : (x >= spine);
    float distFromSpine = abs(x - spine);

    float gully = fbm(vec2((x - spine) * 32.0 + localY * 14.0 * lightDir, localY * 36.0 + seed * 3.0));
    float subRib = noise(vec2(x * 46.0 - localY * 24.0 * lightDir, localY * 22.0 + seed));

    float lum = onLitFace ? 0.54 : 0.18;
    lum += (gully - 0.5) * 0.34;
    lum += (subRib - 0.5) * 0.18;
    lum += elevFrac * (onLitFace ? 0.24 : 0.08);
    if (!onLitFace && distFromSpine < 0.016 && elevFrac > 0.45) {
      lum += 0.26 * (1.0 - distFromSpine / 0.016);
    }

    float dithered = lum + (bayerVal - 0.5) * 0.22;
    if (dithered > 0.78 && elevFrac > 0.36) return 3.0;
    if (dithered > 0.54) return 2.0;
    return dithered > 0.31 ? 1.0 : 0.0;
  }

  // Deep conifer grove silhouette tucked strictly behind left & right tree clusters
  float forestBackdropHeight(float x, float hScale) {
    float flankL = smoothstep(0.32, 0.0, x) * 0.092;
    float flankR = smoothstep(0.68, 1.0, x) * 0.088;
    float base = (flankL + flankR) * hScale;
    if (base <= 0.002) return 0.0;

    float cell = floor(x * 76.0);
    float lx = fract(x * 76.0);
    float rnd = hash(vec2(cell, 4.7));
    float spire = rnd > 0.36
      ? max(0.0, 1.0 - abs(lx - 0.5) * 2.15) * (0.015 + rnd * 0.028) * hScale
      : 0.0;
    return base + spire;
  }

  // Triangle wave: 0 in the valleys, 1 on the crests
  float tri(float x) {
    return abs(fract(x) * 2.0 - 1.0);
  }

  // Two distant ranges closing the gap between the mountain groups (plane 0: farthest).
  // Plain triangle waves on purpose: noise() here is inlined many times over and makes
  // the shader take minutes to compile on Windows (ANGLE/D3D11).
  float distRange(float x, float hScale, float plane) {
    float gap = smoothstep(0.12, 0.34, x) * smoothstep(0.92, 0.68, x);
    float wx = x + sin(x * 19.0 + plane * 2.0) * 0.012;
    float ridge = tri(wx * mix(4.3, 3.1, plane) + mix(0.18, 0.62, plane)) * 0.56
                + tri(wx * mix(10.7, 8.3, plane) + 0.31) * 0.28
                + tri(wx * 27.0 + plane * 0.4) * 0.11
                + tri(wx * 61.0) * 0.05;
    return mix(0.040 + 0.066 * ridge, 0.014 + 0.050 * ridge, plane) * hScale * gap;
  }

  // Height of the craggy peaks only, for mirroring them in the lake
  float peakMirrorHeight(float x, float hScale) {
    float l1 = 1.0 - (x < 0.085 ? (0.085 - x) / 0.145 : (x - 0.085) / 0.175);
    float l2 = 1.0 - (x < 0.215 ? (0.215 - x) / 0.130 : (x - 0.215) / 0.155);
    float r1 = 1.0 - (x < 0.790 ? (0.790 - x) / 0.145 : (x - 0.790) / 0.135);
    float r2 = 1.0 - (x < 0.915 ? (0.915 - x) / 0.165 : (x - 0.915) / 0.145);
    return max(max(l1 * 0.285, l2 * 0.205), max(r1 * 0.178, r2 * 0.252)) * hScale;
  }

  // Rolling foreground grassy banks sloping gently into the lake
  float shoreBankHeight(float x, float hScale) {
    float l = smoothstep(0.35, 0.0, x) * (0.068 + sin(x * 16.0) * 0.008 + noise(vec2(x * 24.0, 1.2)) * 0.012);
    float r = smoothstep(0.65, 1.0, x) * (0.072 + cos(x * 15.0) * 0.008 + noise(vec2(x * 24.0, 6.4)) * 0.012);
    return (l + r) * hScale;
  }

  // Organic, asymmetric pixel-art pine tree with subtle breeze sway & dithered branch clusters
  void sampleOrganicPine(
    vec2 uv,
    float horizonY,
    float bankH,
    float tx,
    float tw,
    float th,
    float seed,
    float time,
    float lightDir,
    float bayerVal,
    inout bool hit,
    inout float shadeBand
  ) {
    float baseY = horizonY + bankH * 0.56;
    if (uv.y < baseY || uv.y > baseY + th) return;
    float relY = (uv.y - baseY) / th;

    float gust = sin(time * 1.35 + seed * 2.7 + relY * 2.1) * 0.62
               + sin(time * 2.45 + seed * 4.3) * 0.38;
    float swayX = gust * pow(relY, 1.35) * (0.0052 * (tw / 0.038));
    float dx = uv.x - (tx + swayX);

    if (relY < 0.22 && abs(dx) < tw * 0.13) {
      hit = true;
      shadeBand = -1.0;
      return;
    }
    if (relY < 0.15) return;

    float crownY = (relY - 0.12) / 0.88;
    float sideSign = dx >= 0.0 ? 1.0 : -1.0;

    float layerIdx = floor(crownY * 7.5);
    float layerFrac = fract(crownY * 7.5);
    float reachRnd = hash(vec2(layerIdx + seed * 11.0, sideSign + 2.0));
    float droopW = 0.58 + 0.42 * (1.0 - layerFrac);
    float envW = tw * (1.0 - pow(crownY, 0.92) * 0.88) * droopW * (0.76 + reachRnd * 0.46);

    if (abs(dx) <= envW) {
      float twigNoise = noise(vec2((dx / max(0.001, tw)) * 9.0 + seed * 3.0, crownY * 14.0 + seed));
      float outerFrac = abs(dx) / max(0.001, envW);
      if (outerFrac > 0.66 && twigNoise < 0.36) {
        return;
      }

      hit = true;
      bool litSide = lightDir < 0.0 ? (dx < envW * 0.08) : (dx > -envW * 0.08);
      float leafLum = (litSide ? 0.56 : 0.22)
                    + (1.0 - layerFrac) * 0.22
                    + (twigNoise - 0.45) * 0.28
                    + crownY * 0.14;
      float ditherLeaf = leafLum + (bayerVal - 0.5) * 0.24;

      if (ditherLeaf > 0.72) shadeBand = 2.0;
      else if (ditherLeaf > 0.46) shadeBand = 1.0;
      else shadeBand = 0.0;
    }
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float landHScale = clamp(aspect * 0.66, 0.72, 1.06);

    float footerReveal = clamp(uFooterProgress, 0.0, 1.0);
    float footerOpacity = smoothstep(0.02, 0.24, footerReveal);

    // Unified crisp 4px Bayer pixel grid matching mountains, pines & water
    // The canvas is rendered at one fragment per 4px art cell and scaled up by CSS,
    // so every cell is computed once. uResolution is the frame size in cells.
    vec2 bayerCell = floor(gl_FragCoord.xy);
    vec2 pxUv = (bayerCell + 0.5) / uResolution;
    float bayerVal = bayer4x4(bayerCell);

    vec2 uv = pxUv;

    float horizonY = uHorizonY;

    vec2 sunUv = vec2(0.5 + uSunPos.x / max(0.75, aspect * 0.65), horizonY + uSunPos.y);
    vec2 moonUv = vec2(0.5 + uMoonPos.x / max(0.75, aspect * 0.65), horizonY + uMoonPos.y);
    bool isMoonPrimary = uMoonAlpha > uSunAlpha;
    vec2 activeCelestialUv = isMoonPrimary ? moonUv : sunUv;
    vec3 activeBodyCol = isMoonPrimary ? uMoonColor : uSunColor;
    float lightDir = activeCelestialUv.x < 0.5 ? -1.0 : 1.0;

    // 1. One height map drives the whole sky: the tone behind the text, a middle
    // tone and an outer tone, always in that order (see SkyTones).
    // Each 4x4 block is a single flat tone or a single even pattern (one Bayer tile), so the
    // picture stays clean. Blocks stay put while the noise moves through them.
    const float blockCells = 4.0;
    vec2 blockPos = (floor(bayerCell / blockCells) + 0.5) * blockCells;
    vec2 blockUv = blockPos / uResolution;
#ifdef LAKE
    const float skyFloor = 0.28;
#else
    const float skyFloor = 0.0;
#endif
    float pxSkyY = clamp((blockUv.y - skyFloor) / (1.0 - skyFloor), 0.0, 1.0);

    bool smallFrame = uResolution.x < 160.0;
    vec2 cloudPos = blockPos * vec2(0.0095, 0.0190) * (smallFrame ? 1.5 : 1.0);
    cloudPos += vec2(3.7 - uTime * 0.030, 1.9 + uTime * 0.004);
    float body = puffs(cloudPos);

    // The text presses the height map down, the further away the less
    float gap = textGap(blockPos);
    float press = exp(-max(gap - 4.0, 0.0) / (smallFrame ? 6.0 : TEXT_FALLOFF));
    float height = 0.67 + (body - 0.50) * 2.4 - press * 0.66;
    // Right next to the words the sky has to climb gradually, along an edge that waves and
    // drifts with the clouds, so the safe margin never shows as a straight cut
    float wave = noise(blockPos * vec2(0.050, 0.085) + vec2(3.0 - uTime * 0.12, 4.0));
    float edge = gap - clamp((wave - 0.28) * 34.0, 0.0, 14.0);
    height = min(height, 0.30 + (edge - 3.0) * 0.030);

    float textPart = 1.0 - clamp(floor((height - 0.30) / 0.13 * 4.0) / 4.0, 0.0, 1.0);
    float outerPart = clamp(floor((height - 0.62) / 0.13 * 4.0) / 4.0, 0.0, 1.0);

    vec3 pxSkyCol = bayerVal < outerPart ? uToneOuter : uToneMiddle;

    // Warm horizon kiss near sunrise/sunset on pixel sky
    float horizonWarmAmt = (1.0 - smoothstep(0.05, 0.24, uSunPos.y)) * 0.26 * uSunAlpha;
    float horizonWarmQ = floor(exp(-pxSkyY * 6.5) * 8.0 + bayerVal) / 8.0;
    pxSkyCol = mix(pxSkyCol, mix(uSunGlow, uSunColor, 0.55), horizonWarmQ * horizonWarmAmt);

#ifdef LAKE
    // 2. Bayer-Dithered Pixel Sun & Moon
    float sunDistPx = length(vec2((pxUv.x - sunUv.x) * aspect, pxUv.y - sunUv.y));
    float moonDistPx = length(vec2((pxUv.x - moonUv.x) * aspect, pxUv.y - moonUv.y));
    float aboveWater = step(horizonY, pxUv.y);

    float sunDiscMask = footerOpacity * uSunAlpha;
    if (sunDiscMask > 0.005) {
      float sunRadial = pow(clamp(1.0 - sunDistPx / 0.145, 0.0, 1.0), 1.55);
      float sunFalloff = clamp(sunRadial * aboveWater * sunDiscMask, 0.0, 1.0);
      float sunBayer = clamp(floor(sunFalloff * 8.0 + bayerVal) / 8.0, 0.0, 1.0);

      vec3 sunOuterTint = mix(pxSkyCol, mix(vec3(0.92, 0.96, 1.0), uSunGlow, 0.45), 0.56);
      vec3 sunMidTint = mix(uSunColor, vec3(1.0, 0.96, 0.84), 0.55);
      vec3 sunCoreTint = mix(uSunColor, vec3(1.0, 0.995, 0.95), 0.85);
      vec3 sunPixelCol = sunBayer < 0.35
        ? mix(pxSkyCol, sunOuterTint, sunBayer / 0.35)
        : sunBayer < 0.72
          ? mix(sunOuterTint, sunMidTint, (sunBayer - 0.35) / 0.37)
          : mix(sunMidTint, sunCoreTint, (sunBayer - 0.72) / 0.28);

      if (sunBayer > 0.001) {
        pxSkyCol = sunPixelCol;
      }
    }

    float moonDiscMask = footerOpacity * uMoonAlpha;
    if (moonDiscMask > 0.005) {
      float moonRadial = pow(clamp(1.0 - moonDistPx / 0.11, 0.0, 1.0), 1.65);
      float moonFalloff = clamp(moonRadial * aboveWater * moonDiscMask, 0.0, 1.0);
      float moonBayer = clamp(floor(moonFalloff * 8.0 + bayerVal) / 8.0, 0.0, 1.0);

      vec3 moonOuterTint = mix(pxSkyCol, uMoonColor, 0.45);
      vec3 moonCoreTint = mix(uMoonColor, vec3(0.98, 0.99, 1.0), 0.7);
      if (moonBayer > 0.001) {
        pxSkyCol = mix(pxSkyCol, mix(moonOuterTint, moonCoreTint, moonBayer), moonBayer);
      }
    }

#endif

    // 3. The text end of the same height map, over the sun and moon
    if (bayerVal < textPart) pxSkyCol = uToneText;
    // After dark that end is clear sky: a few faint stars, well away from the text. The
    // offset per 64 cells keeps hash(), which repeats, from drawing the same stars again.
    if (uLightText && textPart > 0.99 && gap > 9.0 && hash(bayerCell + floor(bayerCell / 64.0) * 23.0) > 0.9983) {
      pxSkyCol = mix(uToneText, vec3(0.92, 0.95, 1.0), 0.55);
    }

    // 4. Craggy Pixel Mountains + Pines + Grassy Banks + Boulders + Water
    vec3 finalCol = pxSkyCol;
#ifdef LAKE
    float hBank = shoreBankHeight(uv.x, landHScale);
    float hForestBg = forestBackdropHeight(uv.x, landHScale);

    vec3 mtnDeep = mix(uSilhouette, mix(uSkyTop, vec3(0.11, 0.18, 0.31), 0.5), 0.58);
    // Distance takes on the colour of the sky that is showing, so far hills stay cool and pale
    vec3 hazeCol = mix(uSkyHorizon, uToneMiddle, 0.75);
    vec3 airCol = mix(hazeCol, uToneOuter, 0.60);
    vec3 mtnMid = mix(mtnDeep, mix(mix(uSkyMid, uToneOuter, 0.65), vec3(0.28, 0.42, 0.60), 0.55), 0.55);
    vec3 mtnLit = mix(mtnMid, mix(uSkyHorizon, vec3(0.45, 0.60, 0.79), 0.55), 0.58);
    vec3 mtnSnow = mix(mix(uCloudColor, activeBodyCol, 0.28), vec3(0.84, 0.89, 0.95), 0.42);
    // Without the sun, snow, far hills and the moon's path sit back so the words lead
    float nightAmt = 1.0 - uSunAlpha;
    mtnSnow = mix(mtnSnow, mix(mtnLit, mtnSnow, 0.35), nightAmt * 0.75);

    if (footerOpacity > 0.01) {
      float localY = uv.y - horizonY;

      // Soft atmospheric mist valley ridge across center gap fading smoothly into horizon water
      float farH = max(
        0.0,
        (0.036 + 0.022 * sin(uv.x * 6.5 + 0.5) + (noise(vec2(uv.x * 16.0, 2.4)) - 0.5) * 0.020)
        * landHScale
      );
      vec3 farValleyBase = mix(hazeCol, mix(airCol, mtnLit, 0.48), 0.34);
      farValleyBase = mix(farValleyBase, mix(uSunGlow, uSunColor, 0.45), 0.05 * uSunAlpha);
      if (uv.y >= horizonY && localY <= farH) {
        float ridgeShade = smoothstep(0.0, max(0.008, farH), localY);
        vec3 valleyMistCol = mix(hazeCol, farValleyBase, ridgeShade * 0.72 + 0.22);
        finalCol = mix(finalCol, valleyMistCol, footerOpacity);
      }

      // Aerial perspective: each plane closer to the viewer is darker and bluer
      for (int i = 0; i < 2; i++) {
        float plane = float(i);
        float dH = distRange(uv.x - plane * 0.002, landHScale, plane);
        if (uv.y < horizonY || dH < 0.002 || localY > dH) continue;
        vec3 planeCol = mix(mtnMid, airCol, plane < 0.5 ? 0.66 : 0.36);
        float haze = 1.0 - localY / dH;
        float hazeQ = floor(clamp(haze * haze * (plane < 0.5 ? 0.75 : 0.60), 0.0, 1.0) * 6.0 + bayerVal) / 6.0;
        planeCol = mix(planeCol, hazeCol, hazeQ * 0.55);
        // Sunlit crest on slopes that face the light
        float slope = distRange(uv.x + 0.006, landHScale, plane) - distRange(uv.x - 0.006, landHScale, plane);
        if (uSunAlpha > 0.5 && dH - localY < 0.007 && slope * lightDir < -0.0008) planeCol = mix(planeCol, mix(mtnLit, activeBodyCol, 0.35), 0.42);
        if (plane > 0.5) {
          float tree = fract(uv.x * 130.0);
          float tip = (1.0 - abs(tree - 0.5) * 2.0) * hash(vec2(floor(uv.x * 130.0), 4.2));
          if (localY < (0.004 + tip * 0.012) * landHScale) planeCol = mix(mix(uSilhouette, uGrassColor * 0.42, 0.50), airCol, 0.34);
        }
        planeCol = mix(planeCol, mtnDeep, nightAmt * 0.38);
        finalCol = mix(finalCol, planeCol, footerOpacity);
      }

      vec4 pk1 = vec4(0.085, 0.285 * landHScale, 0.145, 0.175);
      vec4 pk2 = vec4(0.215, 0.205 * landHScale, 0.130, 0.155);
      vec4 pk3 = vec4(0.790, 0.178 * landHScale, 0.145, 0.135);
      vec4 pk4 = vec4(0.915, 0.252 * landHScale, 0.165, 0.145);
      float pH1 = craggyPeakHeight(uv.x, pk1, 1.3);
      float pH2 = craggyPeakHeight(uv.x, pk2, 2.7);
      float pH3 = craggyPeakHeight(uv.x, pk3, 4.1);
      float pH4 = craggyPeakHeight(uv.x, pk4, 5.9);

      float maxMtnH = max(max(pH1, pH2), max(pH3, pH4));

      if (uv.y >= horizonY && localY <= maxMtnH && maxMtnH > 0.001) {
        // Pick the frontmost peak first, then shade only that one
        vec4 pk = pk4;
        float pkH = pH4;
        float pkSeed = 5.9;
        bool frontPeak = false;
        if (localY <= pH2 && pH2 > 0.0) { pk = pk2; pkH = pH2; pkSeed = 2.7; frontPeak = true; }
        else if (localY <= pH1 && pH1 > 0.0) { pk = pk1; pkH = pH1; pkSeed = 1.3; }
        else if (localY <= pH3 && pH3 > 0.0) { pk = pk3; pkH = pH3; pkSeed = 4.1; frontPeak = true; }
        float chosenShade = craggyPeakShade(uv.x, pk.x, pk.y, pkH, pkSeed, lightDir, localY, bayerVal);

        vec3 mtnCol = chosenShade > 2.5 ? mtnSnow
                    : chosenShade > 1.5 ? mtnLit
                    : chosenShade > 0.5 ? mtnMid
                    : mtnDeep;
        float valleyMist = exp(-localY * 18.0) * 0.24;
        mtnCol = mix(mtnCol, mix(hazeCol, mtnLit, 0.55), valleyMist);
        if (!frontPeak) mtnCol = mix(mtnCol, airCol, 0.26);
        finalCol = mix(finalCol, mtnCol, footerOpacity);
      }

      // Low mist drifting between the mountains and the near shore
      if (uv.y >= horizonY && localY < 0.11) {
        float mistN = fbm(vec2(uv.x * aspect * 2.6 - uTime * 0.016, localY * 16.0 + 3.0));
        float mistBand = smoothstep(0.0, 0.018, localY) * (1.0 - smoothstep(0.030, 0.105, localY));
        float mistAmt = floor(clamp(smoothstep(0.34, 0.68, mistN) * mistBand, 0.0, 1.0) * 5.0 + bayerVal) / 5.0;
        vec3 mistCol = mix(hazeCol, uToneText, 0.40);
        finalCol = mix(finalCol, mistCol, mistAmt * 0.46 * footerOpacity);
      }

      if (uv.y >= horizonY && localY <= hForestBg && hForestBg > 0.001) {
        vec3 groveCol = mix(mix(uSilhouette, uGrassColor * 0.34, 0.55), mtnDeep, 0.32);
        finalCol = mix(finalCol, groveCol, footerOpacity);
      }

      bool pineHit = false;
      float pineShade = 0.0;
      // Seven pines in two passes: trees within a pass never overlap, so each cell only
      // has to test the one nearest to it. t: centre x, half width, height, seed
      for (int i = 0; i < 2; i++) {
        vec4 t;
        if (i == 0) {
          t = uv.x < 0.115 ? vec4(0.036, 0.044, 0.245, 1.1)
            : uv.x < 0.470 ? vec4(0.180, 0.029, 0.125, 3.7)
            : uv.x < 0.850 ? vec4(0.768, 0.023, 0.090, 5.4)
            : vec4(0.952, 0.042, 0.215, 8.8);
        } else {
          t = uv.x < 0.190 ? vec4(0.108, 0.035, 0.165, 2.3)
            : uv.x < 0.550 ? vec4(0.252, 0.022, 0.082, 4.9)
            : vec4(0.855, 0.036, 0.178, 6.2);
        }
        sampleOrganicPine(uv, horizonY, shoreBankHeight(t.x, landHScale), t.x, t.y, t.z * landHScale, t.w, uTime, lightDir, bayerVal, pineHit, pineShade);
      }

      if (pineHit) {
        vec3 barkCol = mix(uSilhouette, vec3(0.32, 0.20, 0.14), 0.55);
        vec3 pineDark = mix(uSilhouette, uGrassColor * 0.22, 0.42);
        vec3 pineMid = uGrassColor * 0.54;
        vec3 pineLit = mix(uGrassColor * 0.94, activeBodyCol, 0.16);
        vec3 pCol = pineShade < -0.5 ? barkCol : pineShade > 1.5 ? pineLit : pineShade > 0.5 ? pineMid : pineDark;
        finalCol = mix(finalCol, pCol, footerOpacity);
      }

      if (uv.y >= horizonY && localY <= hBank && hBank > 0.001) {
        float bankDepth = hBank - localY;
        float grassPatch = noise(vec2(uv.x * 38.0, localY * 65.0)) + (bayerVal - 0.5) * 0.22;
        vec3 grassLit = mix(uGrassColor * 1.10, activeBodyCol, 0.14);
        vec3 grassMid = uGrassColor * 0.76;
        vec3 grassShadow = mix(uSilhouette, uGrassColor * 0.34, 0.38);

        vec3 bankCol = bankDepth < 0.018 * landHScale || grassPatch > 0.78 ? grassLit
                     : localY < 0.014 * landHScale || grassPatch < 0.28 ? grassShadow
                     : grassMid;

        float rockMask = noise(vec2(uv.x * 32.0 + 2.5, localY * 48.0));
        if (localY < 0.028 * landHScale && rockMask > 0.68) {
          vec3 rockLit = mix(uGrassColor * 0.65, vec3(0.56, 0.42, 0.34), 0.65);
          vec3 rockDark = mix(uSilhouette, vec3(0.30, 0.22, 0.20), 0.60);
          bankCol = localY > 0.014 * landHScale ? rockLit : rockDark;
        }

        if (localY < 0.006 * landHScale) {
          bankCol = mix(bankCol, uSilhouette * 0.74, 0.40);
        }

        finalCol = mix(finalCol, bankCol, footerOpacity);
      }

      if (uv.y < horizonY) {
        float seaDepth = clamp((horizonY - uv.y) / max(0.01, horizonY), 0.0, 1.0);

        vec2 waterUv = uv;
        float hoverDither = 0.0;
        if (uMouseActive > 0.01 && uMouse.y <= horizonY + 0.08) {
          vec2 stretched = vec2((uv.x - uMouse.x) * aspect * 0.48, (uv.y - uMouse.y) * 1.55);
          float brush = exp(-dot(stretched, stretched) * 10.5) * uMouseActive;
          float organicMask = fbm(vec2(uv.x * 8.0 - uTime * 0.35, uv.y * 16.0));
          float wakeStrength = brush * smoothstep(0.22, 0.72, organicMask);
          float hDrift = sin(uv.y * 110.0 - uTime * 2.8 + uv.x * 16.0) * 0.008 * wakeStrength;
          waterUv.x += hDrift;
          hoverDither = wakeStrength;
        }

        float bandWobble = (noise(vec2(blockUv.x * aspect * 2.2, blockUv.y * 9.0 + 2.0)) - 0.5) * 0.34;
        float waterLevel = clamp(sqrt(seaDepth) + bandWobble - hoverDither * 0.25, 0.0, 0.999) * 4.0;
        float waterTone = min(stepTone(waterLevel, 0.45, bayerVal), 3.0) / 3.0;
        vec3 seaCol = vivid(mix(uSeaShallow, uSeaDeep, waterTone), 1.25);

        // Ripples are tight and flat near the far shore, broad and open near the viewer
        float rowDepth = pow(seaDepth, 0.62);
        float waveX = mix(1.55, 0.55, rowDepth);
        float w1 = noise(vec2((waterUv.x - 0.5) * aspect * waveX * 12.0 + uTime * 0.26, rowDepth * 40.0 - uTime * 0.55));
        float w2 = noise(vec2((waterUv.x - 0.5) * aspect * waveX * 22.0 - uTime * 0.18, rowDepth * 60.0 - uTime * 0.75));
        float waveSignal = w1 * 0.65 + w2 * 0.35 + (bayerVal - 0.5) * 0.16 + hoverDither * 0.28;
        float waveBand = step(0.56, waveSignal);
        seaCol = mix(seaCol, mix(uSeaShallow, uSunGlow, 0.22), waveBand * (0.22 - seaDepth * 0.10 + hoverDither * 0.18));

        // Mountains mirrored in the lake, broken up by the ripples
        float mirrorY = horizonY - waterUv.y;
        float mirrorX = waterUv.x + (w1 - 0.5) * 0.022 * (0.3 + seaDepth) + sin(mirrorY * 120.0 - uTime * 1.3) * 0.0022;
        float mirrorH = max(peakMirrorHeight(mirrorX, landHScale), distRange(mirrorX, landHScale, 0.0)) * 0.92;
        if (mirrorY < mirrorH) {
          float mirrorAmt = (1.0 - mirrorY / mirrorH * 0.55) * (waveBand > 0.5 ? 0.26 : 0.62);
          vec3 mirrorCol = mix(mix(mtnDeep, mtnMid, 0.25), uSeaDeep, 0.22);
          seaCol = mix(seaCol, mirrorCol, mirrorAmt);
        }

        float edgeLand = max(max(hBank * 1.6, hForestBg * 0.85), distRange(waterUv.x, landHScale, 1.0) * 0.9);
        float distBelow = horizonY - waterUv.y;
        float bankRipple = sin(distBelow * 145.0 + uTime * 1.9 + waterUv.x * 20.0) * 0.003;
        if (edgeLand > 0.01 && distBelow + bankRipple < edgeLand * 0.78) {
          float barNoise = noise(vec2(waterUv.x * 48.0, distBelow * 95.0 - uTime * 0.8));
          if (barNoise > 0.36) {
            float refAmt = (1.0 - distBelow / (edgeLand * 0.78)) * 0.48;
            vec3 refCol = mix(mtnDeep, uGrassColor * 0.46, smoothstep(0.0, hBank + 0.01, hBank));
            seaCol = mix(seaCol, refCol, refAmt);
          }
        }

        float activeAlpha = max(uSunAlpha, uMoonAlpha);
        float glintWidth = mix(0.032, 0.105, seaDepth) * mix(1.0, 0.62, nightAmt);
        float glintWave = sin(seaDepth * 54.0 - uTime * 2.0) * 0.0030;
        float glintX = abs((waterUv.x + glintWave) - activeCelestialUv.x) / glintWidth;
        float glintNoise = noise(vec2(waterUv.x * aspect * 22.0 + uTime * 0.2, seaDepth * 52.0 - uTime * 1.4));
        float glintDither = exp(-glintX * glintX * 2.0) * (0.35 + glintNoise * 0.68 + (1.0 - seaDepth) * 0.22 + hoverDither * 0.16);
        float glintMask = step(0.48, glintDither + (bayerVal - 0.5) * 0.26);
        vec3 glintCol = mix(activeBodyCol, uSeaShallow, nightAmt * 0.30);
        seaCol = mix(seaCol, glintCol, clamp(glintMask * activeAlpha * (uSunAlpha > 0.5 ? 0.72 : 0.42), 0.0, 1.0));

        // Soft horizon mist reflection so the distant water edge melts seamlessly into the far shore
        float shoreMist = exp(-seaDepth * 30.0);
        vec3 horizonWaterMix = mix(hazeCol, mix(uSeaShallow, activeBodyCol, 0.14 * max(uSunAlpha, uMoonAlpha)), 0.35);
        seaCol = mix(seaCol, horizonWaterMix, shoreMist * 0.78);

        // Subtle foreground depth darkening along bottom edge for footer text legibility
        seaCol = mix(seaCol, uSeaDeep * 0.60, smoothstep(0.76, 1.0, seaDepth) * 0.58);

        finalCol = mix(finalCol, seaCol, footerOpacity);
      }

    }

#endif
    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;
