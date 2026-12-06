import * as THREE from 'three';

export class StadiumLEDBillboard {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.group = new THREE.Group();
    this.group.name = 'StadiumLEDBillboards';

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 320;
    this.ctx = this.canvas.getContext('2d');

    this.gridPatternCanvas = this._createLEDGridPattern();

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    const maxAniso =
      renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy
        ? renderer.capabilities.getMaxAnisotropy()
        : 8;
    this.texture.anisotropy = maxAniso;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.state = {
      p1Name: 'CIKGU SYAZWAN',
      p2Name: 'AI KELAB',
      p1PointsText: '00',
      p2PointsText: '00',
      deuceLabel: null,
      p1Games: 0,
      p2Games: 0,
      gamesToWin: 2,
      server: 'player',
      headline: 'SEDIA MULA',
      subHeadline: 'GELANGGANG SYAZWAN SAMSOL',
      speedKmh: 0,
      rallyCount: 0,
      shotType: 'TOPSPIN',
      flashTimer: 0,
      pulsePhase: 0,
    };

    this.bezelLights = [];
    this._buildBillboardStructures();
    this.scene.add(this.group);
    this.renderLEDCanvas();
  }

  _createLEDGridPattern() {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 8;
    pCanvas.height = 8;
    const pCtx = pCanvas.getContext('2d');
    pCtx.clearRect(0, 0, 8, 8);
    pCtx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    pCtx.fillRect(0, 0, 8, 1.5);
    pCtx.fillRect(0, 0, 1.5, 8);
    return pCanvas;
  }

  _buildSingleBillboardUnit({ width = 8.4, height = 2.55, pillarHeight = 3.6 } = {}) {
    const unit = new THREE.Group();

    const cabinetMat = new THREE.MeshStandardMaterial({
      color: 0x101822,
      roughness: 0.42,
      metalness: 0.68,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x1e3248,
      roughness: 0.28,
      metalness: 0.82,
    });
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x263544,
      roughness: 0.48,
      metalness: 0.72,
    });
    const goldAccentMat = new THREE.MeshBasicMaterial({
      color: 0xffea28,
      fog: false,
    });
    const screenMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      side: THREE.FrontSide,
      fog: false,
    });

    // 1. Primary Silhouette: Main LED Cabinet Housing
    const cabinetGeo = new THREE.BoxGeometry(width + 0.36, height + 0.32, 0.42);
    const cabinetMesh = new THREE.Mesh(cabinetGeo, cabinetMat);
    cabinetMesh.castShadow = true;
    cabinetMesh.receiveShadow = true;
    unit.add(cabinetMesh);

    // 2. Outer Metallic Bezel Frame (Top, Bottom, Left, Right)
    const topBarGeo = new THREE.BoxGeometry(width + 0.46, 0.14, 0.52);
    const topBar = new THREE.Mesh(topBarGeo, trimMat);
    topBar.position.set(0, height * 0.5 + 0.12, 0.03);
    unit.add(topBar);

    const botBar = new THREE.Mesh(topBarGeo, trimMat);
    botBar.position.set(0, -height * 0.5 - 0.12, 0.03);
    unit.add(botBar);

    const sideBarGeo = new THREE.BoxGeometry(0.16, height + 0.38, 0.52);
    const leftBar = new THREE.Mesh(sideBarGeo, trimMat);
    leftBar.position.set(-width * 0.5 - 0.14, 0, 0.03);
    unit.add(leftBar);

    const rightBar = new THREE.Mesh(sideBarGeo, trimMat);
    rightBar.position.set(width * 0.5 + 0.14, 0, 0.03);
    unit.add(rightBar);

    // 3. Top Sun Visor / Rain Hood
    const hoodGeo = new THREE.BoxGeometry(width + 0.52, 0.08, 0.68);
    const hood = new THREE.Mesh(hoodGeo, cabinetMat);
    hood.position.set(0, height * 0.5 + 0.21, 0.16);
    hood.rotation.x = 0.14;
    unit.add(hood);

    // 4. Glowing LED Gold Trim Strips (Top & Bottom)
    const stripGeo = new THREE.BoxGeometry(width + 0.1, 0.045, 0.04);
    const topStrip = new THREE.Mesh(stripGeo, goldAccentMat);
    topStrip.position.set(0, height * 0.5 + 0.04, 0.24);
    unit.add(topStrip);

    const botStrip = new THREE.Mesh(stripGeo, goldAccentMat);
    botStrip.position.set(0, -height * 0.5 - 0.04, 0.24);
    unit.add(botStrip);

    // 5. High-Brightness Front LED Matrix Screen
    const screenGeo = new THREE.PlaneGeometry(width, height);
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0, 0.225);
    unit.add(screenMesh);

    // Back-side LED Screen so spectators behind or aerial cameras also see the score
    const backScreenMesh = new THREE.Mesh(screenGeo, screenMat);
    backScreenMesh.position.set(0, 0, -0.225);
    backScreenMesh.rotation.y = Math.PI;
    unit.add(backScreenMesh);

    // 6. Secondary Read: Twin Steel Support Pillars & Footing Pads
    const pillarSpacing = width * 0.34;
    const pillarGeo = new THREE.CylinderGeometry(0.14, 0.17, pillarHeight, 14);
    const padGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.18, 16);

    [-pillarSpacing, pillarSpacing].forEach((px) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(px, -height * 0.5 - pillarHeight * 0.5 + 0.1, -0.06);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      unit.add(pillar);

      const pad = new THREE.Mesh(padGeo, trimMat);
      pad.position.set(px, -height * 0.5 - pillarHeight + 0.18, -0.06);
      unit.add(pad);
    });

    // Horizontal Crossbar Truss between pillars
    const trussGeo = new THREE.CylinderGeometry(0.07, 0.07, pillarSpacing * 2, 10);
    trussGeo.rotateZ(Math.PI * 0.5);
    const truss = new THREE.Mesh(trussGeo, pillarMat);
    truss.position.set(0, -height * 0.5 - 0.55, -0.06);
    unit.add(truss);

    // 7. Accent Details: 4 Top Stadium Beacon Pods
    const podHousingGeo = new THREE.BoxGeometry(0.42, 0.22, 0.26);
    const podLensGeo = new THREE.PlaneGeometry(0.34, 0.14);
    const lensMat = new THREE.MeshBasicMaterial({
      color: 0x8ae8ff,
      fog: false,
    });
    this.bezelLights.push(lensMat);

    [-0.36, -0.12, 0.12, 0.36].forEach((ratio) => {
      const lx = width * ratio;
      const pod = new THREE.Mesh(podHousingGeo, trimMat);
      pod.position.set(lx, height * 0.5 + 0.32, 0.04);
      unit.add(pod);

      const lens = new THREE.Mesh(podLensGeo, lensMat);
      lens.position.set(lx, height * 0.5 + 0.32, 0.175);
      unit.add(lens);
    });

    return unit;
  }

  _buildBillboardStructures() {
    // 1. Main North Center Stadium Jumbotron (directly behind Opponent, facing Player 1 camera & bleachers)
    const northCenter = this._buildSingleBillboardUnit({
      width: 8.6,
      height: 2.55,
      pillarHeight: 3.55,
    });
    northCenter.position.set(0, 3.45, -19.25);
    northCenter.rotation.x = 0.06;
    this.group.add(northCenter);

    // 2. North-West Angled Corner LED Billboard (facing East bleachers & court)
    const northWest = this._buildSingleBillboardUnit({
      width: 6.2,
      height: 1.95,
      pillarHeight: 3.1,
    });
    northWest.position.set(-10.6, 3.05, -17.35);
    northWest.rotation.y = 0.48;
    northWest.rotation.x = 0.05;
    this.group.add(northWest);

    // 3. North-East Angled Corner LED Billboard (facing West bleachers & court)
    const northEast = this._buildSingleBillboardUnit({
      width: 6.2,
      height: 1.95,
      pillarHeight: 3.1,
    });
    northEast.position.set(10.6, 3.05, -17.35);
    northEast.rotation.y = -0.48;
    northEast.rotation.x = 0.05;
    this.group.add(northEast);

    // 4. South Center Stadium Jumbotron (behind Player 1, facing North bleachers & Player 2 / Aerial cameras)
    const southCenter = this._buildSingleBillboardUnit({
      width: 8.6,
      height: 2.55,
      pillarHeight: 3.55,
    });
    southCenter.position.set(0, 3.45, 19.25);
    southCenter.rotation.y = Math.PI;
    southCenter.rotation.x = -0.06;
    southCenter.visible = false;
    this.southCenter = southCenter;
    this.group.add(southCenter);
  }

  updateScore({
    p1Name,
    p2Name,
    p1PointsText = '00',
    p2PointsText = '00',
    deuceLabel = null,
    p1Games = 0,
    p2Games = 0,
    gamesToWin = 2,
    server = 'player',
  } = {}) {
    if (p1Name) this.state.p1Name = String(p1Name).toUpperCase();
    if (p2Name) this.state.p2Name = String(p2Name).toUpperCase();
    this.state.p1PointsText = String(p1PointsText);
    this.state.p2PointsText = String(p2PointsText);
    this.state.deuceLabel = deuceLabel ? String(deuceLabel).toUpperCase() : null;
    this.state.p1Games = Number(p1Games || 0);
    this.state.p2Games = Number(p2Games || 0);
    this.state.gamesToWin = Number(gamesToWin || 2);
    this.state.server = server === 'opponent' ? 'opponent' : 'player';
    this.renderLEDCanvas();
  }

  triggerCallout({
    headline = '',
    subHeadline = '',
    speedKmh = null,
    rallyCount = null,
    shotType = null,
    flash = true,
  } = {}) {
    if (headline) this.state.headline = String(headline).toUpperCase();
    if (subHeadline !== undefined) {
      this.state.subHeadline = String(subHeadline || '').toUpperCase();
    }
    if (typeof speedKmh === 'number' && speedKmh > 0) {
      this.state.speedKmh = Math.round(speedKmh);
    }
    if (typeof rallyCount === 'number' && rallyCount >= 0) {
      this.state.rallyCount = rallyCount;
    }
    if (shotType) {
      this.state.shotType = String(shotType).toUpperCase();
    }
    if (flash) {
      this.state.flashTimer = 1.1;
    }
    this.renderLEDCanvas();
  }

  update(dt, camera = null) {
    if (this.southCenter && camera && camera.position) {
      this.southCenter.visible = camera.position.z < 4.5;
    }
    this.state.pulsePhase += dt * 4.5;
    if (this.state.flashTimer > 0) {
      this.state.flashTimer = Math.max(0, this.state.flashTimer - dt);
      const flashOn = Math.sin(this.state.pulsePhase * 4.0) > 0;
      this.bezelLights.forEach((mat) => {
        mat.color.setHex(flashOn ? 0xffea28 : 0x38d6ff);
      });
      this.renderLEDCanvas();
    } else {
      this.bezelLights.forEach((mat) => {
        mat.color.setHex(0x7be0ff);
      });
    }
  }

  renderLEDCanvas() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const s = this.state;

    // 1. Deep Stadium LED Matrix Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#07111c');
    bgGrad.addColorStop(0.5, '#0b1929');
    bgGrad.addColorStop(1, '#050d16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Top Header Banner Bar
    const hdrGrad = ctx.createLinearGradient(0, 0, W, 0);
    hdrGrad.addColorStop(0, '#0e3b22');
    hdrGrad.addColorStop(0.5, '#165b34');
    hdrGrad.addColorStop(1, '#0e3b22');
    ctx.fillStyle = hdrGrad;
    ctx.fillRect(0, 0, W, 54);

    ctx.fillStyle = '#ffea28';
    ctx.fillRect(0, 52, W, 3);

    // Live pulsing dot + Stadium Name
    ctx.fillStyle = '#4eff7a';
    ctx.beginPath();
    ctx.arc(28, 27, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '900 23px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('GELANGGANG SYAZWAN SAMSOL', 46, 28);

    // Right Header Credit
    ctx.font = '800 17px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffea28';
    ctx.fillText('PAPAN SKOR LED • CIKGU SYAZWAN SAMSOL', W - 22, 28);

    // 3. Left/Center Scoreboard Table (x: 16..630, y: 66..304)
    const tableX = 16;
    const tableY = 66;
    const tableW = 618;
    const tableH = 238;

    ctx.fillStyle = 'rgba(8, 20, 34, 0.92)';
    ctx.strokeStyle = '#2998f2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(tableX, tableY, tableW, tableH, 14);
    ctx.fill();
    ctx.stroke();

    // Column Header Strip
    ctx.font = '900 16px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#8ecbff';
    ctx.textAlign = 'left';
    ctx.fillText('PEMAIN / PASUKAN', tableX + 24, tableY + 24);
    ctx.textAlign = 'center';
    ctx.fillText('SERVIS', tableX + 350, tableY + 24);
    ctx.fillText('SET', tableX + 445, tableY + 24);
    ctx.fillText('MATA SEMASA', tableX + 552, tableY + 24);

    ctx.fillStyle = 'rgba(120, 190, 255, 0.28)';
    ctx.fillRect(tableX + 12, tableY + 40, tableW - 24, 2);

    // Helper to draw each player row
    const drawRow = (rowIdx, name, teamColor, isServing, games, pointsText, isWinnerLead) => {
      const ry = tableY + 48 + rowIdx * 92;
      const rh = 82;

      // Row card background
      ctx.fillStyle =
        rowIdx === 0 ? 'rgba(240, 68, 46, 0.14)' : 'rgba(56, 122, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(tableX + 12, ry, tableW - 24, rh, 10);
      ctx.fill();

      // Team Color Bar
      ctx.fillStyle = teamColor;
      ctx.beginPath();
      ctx.roundRect(tableX + 12, ry, 10, rh, [10, 0, 0, 10]);
      ctx.fill();

      // Player Name
      ctx.font = '900 30px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(name, tableX + 34, ry + rh * 0.5 + 2);

      // Serve Indicator LED
      if (isServing) {
        ctx.fillStyle = '#ffea28';
        ctx.beginPath();
        ctx.arc(tableX + 350, ry + rh * 0.5, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#182200';
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.beginPath();
        ctx.arc(tableX + 350, ry + rh * 0.5, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Games / Set Box
      ctx.fillStyle = '#071320';
      ctx.strokeStyle = 'rgba(130, 205, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tableX + 412, ry + 10, 66, rh - 20, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 42px "Rounded Mplus 1c", "Trebuchet MS", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5ee6ff';
      ctx.fillText(String(games), tableX + 445, ry + rh * 0.5 + 3);

      // Current Points Box (Big Glowing LED Digits)
      ctx.fillStyle = isWinnerLead ? 'rgba(255, 234, 40, 0.18)' : '#071320';
      ctx.strokeStyle = isWinnerLead ? '#ffea28' : 'rgba(255, 234, 40, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(tableX + 494, ry + 8, 114, rh - 16, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 48px "Rounded Mplus 1c", "Trebuchet MS", monospace';
      ctx.fillStyle = '#ffea28';
      ctx.fillText(pointsText, tableX + 551, ry + rh * 0.5 + 4);
    };

    const p1Pts = s.deuceLabel === 'DEUCE' ? '40' : s.p1PointsText;
    const p2Pts = s.deuceLabel === 'DEUCE' ? '40' : s.p2PointsText;

    drawRow(
      0,
      s.p1Name,
      '#ff5238',
      s.server === 'player',
      s.p1Games,
      p1Pts,
      s.p1PointsText === 'Ad'
    );
    drawRow(
      1,
      s.p2Name,
      '#3b82f6',
      s.server === 'opponent',
      s.p2Games,
      p2Pts,
      s.p2PointsText === 'Ad'
    );

    // 4. Right Telemetry & Live Callout Panel (x: 648..1008, y: 66..304)
    const panelX = 648;
    const panelY = 66;
    const panelW = 360;
    const panelH = 238;

    const isFlashing = s.flashTimer > 0 && Math.sin(s.pulsePhase * 4.0) > 0;
    ctx.fillStyle = isFlashing ? 'rgba(42, 34, 6, 0.95)' : 'rgba(8, 20, 34, 0.92)';
    ctx.strokeStyle = isFlashing ? '#ffea28' : '#2998f2';
    ctx.lineWidth = isFlashing ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(panelX, panelY, panelW, panelH, 14);
    ctx.fill();
    ctx.stroke();

    // Panel Header
    ctx.font = '900 15px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7be0ff';
    ctx.fillText('STATUS & KELAJUAN PUKULAN', panelX + panelW * 0.5, panelY + 24);

    ctx.fillStyle = 'rgba(120, 190, 255, 0.25)';
    ctx.fillRect(panelX + 16, panelY + 38, panelW - 32, 2);

    // Live Callout Headline
    const headlineText = s.deuceLabel || s.headline || 'PERLAWANAN LANGSUNG';
    ctx.font =
      headlineText.length > 14
        ? '900 28px "Rounded Mplus 1c", "Trebuchet MS", sans-serif'
        : '900 36px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffea28';
    ctx.fillText(headlineText, panelX + panelW * 0.5, panelY + 82);

    if (s.subHeadline) {
      ctx.font = '800 19px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(s.subHeadline, panelX + panelW * 0.5, panelY + 118);
    }

    // Bottom Telemetry Pills (Ball Speed & Rally Count)
    const statY = panelY + 146;
    const statW = (panelW - 36) * 0.5;
    const statH = 76;

    // Speed Box
    ctx.fillStyle = '#06111c';
    ctx.strokeStyle = 'rgba(94, 230, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(panelX + 12, statY, statW, statH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 13px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#8ecbff';
    ctx.fillText('KELAJUAN BOLA', panelX + 12 + statW * 0.5, statY + 20);

    ctx.font = '900 28px "Rounded Mplus 1c", "Trebuchet MS", monospace';
    ctx.fillStyle = '#4eff7a';
    ctx.fillText(
      s.speedKmh > 0 ? `${s.speedKmh} KM/J` : 'SEDIA',
      panelX + 12 + statW * 0.5,
      statY + 52
    );

    // Rally Box
    const rx2 = panelX + 24 + statW;
    ctx.fillStyle = '#06111c';
    ctx.strokeStyle = 'rgba(255, 234, 40, 0.45)';
    ctx.beginPath();
    ctx.roundRect(rx2, statY, statW, statH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 13px "Rounded Mplus 1c", "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#8ecbff';
    ctx.fillText('KIRAAN RALI', rx2 + statW * 0.5, statY + 20);

    ctx.font = '900 28px "Rounded Mplus 1c", "Trebuchet MS", monospace';
    ctx.fillStyle = '#ffea28';
    ctx.fillText(
      `${s.rallyCount} PUKULAN`,
      rx2 + statW * 0.5,
      statY + 52
    );

    // 5. Subtle LED Pixel Scanline / Dot Matrix Overlay
    if (this.gridPatternCanvas) {
      const pattern = ctx.createPattern(this.gridPatternCanvas, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, W, H);
      }
    }

    this.texture.needsUpdate = true;
  }
}
