import React, { useEffect, useImperativeHandle, useRef, forwardRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

import { buildCar } from "./car/build.js";
import { setLiveryColor } from "./car/materials.js";
import { TYRE_SQUASH } from "./car/dims.js";
import { PARTS, CATEGORIES, LAYERS } from "./data/parts.js";
import { createDimensions } from "./dimensions.js";
import { createStudio } from "./studio.js";

const CAMS = {
  hero: { pos: [5.6, 2.3, 5.2], target: [0, 0.4, 0] },
  side: { pos: [0, 0.7, 8.2], target: [0, 0.45, 0] },
  top: { pos: [0, 9.5, 0.01], target: [0, 0.3, 0] },
  front: { pos: [7.8, 1.0, 0], target: [0, 0.45, 0] },
  rear: { pos: [-6.8, 1.6, 1.4], target: [0, 0.45, 0] },
  under: { pos: [0, -8.9, 0.01], target: [0, 0.3, 0] },
  exploded: { pos: [9.6, 3.95, 9.0], target: [0, 0.4, 0] },
};

const MAX_POLAR = Math.PI * 0.495;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const Car2027Stage = forwardRef(function Car2027Stage(
  {
    explodeTarget = 0,
    layers,
    viewMode = "real",
    xray = false,
    frameGhost = false,
    activeAero = false,
    showDims = false,
    autoRotate = false,
    compoundColor = "#e10600",
    liveryColor,
    selectedPartId = null,
    hoveredPartId = null,
    hoveredCategory = null,
    onPartSelect,
    onPartHover,
  },
  ref,
) {
  const containerRef = useRef(null);
  const labelsRef = useRef(null);
  const callbacksRef = useRef({ onPartSelect, onPartHover });
  callbacksRef.current = { onPartSelect, onPartHover };

  const engineRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const labelsEl = labelsRef.current;
    if (!container || !labelsEl) return;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    container.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer({ element: labelsEl });
    labelRenderer.setSize(width, height);

    const scene = new THREE.Scene();
    const studio = createStudio(renderer, scene);

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.05, 100);
    camera.position.set(5.6, 2.3, 5.2);
    {
      const a = width / height;
      if (a < 1.3) {
        camera.position
          .sub(new THREE.Vector3(0, 0.4, 0))
          .multiplyScalar(Math.min(3.2, Math.max(1, 1.2 / a)))
          .add(new THREE.Vector3(0, 0.4, 0));
      }
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.4, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.2;
    controls.maxDistance = 28;
    controls.maxPolarAngle = MAX_POLAR;
    controls.update();

    const { root: car, reg, M, aero } = buildCar();
    scene.add(car);
    const parts = [...reg.parts.values()];

    const box = new THREE.Box3();
    for (const p of parts) {
      box.setFromObject(p);
      p.userData.centre = box.getCenter(new THREE.Vector3());
      p.userData.bounds = box.clone();
      p.userData.size = box.getSize(new THREE.Vector3()).length();
      p.userData.baseScale = p.scale.clone();
      const e = p.userData.explode;
      p.userData.hideDir =
        e.lengthSq() > 0 ? e.clone().normalize() : new THREE.Vector3(0, 1, 0);
    }

    const byInfo = new Map();
    for (const p of parts) {
      const id = p.userData.infoId;
      if (!byInfo.has(id)) byInfo.set(id, []);
      byInfo.get(id).push(p);
    }

    const dims = createDimensions(car);
    dims.group.visible = false;

    const rt = new THREE.WebGLRenderTarget(width, height, {
      samples: 4,
      type: THREE.HalfFloatType,
    });
    const composer = new EffectComposer(renderer, rt);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.addPass(new RenderPass(scene, camera));

    const gtao = new GTAOPass(scene, camera, width, height);
    gtao.normalMaterial.side = THREE.DoubleSide;
    const GTAO_SCALE = 0.5;
    const gtaoSetSize = gtao.setSize.bind(gtao);
    gtao.setSize = (w, h) =>
      gtaoSetSize(
        Math.max(1, Math.round(w * GTAO_SCALE)),
        Math.max(1, Math.round(h * GTAO_SCALE)),
      );
    gtao.updateGtaoMaterial({
      radius: 0.35,
      distanceExponent: 1.5,
      thickness: 1,
      scale: 1.2,
      samples: 16,
    });
    gtao.updatePdMaterial({
      lumaPhi: 10,
      depthPhi: 2,
      normalPhi: 3,
      radius: 6,
      rings: 2,
      samples: 16,
    });
    gtao.blendIntensity = 0.9;
    gtao.enabled = !window.matchMedia("(pointer: coarse)").matches;
    composer.addPass(gtao);

    const outline = new OutlinePass(
      new THREE.Vector2(width, height),
      scene,
      camera,
    );
    outline.edgeStrength = 5;
    outline.edgeGlow = 0.6;
    outline.edgeThickness = 1.6;
    outline.visibleEdgeColor.set("#60a5fa");
    outline.hiddenEdgeColor.set("#1e3a5f");
    composer.addPass(outline);
    composer.addPass(new OutputPass());

    const grade = new ShaderPass({
      uniforms: {
        tDiffuse: { value: null },
        uAspect: { value: width / height },
      },
      vertexShader:
        "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float uAspect; varying vec2 vUv;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);
          float v = smoothstep(1.25, 0.35, length(d));
          c.rgb *= mix(0.55, 1.0, v);
          c.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
          gl_FragColor = c;
        }`,
    });
    composer.addPass(grade);

    const state = {
      explode: 0,
      explodeTarget: 0,
      layers: Object.fromEntries(LAYERS.map((l) => [l.id, true])),
      view: "real",
      xray: false,
      frame: false,
      aeroT: 0,
      aeroTarget: 0,
      hover: null,
      hoverInfo: null,
      pinned: null,
      categoryHover: null,
      spin: false,
    };

    const catMats = Object.fromEntries(
      Object.entries(CATEGORIES).map(([k, c]) => [
        k,
        new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(c.color).multiplyScalar(0.62),
          roughness: 0.5,
          metalness: 0,
          clearcoat: 0.35,
          clearcoatRoughness: 0.25,
          envMapIntensity: 0.6,
          side: THREE.DoubleSide,
        }),
      ]),
    );
    const ghostMat = new THREE.MeshPhysicalMaterial({
      color: 0xd0d0d0,
      roughness: 0.15,
      metalness: 0,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const hiCache = new Map();

    function highlighted(mat, color) {
      const k = mat.uuid + color;
      let h = hiCache.get(k);
      if (!h) {
        h = mat.clone();
        if (mat.onBeforeCompile) {
          h.onBeforeCompile = mat.onBeforeCompile;
          h.customProgramCacheKey = mat.customProgramCacheKey;
        }
        if (h.emissive) {
          h.emissive = new THREE.Color(color);
          h.emissiveIntensity =
            mat === ghostMat ? 0.6 : color === "#ffffff" ? 0.08 : 0.28;
        }
        if (mat === ghostMat) h.opacity = 0.35;
        hiCache.set(k, h);
      }
      return h;
    }

    function isGhost(p) {
      return (
        p.userData.xray &&
        (state.xray || (state.frame && p.userData.layer === "chassis"))
      );
    }

    let pendingFrames = 2;
    function requestRender(frames = 1) {
      pendingFrames = Math.max(pendingFrames, frames);
    }

    function refreshMaterials() {
      const hotInfo = new Set();
      if (state.hoverInfo) hotInfo.add(state.hoverInfo);
      if (state.pinned) hotInfo.add(state.pinned);
      for (const p of parts) {
        const info = PARTS[p.userData.infoId];
        const cat = info?.cat ?? "LTC";
        const ghost = isGhost(p);
        const hot =
          hotInfo.has(p.userData.infoId) ||
          (state.categoryHover && state.categoryHover === cat);
        p.traverse((o) => {
          if (!o.isMesh) return;
          let m = o.userData.baseMaterial;
          if (
            state.view === "category" &&
            !m.emissiveMap &&
            !(m.emissiveIntensity > 1)
          ) {
            m = catMats[cat];
          }
          if (ghost) m = ghostMat;
          if (hot) {
            m = highlighted(
              m,
              state.view === "category" || state.categoryHover
                ? CATEGORIES[cat].color
                : "#ffffff",
            );
          }
          o.material = m;
          o.castShadow = !ghost;
        });
      }
      const sel = [];
      for (const id of hotInfo) {
        for (const p of byInfo.get(id) ?? []) if (p.visible) sel.push(p);
      }
      if (state.categoryHover) {
        for (const p of parts) {
          if (PARTS[p.userData.infoId]?.cat === state.categoryHover && p.visible) {
            sel.push(p);
          }
        }
      }
      outline.selectedObjects = sel;
      outline.visibleEdgeColor.set(
        state.categoryHover ? CATEGORIES[state.categoryHover].color : "#60a5fa",
      );
      studio.floor.invalidate();
      renderer.shadowMap.needsUpdate = true;
      requestRender(2);
    }

    let camTween = null;
    const _cb = new THREE.Box3();
    const _pb = new THREE.Box3();
    const _eo = new THREE.Vector3();

    function explodeCentre(e, out) {
      _cb.makeEmpty();
      for (const p of parts) {
        const u = p.userData;
        if (!state.layers[u.layer]) continue;
        const d = u.delay * 0.5;
        const t = ease(THREE.MathUtils.clamp((e - d) / (1 - d), 0, 1));
        _cb.union(
          _pb.copy(u.bounds).translate(_eo.copy(u.explode).multiplyScalar(t)),
        );
      }
      _cb.getCenter(out);
      out.y += ease(Math.min(1, e * 1.6)) * 1.0;
      return out;
    }

    const _c0 = new THREE.Vector3();
    function explodeOffset(e) {
      return explodeCentre(e, new THREE.Vector3()).sub(explodeCentre(0, _c0));
    }

    function aspectScale() {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const a = w / h;
      return a < 1.3 ? Math.min(3.2, Math.max(1, 1.2 / a)) : 1;
    }

    function framed(pos, target) {
      const t = new THREE.Vector3(...target);
      return new THREE.Vector3(...pos)
        .sub(t)
        .multiplyScalar(aspectScale())
        .add(t)
        .toArray();
    }

    function pose({ pos, target }) {
      const off = explodeOffset(state.explode).toArray();
      const t = target.map((v, i) => v + off[i]);
      return [
        framed(
          pos.map((v, i) => v + off[i]),
          t,
        ),
        t,
      ];
    }

    function flyTo(pos, target, dur = 0.9, below = false) {
      if (below) controls.maxPolarAngle = Math.PI;
      const t0 = controls.target.clone();
      const t1 = new THREE.Vector3(...target);
      const o0 = camera.position.clone().sub(t0);
      const o1 = new THREE.Vector3(...pos).sub(t1);
      const d0 = o0.clone().normalize();
      const d1 = o1.clone().normalize();
      camTween = {
        t: 0,
        dur,
        below,
        t0,
        t1,
        d0,
        rot: new THREE.Quaternion().setFromUnitVectors(d0, d1),
        r0: o0.length(),
        r1: o1.length(),
      };
      requestRender(2);
    }

    function flyToPart(infoId) {
      const group = byInfo.get(infoId);
      if (!group || !group.length) return camera.position.clone();
      const b = new THREE.Box3();
      for (const p of group) b.expandByObject(p);
      const c = b.getCenter(new THREE.Vector3());
      const r = b.getSize(new THREE.Vector3()).length() * 0.5;
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (dir.y < 0.2) dir.y = 0.35;
      dir.normalize();
      const dist = THREE.MathUtils.clamp(r * 3.2 + 0.6, 1.4, 9);
      const camPos = c.clone().addScaledVector(dir, dist);
      flyTo(camPos.toArray(), c.toArray(), 0.85);
      return camPos;
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerInside = false;
    let pointerDirty = false;
    let downPos = null;

    function updatePointer(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function pick() {
      raycaster.setFromCamera(pointer, camera);
      const meshes = [];
      for (const p of parts) {
        if (!p.visible || isGhost(p)) continue;
        p.traverse((o) => o.isMesh && meshes.push(o));
      }
      const hits = raycaster.intersectObjects(meshes, false);
      if (!hits.length) return null;
      const part = reg.parts.get(hits[0].object.userData.partId);
      return part || null;
    }

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse") return;
      updatePointer(e);
      pointerInside = true;
      pointerDirty = true;
    };
    const onPointerLeave = () => {
      pointerInside = false;
      if (state.hover) {
        state.hover = null;
        state.hoverInfo = null;
        container.style.cursor = "grab";
        refreshMaterials();
        callbacksRef.current.onPartHover?.(null);
      }
    };
    const onPointerDown = (e) => {
      downPos = [e.clientX, e.clientY];
    };
    const onPointerUp = (e) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]);
      downPos = null;
      if (moved > 8) return;
      updatePointer(e);
      const part = pick();
      const id = part?.userData.infoId ?? null;
      callbacksRef.current.onPartSelect?.(id);
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const onControlsChange = () => {
      pointerDirty = true;
      requestRender();
    };
    controls.addEventListener("change", onControlsChange);

    const _f0 = new THREE.Vector3();
    const _f1 = new THREE.Vector3();
    function followExplode(from, to) {
      const shift = explodeCentre(to, _f1).sub(explodeCentre(from, _f0));
      controls.target.add(shift);
      camera.position.add(shift);
      if (camTween) {
        camTween.t0.add(shift);
        camTween.t1.add(shift);
      }
    }

    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let frame = 0;
    let lastSig = NaN;
    let rafId = 0;
    const MIN_FRAME_MS = 1000 / 61;
    let lastRenderAt = 0;

    function update(dt) {
      const k = 1 - Math.exp(-dt * 3.2);
      const prevExplode = state.explode;
      state.explode += (state.explodeTarget - state.explode) * k;
      if (Math.abs(state.explode - state.explodeTarget) < 1e-4) {
        state.explode = state.explodeTarget;
      }
      if (state.explode !== prevExplode) {
        followExplode(prevExplode, state.explode);
      }
      const lift = ease(Math.min(1, state.explode * 1.6)) * 1.0;
      car.position.y = lift - TYRE_SQUASH;
      dims.setOpacity(1 - Math.min(1, state.explode * 10));

      for (const p of parts) {
        const u = p.userData;
        const d = u.delay * 0.5;
        const t = ease(THREE.MathUtils.clamp((state.explode - d) / (1 - d), 0, 1));
        const want = state.layers[u.layer] ? 0 : 1;
        u.hideT += (want - u.hideT) * (1 - Math.exp(-dt * 7));
        if (Math.abs(u.hideT - want) < 0.002) u.hideT = want;
        const h = ease(u.hideT);
        const s = 1 - h * 0.999;
        p.visible = u.hideT < 0.995;
        tmp.copy(u.centre).multiplyScalar(1 - s);
        tmp.addScaledVector(u.explode, t);
        tmp.addScaledVector(u.hideDir, h * 0.5);
        p.position.copy(tmp);
        p.scale.copy(u.baseScale).multiplyScalar(s);
      }

      state.aeroT += (state.aeroTarget - state.aeroT) * (1 - Math.exp(-dt * 6));
      if (Math.abs(state.aeroT - state.aeroTarget) < 1e-4) {
        state.aeroT = state.aeroTarget;
      }
      const a = ease(state.aeroT);
      aero.frontWing.flapPivots.forEach(
        (pv, i) => (pv.rotation.z = a * aero.frontWing.flapAngles[i]),
      );
      aero.rearWing.flapPivots.forEach(
        (pv, i) => (pv.rotation.z = a * aero.rearWing.flapAngles[i]),
      );

      let sig = state.explode * 7.1 + state.aeroT * 3.3;
      for (const p of parts) sig += p.userData.hideT;
      if (sig !== lastSig) {
        lastSig = sig;
        studio.invalidate();
        renderer.shadowMap.needsUpdate = true;
        requestRender();
      }

      if (camTween) {
        camTween.t += dt / camTween.dur;
        const e = ease(Math.min(1, camTween.t));
        const { t0, t1, d0, rot, r0, r1 } = camTween;
        controls.target.lerpVectors(t0, t1, e);
        const dir = d0
          .clone()
          .applyQuaternion(new THREE.Quaternion().slerp(rot, e));
        camera.position
          .copy(controls.target)
          .addScaledVector(dir, THREE.MathUtils.lerp(r0, r1, e));
        if (camTween.t >= 1) {
          if (!camTween.below) controls.maxPolarAngle = MAX_POLAR;
          camTween = null;
        }
        requestRender();
      }
      controls.update();

      const below = camera.position.y < 0.02;
      if (below !== studio.underside) {
        studio.setUnderside(below);
        requestRender();
      }

      if (pointerInside && pointerDirty && !downPos && frame % 2 === 0) {
        pointerDirty = false;
        const part = pick();
        const info = part?.userData.infoId ?? null;
        if (part !== state.hover || info !== state.hoverInfo) {
          state.hover = part;
          state.hoverInfo = info;
          container.style.cursor = part ? "pointer" : "grab";
          refreshMaterials();
          callbacksRef.current.onPartHover?.(info);
        }
      } else if (!pointerInside && state.hover) {
        state.hover = null;
        state.hoverInfo = null;
        container.style.cursor = "grab";
        refreshMaterials();
        callbacksRef.current.onPartHover?.(null);
      }
      if (!pointerInside) pointerDirty = false;
    }

    function render() {
      studio.update([dims.group]);
      composer.render();
      labelRenderer.render(scene, camera);
    }

    function loop(now) {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, clock.getDelta());
      frame++;
      update(dt);
      if (pendingFrames > 0 && now - lastRenderAt >= MIN_FRAME_MS) {
        pendingFrames--;
        lastRenderAt = now;
        render();
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      labelRenderer.setSize(w, h);
      grade.uniforms.uAspect.value = w / h;
      studio.setSize(w, h);
      requestRender(2);
    });
    resizeObserver.observe(container);

    refreshMaterials();
    rafId = requestAnimationFrame(loop);

    engineRef.current = {
      state,
      car,
      M,
      dims,
      studio,
      controls,
      refreshMaterials,
      requestRender,
      flyToCam(name) {
        const cam = CAMS[name];
        if (cam) flyTo(...pose(cam), name === "exploded" ? 1.15 : 0.9, name === "under");
      },
      focusPart(infoId) {
        if (infoId) flyToPart(infoId);
      },
      exportGlb() {
        // Bake the shader livery uniform into vertex colors so GLTFExporter preserves the selected paint
        const originalColors = new Map();
        let liveryMat = null;
        car.traverse((o) => {
          if (o.isMesh && o.material?.userData?.livery) {
            liveryMat = o.material;
            const pos = o.geometry.attributes.position;
            const norm = o.geometry.attributes.normal;
            if (!pos || !norm) return;
            if (o.geometry.attributes.color) {
              originalColors.set(o, o.geometry.attributes.color);
            }
            const col = new THREE.Color(liveryColor || "#02a9fd");
            const colors = new Float32Array(pos.count * 3);
            for (let i = 0; i < pos.count; i++) {
              colors[i * 3] = col.r;
              colors[i * 3 + 1] = col.g;
              colors[i * 3 + 2] = col.b;
            }
            o.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
          }
        });
        const oldVc = liveryMat ? liveryMat.vertexColors : false;
        if (liveryMat) liveryMat.vertexColors = true;

        const exporter = new GLTFExporter();
        exporter.parse(
          car,
          (gltf) => {
            car.traverse((o) => {
              if (o.isMesh && o.material?.userData?.livery) {
                if (originalColors.has(o)) {
                  o.geometry.setAttribute("color", originalColors.get(o));
                } else {
                  o.geometry.deleteAttribute("color");
                }
              }
            });
            if (liveryMat) liveryMat.vertexColors = oldVc;

            const blob = new Blob([gltf], { type: "application/octet-stream" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "f1-2027-regulations-car.glb";
            link.click();
            URL.revokeObjectURL(link.href);
          },
          (err) => {
            if (liveryMat) liveryMat.vertexColors = oldVc;
            console.error("GLTF export error:", err);
          },
          { binary: true },
        );
      },
    };

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener("change", onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      composer.dispose();
      rt.dispose();
      studio.dispose();
      Object.values(catMats).forEach((m) => m.dispose());
      ghostMat.dispose();
      hiCache.forEach((m) => m.dispose());
      hiCache.clear();
      car.traverse((o) => {
        if (o.isMesh) {
          o.geometry?.dispose();
          if (o.userData.baseMaterial && !Array.isArray(o.userData.baseMaterial)) {
            o.userData.baseMaterial.dispose?.();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      labelsEl.innerHTML = "";
      engineRef.current = null;
    };
  }, []);

  // Sync reactive props to the Three.js engine
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.explodeTarget = explodeTarget;
    eng.requestRender(2);
  }, [explodeTarget]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || !layers) return;
    Object.assign(eng.state.layers, layers);
    eng.requestRender(2);
  }, [layers]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.view = viewMode;
    eng.state.xray = xray;
    eng.state.frame = frameGhost;
    eng.refreshMaterials();
  }, [viewMode, xray, frameGhost]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.aeroTarget = activeAero ? 1 : 0;
    eng.requestRender(2);
  }, [activeAero]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.dims.group.visible = showDims;
    eng.studio.floor.invalidate();
    eng.requestRender(2);
  }, [showDims]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.spin = autoRotate;
    eng.controls.autoRotate = autoRotate;
    eng.controls.autoRotateSpeed = 0.8;
    eng.requestRender(2);
  }, [autoRotate]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.M.compound.color.set(compoundColor);
    eng.studio.floor.invalidate();
    eng.requestRender(2);
  }, [compoundColor]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || !liveryColor) return;
    setLiveryColor(liveryColor);
    eng.studio.floor.invalidate();
    eng.requestRender(2);
  }, [liveryColor]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.pinned = selectedPartId;
    eng.refreshMaterials();
  }, [selectedPartId]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    if (hoveredPartId !== undefined) {
      eng.state.hoverInfo = hoveredPartId;
      eng.refreshMaterials();
    }
  }, [hoveredPartId]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.state.categoryHover = hoveredCategory;
    eng.refreshMaterials();
  }, [hoveredCategory]);

  useImperativeHandle(ref, () => ({
    flyToCam: (name) => engineRef.current?.flyToCam(name),
    focusPart: (id) => engineRef.current?.focusPart(id),
    exportGlb: () => engineRef.current?.exportGlb(),
  }));

  return (
    <div className="relative w-full h-full">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />
      <div
        ref={labelsRef}
        className="car2027-labels pointer-events-none absolute inset-0 overflow-hidden"
      />
    </div>
  );
});
