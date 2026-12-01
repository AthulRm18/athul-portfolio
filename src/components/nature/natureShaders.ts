export const skyVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

/**
 * Handcrafted Pixel-Art Alpine Lake Vista:
 * - Craggy Bayer-dithered pixel mountain peaks with alpine snow/rock ridges (subtle natural asymmetry)
 * - Lush organic wind-swaying pine trees with Bayer-dithered foliage & deep green forest backdrop
 * - Clean land-to-water shoreline (no white edge line), no flat gray center bar,
 *   centered Sun/Moon reflection, and smooth horizontal pixel-dither water hover
 */
export const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uFooterProgress;
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform vec2 uMouse;
  uniform float uMouseActive;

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
    float a = hash2(cell).x * 6.2831853;
    return vec2(cos(a), sin(a));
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

  // Craggy alpine peak with organic rocky ridgeline + Bayer-dithered tonal facets
  void evalCraggyPeak(
    float x,
    float px,
    float ph,
    float lw,
    float rw,
    float seed,
    float lightDir,
    float localY,
    float bayerVal,
    out float h,
    out float shadeTone
  ) {
    float dist = x < px ? (px - x) / lw : (x - px) / rw;
    float baseCone = max(0.0, 1.0 - dist);
    shadeTone = 0.0;
    if (baseCone <= 0.001) {
      h = 0.0;
      return;
    }

    float shoulder = sin(x * 26.0 + seed * 4.0) * 0.014
                   + (noise(vec2(x * 28.0 + seed, seed * 2.0)) - 0.5) * 0.042
                   + (noise(vec2(x * 64.0 + seed * 3.0, 1.7)) - 0.5) * 0.018;
    h = max(0.0, ph * baseCone + shoulder * smoothstep(0.05, 0.35, baseCone));

    if (localY > h || h <= 0.001) return;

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
    if (dithered > 0.78 && elevFrac > 0.36) shadeTone = 3.0;
    else if (dithered > 0.54) shadeTone = 2.0;
    else if (dithered > 0.31) shadeTone = 1.0;
    else shadeTone = 0.0;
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

  float bayerBlend(float val, float edgeLow, float edgeHigh, float bayerVal, float skyLum) {
    float norm = clamp((val - edgeLow) / max(0.001, edgeHigh - edgeLow), 0.0, 1.0);
    // Strict endpoints prevent stray Bayer dots leaking onto clean white paper or deep sky
    if (norm <= 0.001) return 0.0;
    if (norm >= 0.999) return 1.0;
    float smoothT = smoothstep(0.0, 1.0, norm);
    // Perceptual gamma compensation prevents dark night/dusk tones turning into gray stripes
    float gammaPow = mix(1.0, 1.6, 1.0 - smoothstep(0.10, 0.45, skyLum));
    float curved = pow(smoothT, gammaPow);
    // Smoothly zero-tapered Bayer threshold strictly inside the curved transition window
    float bayerMask = smoothstep(0.0, 1.0, clamp(curved + (bayerVal - 0.5) * 0.34, 0.0, 1.0));
    return clamp(mix(curved, bayerMask, 0.58 * sin(norm * 3.14159)), 0.0, 1.0);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float landHScale = clamp(aspect * 0.66, 0.72, 1.06);

    float footerReveal = clamp(uFooterProgress, 0.0, 1.0);
    float footerOpacity = smoothstep(0.02, 0.24, footerReveal);
    float vistaReveal = smoothstep(0.0, 0.88, footerReveal);

    // Unified crisp 4px Bayer pixel grid matching mountains, pines & water
    float pxStep = 4.0 * max(1.0, uDpr);
    vec2 snappedCoord = floor(gl_FragCoord.xy / pxStep) * pxStep + pxStep * 0.5;
    vec2 pxUv = snappedCoord / uResolution;
    vec2 bayerCell = floor(gl_FragCoord.xy / pxStep);
    float bayerVal = bayer4x4(bayerCell);

    float skyMidLum = dot(uSkyMid, vec3(0.2126, 0.7152, 0.0722));

    // Organic flowing cloud contour at Hero bottom edge dissolving cleanly into crisp white
    float heroCloudDrift = (noise(vec2(pxUv.x * 6.0 - uTime * 0.025, pxUv.y * 4.0)) - 0.5) * 0.045;
    float heroCurve =
        0.15
      + heroCloudDrift
      + (noise(vec2(pxUv.x * 4.5, 1.8)) - 0.5) * 0.095
      + (noise(vec2(pxUv.x * 12.0, 5.4)) - 0.5) * 0.048
      + (noise(vec2(pxUv.x * 28.0, 9.1)) - 0.5) * 0.020;
    float heroEdge = heroCurve + uScroll * 3.8;
    float heroContour = bayerBlend(pxUv.y, heroEdge - 0.085, heroEdge + 0.085, bayerVal, skyMidLum);
    float heroPixelZone = (1.0 - smoothstep(0.08, 0.18, uScroll)) * heroContour;

    // Footer top contour hugs directly at the DOM footer entrance so "Get in Touch" never sits on white
    float sideLift = pow(abs(pxUv.x - 0.5) * 2.0, 1.45) * 0.05;
    float footerCloudDrift = (noise(vec2(pxUv.x * 6.0 - uTime * 0.022, pxUv.y * 4.0 + 3.7)) - 0.5) * 0.04;
    float footerCurve =
        0.87
      + footerCloudDrift
      + (noise(vec2(pxUv.x * 4.5, 4.2)) - 0.5) * 0.075
      + (noise(vec2(pxUv.x * 12.0 - uTime * 0.015, 8.7)) - 0.5) * 0.038
      + (noise(vec2(pxUv.x * 28.0, 2.3)) - 0.5) * 0.016
      + sideLift;
    float footerEdge = mix(-0.04, footerCurve, footerReveal);
    float footerContour = 1.0 - bayerBlend(pxUv.y, footerEdge - 0.085, footerEdge + 0.085, bayerVal, skyMidLum);
    float footerPixelZone = smoothstep(0.01, 0.10, footerReveal) * footerContour;

    float pixelZone = clamp(max(heroPixelZone, footerPixelZone), 0.0, 1.0);
    vec2 uv = pxUv;

    float horizonY = mix(-0.34, 0.34, vistaReveal);

    vec2 sunUv = vec2(0.5 + uSunPos.x / max(0.75, aspect * 0.65), horizonY + uSunPos.y);
    vec2 moonUv = vec2(0.5 + uMoonPos.x / max(0.75, aspect * 0.65), horizonY + uMoonPos.y);
    bool isMoonPrimary = uMoonAlpha > uSunAlpha;
    vec2 activeCelestialUv = isMoonPrimary ? moonUv : sunUv;
    vec3 activeBodyCol = isMoonPrimary ? uMoonColor : uSunColor;
    float lightDir = activeCelestialUv.x < 0.5 ? -1.0 : 1.0;

    // 1. Sky Gradient: blank white (#ffffff) in smooth area -> Bayer pixel sky in pixelZone
    float pxSkyY = clamp((pxUv.y - horizonY) / max(0.35, 1.0 - horizonY), 0.0, 1.0);
    float skyQuant = clamp(floor(pxSkyY * 11.0 + bayerVal) / 11.0, 0.0, 1.0);
    vec3 pxSkyCol = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.46, skyQuant));
    pxSkyCol = mix(pxSkyCol, uSkyTop, smoothstep(0.40, 1.0, skyQuant));

    // Warm horizon kiss near sunrise/sunset on pixel sky
    float horizonWarmAmt = (1.0 - smoothstep(0.05, 0.24, uSunPos.y)) * 0.26 * uSunAlpha;
    float horizonWarmQ = floor(exp(-pxSkyY * 6.5) * 8.0 + bayerVal) / 8.0;
    pxSkyCol = mix(pxSkyCol, mix(uSunGlow, uSunColor, 0.55), horizonWarmQ * horizonWarmAmt);

    // 2. Bayer-Dithered Pixel Sun & Moon (inside pixel sky only)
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

    // 3. Pixel Bayer Clouds (blank white outside pixelZone with no smooth clouds)
    float pxCloudFadeY = smoothstep(0.05, 0.34, pxSkyY);
    vec2 cloudPxUv1 = vec2((pxUv.x - 0.5) * aspect * 0.72 - uTime * 0.019, pxSkyY * 1.65 + uScroll * 0.07);
    vec2 cloudPxUv2 = vec2((pxUv.x - 0.5) * aspect * 0.48 - uTime * 0.011 + 4.2, pxSkyY * 1.28 - uScroll * 0.04);
    float c1Px = fbm(cloudPxUv1 * 1.35);
    float c2Px = fbm(cloudPxUv2 * 2.10);
    float cloudPxRaw = c1Px * 0.68 + c2Px * 0.32;
    float cloudPx = (floor(smoothstep(0.45, 0.66, cloudPxRaw) * 7.0 + bayerVal) / 7.0) * pxCloudFadeY;

    vec2 sunDir2D = normalize(vec2(activeCelestialUv.x - pxUv.x, max(0.14, activeCelestialUv.y - pxUv.y)));
    float litSample = fbm((cloudPxUv1 + sunDir2D * 0.04) * 1.35);
    float cloudLit = clamp(0.58 + (c1Px - litSample) * 5.2, 0.20, 1.0);
    vec3 cloudShade = mix(uSkyMid * 0.90, uCloudColor, 0.42);
    float celDist = length(vec2((pxUv.x - activeCelestialUv.x) * aspect, pxUv.y - activeCelestialUv.y));
    vec3 litCloud = mix(uCloudColor, mix(vec3(1.0), activeBodyCol, 0.25), 0.36 + exp(-celDist * 3.8) * 0.32);
    vec3 cloudCol = mix(cloudShade, litCloud, cloudLit);
    pxSkyCol = mix(pxSkyCol, cloudCol, cloudPx * min(0.92, uCloudAlpha * 1.15));

    // Always dissolve cleanly into pure crisp white (#ffffff) between Hero and Footer
    vec3 skyCol = mix(vec3(1.0), pxSkyCol, pixelZone);

    // 4. Craggy Pixel Mountains + Pines + Grassy Banks + Boulders + Water
    vec3 finalCol = skyCol;
    float hBank = shoreBankHeight(uv.x, landHScale);
    float hForestBg = forestBackdropHeight(uv.x, landHScale);

    vec3 mtnDeep = mix(uSilhouette, mix(uSkyTop, vec3(0.11, 0.18, 0.31), 0.5), 0.58);
    vec3 mtnMid = mix(mtnDeep, mix(uSkyMid, vec3(0.28, 0.42, 0.60), 0.55), 0.55);
    vec3 mtnLit = mix(mtnMid, mix(uSkyHorizon, vec3(0.45, 0.60, 0.79), 0.55), 0.58);
    vec3 mtnSnow = mix(mix(uCloudColor, activeBodyCol, 0.28), vec3(0.84, 0.89, 0.95), 0.42);

    if (footerOpacity > 0.01) {
      float localY = uv.y - horizonY;

      // Soft atmospheric mist valley ridge across center gap fading smoothly into horizon water
      float farH = max(
        0.0,
        (0.036 + 0.022 * sin(uv.x * 6.5 + 0.5) + (noise(vec2(uv.x * 16.0, 2.4)) - 0.5) * 0.020)
        * landHScale
      );
      vec3 farValleyBase = mix(uSkyHorizon, mix(uSkyMid, mtnLit, 0.48), 0.34);
      farValleyBase = mix(farValleyBase, mix(uSunGlow, uSunColor, 0.45), 0.14 * uSunAlpha);
      if (uv.y >= horizonY && localY <= farH) {
        float ridgeShade = smoothstep(0.0, max(0.008, farH), localY);
        vec3 valleyMistCol = mix(uSkyHorizon, farValleyBase, ridgeShade * 0.72 + 0.22);
        finalCol = mix(finalCol, valleyMistCol, footerOpacity);
      }

      float pH1, pS1, pH2, pS2, pH3, pS3, pH4, pS4;
      evalCraggyPeak(uv.x, 0.085, 0.285 * landHScale, 0.145, 0.175, 1.3, lightDir, localY, bayerVal, pH1, pS1);
      evalCraggyPeak(uv.x, 0.215, 0.205 * landHScale, 0.130, 0.155, 2.7, lightDir, localY, bayerVal, pH2, pS2);
      evalCraggyPeak(uv.x, 0.790, 0.178 * landHScale, 0.145, 0.135, 4.1, lightDir, localY, bayerVal, pH3, pS3);
      evalCraggyPeak(uv.x, 0.915, 0.252 * landHScale, 0.165, 0.145, 5.9, lightDir, localY, bayerVal, pH4, pS4);

      float maxMtnH = max(max(pH1, pH2), max(pH3, pH4));

      if (uv.y >= horizonY && localY <= maxMtnH && maxMtnH > 0.001) {
        float chosenShade = 0.0;
        if (localY <= pH2 && pH2 > 0.0) chosenShade = pS2;
        else if (localY <= pH1 && pH1 > 0.0) chosenShade = pS1;
        else if (localY <= pH3 && pH3 > 0.0) chosenShade = pS3;
        else if (localY <= pH4 && pH4 > 0.0) chosenShade = pS4;

        vec3 mtnCol = chosenShade > 2.5 ? mtnSnow
                    : chosenShade > 1.5 ? mtnLit
                    : chosenShade > 0.5 ? mtnMid
                    : mtnDeep;
        float valleyMist = exp(-localY * 18.0) * 0.24;
        mtnCol = mix(mtnCol, mix(uSkyHorizon, mtnLit, 0.55), valleyMist);
        finalCol = mix(finalCol, mtnCol, footerOpacity);
      }

      if (uv.y >= horizonY && localY <= hForestBg && hForestBg > 0.001) {
        vec3 groveCol = mix(mix(uSilhouette, uGrassColor * 0.34, 0.55), mtnDeep, 0.32);
        finalCol = mix(finalCol, groveCol, footerOpacity);
      }

      bool pineHit = false;
      float pineShade = 0.0;
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.036, landHScale), 0.036, 0.044, 0.245 * landHScale, 1.1, uTime, lightDir, bayerVal, pineHit, pineShade);
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.108, landHScale), 0.108, 0.035, 0.165 * landHScale, 2.3, uTime, lightDir, bayerVal, pineHit, pineShade);
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.180, landHScale), 0.180, 0.029, 0.125 * landHScale, 3.7, uTime, lightDir, bayerVal, pineHit, pineShade);
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.252, landHScale), 0.252, 0.022, 0.082 * landHScale, 4.9, uTime, lightDir, bayerVal, pineHit, pineShade);

      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.768, landHScale), 0.768, 0.023, 0.090 * landHScale, 5.4, uTime, lightDir, bayerVal, pineHit, pineShade);
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.855, landHScale), 0.855, 0.036, 0.178 * landHScale, 6.2, uTime, lightDir, bayerVal, pineHit, pineShade);
      sampleOrganicPine(uv, horizonY, shoreBankHeight(0.952, landHScale), 0.952, 0.042, 0.215 * landHScale, 8.8, uTime, lightDir, bayerVal, pineHit, pineShade);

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

        float ditherDepth = clamp(seaDepth + (bayerVal - 0.5) * 0.14 - hoverDither * 0.25, 0.0, 1.0);
        vec3 seaCol = mix(uSeaShallow, uSeaDeep, smoothstep(0.0, 0.85, ditherDepth));

        float w1 = noise(vec2(waterUv.x * aspect * 12.0 + uTime * 0.26, seaDepth * 42.0 - uTime * 0.7));
        float w2 = noise(vec2(waterUv.x * aspect * 22.0 - uTime * 0.18, seaDepth * 62.0 - uTime * 0.95));
        float waveSignal = w1 * 0.65 + w2 * 0.35 + (bayerVal - 0.5) * 0.16 + hoverDither * 0.28;
        float waveBand = step(0.56, waveSignal);
        seaCol = mix(seaCol, mix(uSeaShallow, uSunGlow, 0.22), waveBand * (0.22 - seaDepth * 0.10 + hoverDither * 0.18));

        float edgeLand = max(hBank * 1.6, hForestBg * 0.85);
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
        float glintWidth = mix(0.032, 0.105, seaDepth);
        float glintWave = sin(seaDepth * 54.0 - uTime * 2.0) * 0.0030;
        float glintX = abs((waterUv.x + glintWave) - activeCelestialUv.x) / glintWidth;
        float glintNoise = noise(vec2(waterUv.x * aspect * 22.0 + uTime * 0.2, seaDepth * 52.0 - uTime * 1.4));
        float glintDither = exp(-glintX * glintX * 2.0) * (0.35 + glintNoise * 0.68 + (1.0 - seaDepth) * 0.22 + hoverDither * 0.16);
        float glintMask = step(0.48, glintDither + (bayerVal - 0.5) * 0.26);
        seaCol = mix(seaCol, activeBodyCol, clamp(glintMask * activeAlpha * (uSunAlpha > 0.5 ? 0.72 : 0.62), 0.0, 1.0));

        // Soft horizon mist reflection so the distant water edge melts seamlessly into the far shore
        float shoreMist = exp(-seaDepth * 30.0);
        vec3 horizonWaterMix = mix(uSkyHorizon, mix(uSeaShallow, activeBodyCol, 0.14 * max(uSunAlpha, uMoonAlpha)), 0.35);
        seaCol = mix(seaCol, horizonWaterMix, shoreMist * 0.78);

        // Soft foreground depth without heavy darkening before bottom Bayer dissolve
        seaCol = mix(seaCol, uSeaDeep * 0.82, smoothstep(0.76, 1.0, seaDepth) * 0.28);

        finalCol = mix(finalCol, seaCol, footerOpacity);
      }

      // Symmetrical wavy Bayer-pixel dissolve along bottom ocean edge into crisp white (#ffffff)
      float seaBottomLum = dot(uSeaDeep, vec3(0.2126, 0.7152, 0.0722));
      float bottomWave =
          0.092
        + (noise(vec2(pxUv.x * 5.0 - uTime * 0.016, 6.1)) - 0.5) * 0.038
        + (noise(vec2(pxUv.x * 13.0 + uTime * 0.011, 2.9)) - 0.5) * 0.020
        + (noise(vec2(pxUv.x * 26.0, 8.4)) - 0.5) * 0.009;
      float bottomEdge = mix(-0.12, bottomWave, smoothstep(0.32, 0.90, footerReveal));
      float bottomContour = bayerBlend(pxUv.y, bottomEdge - 0.055, bottomEdge + 0.055, bayerVal, seaBottomLum);
      finalCol = mix(vec3(1.0), finalCol, bottomContour);
    }

    gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
  }
`;
