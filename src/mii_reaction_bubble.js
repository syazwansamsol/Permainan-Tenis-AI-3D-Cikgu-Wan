import * as THREE from 'three';
import { FACIAL_STATES } from './mii_facial_fx.js';

const _headWorldPos = new THREE.Vector3();
const _rootWorldPos = new THREE.Vector3();
const _headBox = new THREE.Box3();
const _meshBox = new THREE.Box3();
const _headCenter = new THREE.Vector3();
const _headSize = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _forwardVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _viewportVec4 = new THREE.Vector4();
const _scissorVec4 = new THREE.Vector4();

const MOOD_META = {
  [FACIAL_STATES.NEUTRAL]: {
    themeClass: 'mood-neutral',
    moodLabel: 'SEDIA SERVIS',
    emoji: '🎾',
    serveStanceSpeech: 'Fokus... Sedia untuk servis!',
    serveTossSpeech: 'Perhatikan bola di udara!',
    rallySpeech: 'Jaga posisi gelanggang!',
  },
  [FACIAL_STATES.FOCUSED_SQUINT]: {
    themeClass: 'mood-focused',
    moodLabel: 'FOKUS TINGGI',
    emoji: '👀',
    serveStanceSpeech: 'Sasaran dah dikunci!',
    serveTossSpeech: 'Tunggu puncak lambungan!',
    rallySpeech: 'Baca arah bola lawan!',
  },
  [FACIAL_STATES.EFFORT_SHOUT]: {
    themeClass: 'mood-effort',
    moodLabel: 'HAYUNAN PADU!',
    emoji: '🔥',
    serveStanceSpeech: 'Servis berkuasa tinggi!',
    serveTossSpeech: 'Haa! Servis Padu!!',
    rallySpeech: 'Ambik pukulan kencang ni!',
  },
  [FACIAL_STATES.WIDE_EYED_PANIC]: {
    themeClass: 'mood-panic',
    moodLabel: 'CEMAS! LAJU!',
    emoji: '💦',
    serveStanceSpeech: 'Jangan buat silap!',
    serveTossSpeech: 'Alamak, lambungan tinggi!',
    rallySpeech: 'Alamak! Lajunya bola ni!!',
  },
  [FACIAL_STATES.HAPPY_GRIN]: {
    themeClass: 'mood-happy',
    moodLabel: 'GEMBIRA! MATA!',
    emoji: '🤩',
    serveStanceSpeech: 'Senyum yakin sebelum servis!',
    serveTossSpeech: 'Servis terbaik Cikgu!',
    rallySpeech: 'Terbaik! Pukulan menjadi!',
    pointSpeech: 'Yay! Mata milik kita!! 🏆',
  },
  [FACIAL_STATES.SHOCKED_LOSS]: {
    themeClass: 'mood-shock',
    moodLabel: 'TERKEJUT!',
    emoji: '😱',
    serveStanceSpeech: 'Tarik nafas, cuba lagi!',
    serveTossSpeech: 'Aduh, kurang tepat!',
    rallySpeech: 'Aduh! Terlepas bola tu!',
    pointSpeech: 'Alamak! Terlepas mata... 😵',
  },
};

export class MiiReactionBubble3D {
  constructor(engine) {
    this.engine = engine;
    this.scene = engine.scene;
    this.renderer = engine.renderer;

    this.currentActor = null;
    this.lastSpeechText = '';
    this.lastThemeClass = '';
    this.orbitSwayPhase = 0;

    // Dedicated portrait camera with wider 34 deg FOV for full-head + upper-shoulder framing
    this.headCam = new THREE.PerspectiveCamera(34, 1, 0.08, 120);
    this.camPosSmooth = new THREE.Vector3(1.15, 1.48, 9.8);
    this.camLookSmooth = new THREE.Vector3(1.15, 1.46, 11.89);
    this.optimalDistSmooth = 1.92;
    this.cameraInitialized = false;

    // Studio key, fill & rim lights exclusively active during the 3D head portrait render pass
    this.portraitLightGroup = new THREE.Group();
    this.portraitLightGroup.name = 'MiiReactionPortraitLights';

    this.faceKeyLight = new THREE.DirectionalLight(0xfff8ef, 1.72);
    this.faceFillLight = new THREE.PointLight(0xdaf4ff, 1.25, 5.5);
    this.faceRimLight = new THREE.DirectionalLight(0xffea70, 0.98);

    this.portraitLightGroup.add(
      this.faceKeyLight,
      this.faceKeyLight.target,
      this.faceFillLight,
      this.faceRimLight,
      this.faceRimLight.target
    );
    this.portraitLightGroup.visible = false;
    this.scene.add(this.portraitLightGroup);

    this._bindDomElements();
  }

  _bindDomElements() {
    this.elCard = document.getElementById('mii-reaction-bubble-card');
    this.elViewportWrap = document.getElementById('reaction-3d-viewport-wrap');
    this.elCanvas = document.getElementById('mii-reaction-3d-canvas');
    this.ctx2d = this.elCanvas ? this.elCanvas.getContext('2d') : null;

    this.elSpeechCallout = document.getElementById('reaction-speech-callout');
    this.elEmojiBadge = document.getElementById('reaction-emoji-badge');
    this.elSpeechText = document.getElementById('reaction-speech-text');
    this.elCharName = document.getElementById('reaction-char-name');
    this.elMoodTag = document.getElementById('reaction-mood-tag');
  }

  _triggerSpeechPop() {
    if (!this.elSpeechCallout) return;
    this.elSpeechCallout.classList.remove('speech-pop');
    void this.elSpeechCallout.offsetWidth;
    this.elSpeechCallout.classList.add('speech-pop');
  }

  _resolveTargetActor() {
    const eng = this.engine;
    if (!eng || !eng.player || !eng.opponent) return null;

    // Prioritize the serving character so the user always sees the server's live 3D head reactions
    const serverRole = eng.score?.server === 'opponent' ? 'opponent' : 'player';
    return serverRole === 'opponent' ? eng.opponent : eng.player;
  }

  _measureHeadBounds(actor) {
    const headRoot = actor.parts?.head || actor.facialRig?.headNode || null;
    actor.root.updateMatrixWorld(true);

    _headBox.makeEmpty();
    if (headRoot) {
      headRoot.traverse((child) => {
        if (child.isMesh && child.visible && child.geometry) {
          if (!child.geometry.boundingBox) {
            child.geometry.computeBoundingBox();
          }
          if (child.geometry.boundingBox) {
            _meshBox.copy(child.geometry.boundingBox).applyMatrix4(child.matrixWorld);
            _headBox.union(_meshBox);
          }
        }
      });
    }

    if (!_headBox.isEmpty()) {
      _headBox.getCenter(_headCenter);
      _headBox.getSize(_headSize);
      // Shift look center slightly downward by ~0.025m so the full hair crown + chin + collar sit balanced in the circle
      _headCenter.y -= 0.022;
      const maxSpan = THREE.MathUtils.clamp(
        Math.max(_headSize.x, _headSize.y, _headSize.z),
        0.54,
        0.92
      );
      const frontDepthRadius = THREE.MathUtils.clamp(_headSize.z * 0.52, 0.24, 0.44);
      const halfFovRad = THREE.MathUtils.degToRad(this.headCam.fov * 0.5);
      // 1.65x margin ensures the entire 3D head (hair, ears, chin, collar) fits inside the circular mask with zero clipping
      const optimalDist =
        frontDepthRadius + (maxSpan * 0.5 * 1.65) / Math.tan(halfFovRad);
      return {
        center: _headCenter,
        optimalDist: THREE.MathUtils.clamp(optimalDist, 1.78, 2.35),
      };
    }

    // Fallback if head meshes haven't finished initializing
    const faceNode = actor.facialRig?.faceGroup || headRoot;
    if (faceNode) {
      faceNode.getWorldPosition(_headWorldPos);
    } else {
      actor.root.getWorldPosition(_headWorldPos);
      _headWorldPos.y += 1.46;
    }
    _headCenter.copy(_headWorldPos);
    return {
      center: _headCenter,
      optimalDist: 1.92,
    };
  }

  update(dt) {
    const actor = this._resolveTargetActor();
    if (!actor || !actor.root) return;

    if (this.currentActor !== actor) {
      this.currentActor = actor;
      this.cameraInitialized = false;
    }

    this.orbitSwayPhase += dt * 1.85;

    // Auto-optimize 3D head bounding box center & camera distance so full head is always visible
    const { center, optimalDist } = this._measureHeadBounds(actor);
    actor.root.getWorldPosition(_rootWorldPos);

    // Character's forward direction in world space (+Z in actor.root local space is their front face)
    const rootYaw = actor.root.rotation.y;
    const headYawOffset = actor.rig?.neckPivot ? actor.rig.neckPivot.rotation.y * 0.35 : 0;
    const totalFaceYaw = rootYaw + headYawOffset;

    _forwardVec.set(Math.sin(totalFaceYaw), 0, Math.cos(totalFaceYaw)).normalize();
    _rightVec.set(_forwardVec.z, 0, -_forwardVec.x).normalize();

    const expression = actor.facialRig?.state || FACIAL_STATES.NEUTRAL;
    const isSwinging = actor.swingTimer > 0;

    // Keep full head visible even during expressive shouts/swings
    const targetDist = isSwinging ? optimalDist * 0.96 : optimalDist;
    this.optimalDistSmooth = this.cameraInitialized
      ? THREE.MathUtils.lerp(this.optimalDistSmooth, targetDist, 1 - Math.exp(-8 * dt))
      : targetDist;

    const sideAngleOffset =
      Math.sin(this.orbitSwayPhase) * 0.06 + (actor.sideSign > 0 ? 0.12 : -0.12);
    const verticalOffset = 0.04;

    _camLookTarget.copy(center);

    _camTargetPos
      .copy(_camLookTarget)
      .addScaledVector(_forwardVec, this.optimalDistSmooth)
      .addScaledVector(_rightVec, sideAngleOffset);
    _camTargetPos.y = _camLookTarget.y + verticalOffset;

    if (!this.cameraInitialized) {
      this.camPosSmooth.copy(_camTargetPos);
      this.camLookSmooth.copy(_camLookTarget);
      this.cameraInitialized = true;
    } else {
      const alpha = 1 - Math.exp(-15 * dt);
      this.camPosSmooth.lerp(_camTargetPos, alpha);
      this.camLookSmooth.lerp(_camLookTarget, alpha);
    }

    this.headCam.position.copy(this.camPosSmooth);
    this.headCam.lookAt(this.camLookSmooth);
    this.headCam.updateMatrixWorld();

    // Position the studio portrait lights around the character's full head
    this.faceKeyLight.position
      .copy(this.camPosSmooth)
      .addScaledVector(_rightVec, 0.55)
      .add(new THREE.Vector3(0, 0.65, 0));
    this.faceKeyLight.target.position.copy(_camLookTarget);
    this.faceKeyLight.target.updateMatrixWorld();

    this.faceFillLight.position
      .copy(this.camPosSmooth)
      .addScaledVector(_rightVec, -0.55)
      .add(new THREE.Vector3(0, 0.2, 0));

    this.faceRimLight.position
      .copy(_camLookTarget)
      .addScaledVector(_forwardVec, -1.35)
      .add(new THREE.Vector3(0, 0.95, 0));
    this.faceRimLight.target.position.copy(_camLookTarget);
    this.faceRimLight.target.updateMatrixWorld();

    this._updateBubbleHudDom(actor, expression);
  }

  _updateBubbleHudDom(actor, expression) {
    const eng = this.engine;
    const isPlayer = actor.role === 'player';
    const meta = MOOD_META[expression] || MOOD_META[FACIAL_STATES.NEUTRAL];

    // Character Name
    const charName = isPlayer
      ? 'Cikgu Syazwan'
      : eng.isMultiplayer
      ? 'Pemain 2'
      : eng.matchConfig?.difficulty === 'pro'
      ? 'Juara Matt'
      : 'AI Kelab';

    if (this.elCharName && this.elCharName.textContent !== charName) {
      this.elCharName.textContent = charName;
    }

    // Mood Tag
    if (this.elMoodTag && this.elMoodTag.textContent !== meta.moodLabel) {
      this.elMoodTag.textContent = meta.moodLabel;
    }

    // Theme class on viewport wrap
    if (this.elViewportWrap && this.lastThemeClass !== meta.themeClass) {
      this.elViewportWrap.classList.remove(
        'mood-neutral',
        'mood-focused',
        'mood-effort',
        'mood-panic',
        'mood-happy',
        'mood-shock'
      );
      this.elViewportWrap.classList.add(meta.themeClass);
      this.lastThemeClass = meta.themeClass;
    }

    // Speech text based on phase + expression
    let speech = meta.rallySpeech;
    if (eng.phase === 'POINT_OVER' || eng.phase === 'MATCH_OVER') {
      speech = meta.pointSpeech || meta.rallySpeech;
    } else if (eng.phase === 'SERVE_TOSS') {
      speech = meta.serveTossSpeech;
    } else if (eng.phase === 'SERVE_STANCE') {
      speech = meta.serveStanceSpeech;
    }

    if (this.elEmojiBadge && this.elEmojiBadge.textContent !== meta.emoji) {
      this.elEmojiBadge.textContent = meta.emoji;
    }

    if (this.elSpeechText && speech && this.lastSpeechText !== speech) {
      this.elSpeechText.textContent = speech;
      this.lastSpeechText = speech;
      this._triggerSpeechPop();
    }
  }

  renderToBubbleCanvas() {
    if (!this.elCanvas || !this.ctx2d || !this.renderer || !this.currentActor) return;
    if (this.elCard && this.elCard.classList.contains('hidden')) return;

    const mainCanvas = this.renderer.domElement;
    if (!mainCanvas || mainCanvas.width < 64 || mainCanvas.height < 64) return;

    const dpr = this.renderer.getPixelRatio ? this.renderer.getPixelRatio() : 1;
    const cssRenderSize = Math.min(260, window.innerWidth, window.innerHeight);
    const devRenderSize = Math.round(cssRenderSize * dpr);

    // Save current renderer state
    const prevScissorTest = this.renderer.getScissorTest();
    this.renderer.getViewport(_viewportVec4);
    this.renderer.getScissor(_scissorVec4);

    // Enable portrait lighting rig for bright, expressive facial features
    this.portraitLightGroup.visible = true;

    // Render 3D full-head portrait into bottom-left square of WebGL framebuffer
    this.renderer.setViewport(0, 0, cssRenderSize, cssRenderSize);
    this.renderer.setScissor(0, 0, cssRenderSize, cssRenderSize);
    this.renderer.setScissorTest(true);
    this.renderer.render(this.scene, this.headCam);

    // Copy rendered 3D portrait into our left-side circular HUD canvas
    const outW = this.elCanvas.width;
    const outH = this.elCanvas.height;
    const sx = 0;
    const sy = Math.max(0, mainCanvas.height - devRenderSize);

    this.ctx2d.clearRect(0, 0, outW, outH);
    this.ctx2d.drawImage(
      mainCanvas,
      sx,
      sy,
      devRenderSize,
      devRenderSize,
      0,
      0,
      outW,
      outH
    );

    // Restore portrait lights & renderer viewport before main stadium render
    this.portraitLightGroup.visible = false;
    this.renderer.setScissorTest(prevScissorTest);
    this.renderer.setViewport(_viewportVec4);
    this.renderer.setScissor(_scissorVec4);
  }
}
export default MiiReactionBubble3D;
