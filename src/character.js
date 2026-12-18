/**
 * Richly Detailed 2.5D Editorial Executive Cast & Props (src/character.js)
 *
 * Original Characters built for high-life, non-repetitive boardroom strategy acting:
 * - Julian (Protagonist — Quiet Strategist): Warm espresso-camel wool blazer with horn buttons &
 *   handkerchief seam over charcoal cashmere mock-neck, leather-strap gold-bezel dress watch,
 *   textured dark side-part hair, perceptive dark eyes that watch everything while looking unassuming.
 * - Victor (Rival — Arrogant Loudmouth): Sharp navy-slate chalk-pinstripe power suit, crisp white
 *   collar, burgundy silk tie with gold tie bar, gold cufflinks, expansive boastful gestures & smirks.
 * - Boardroom Associates (execA, execB): Secondary executives in tailored knitwear/suits.
 */
import { clamp, drawRoundedRect, hexToRgba, resetShadow, solveTwoBoneIK } from './math.js';

const PALETTES = {
  julian: {
    skinLight: '#eac4a8',
    skinMid: '#d8a686',
    skinShadow: '#b37e5f',
    hairDark: '#191412',
    hairMid: '#2c221e',
    hairHighlight: '#4b3a33',
    jacketLight: '#544336',
    jacketMid: '#3d3026',
    jacketDark: '#271e17',
    lapel: '#32271f',
    innerShirt: '#1c1e24', // Charcoal cashmere mock-neck
    pantsDark: '#17191e',
    pantsLight: '#21242c',
    shoe: '#231914',
    watchBand: '#3b2618',
    watchCase: '#f6c453',
  },
  victor: {
    skinLight: '#e5baa0',
    skinMid: '#d19e80',
    skinShadow: '#a97559',
    hairDark: '#13151a',
    hairMid: '#222630',
    hairHighlight: '#3a4152',
    jacketLight: '#2c3548',
    jacketMid: '#1f2635',
    jacketDark: '#131823',
    lapel: '#181e2b',
    innerShirt: '#eef2f6', // Crisp white dress shirt + burgundy tie
    tieMain: '#881337',
    tieDark: '#4c0519',
    pantsDark: '#121620',
    pantsLight: '#1a202e',
    shoe: '#0f1116',
    watchBand: '#94a3b8',
    watchCase: '#f6c453',
  },
  execA: {
    skinLight: '#d49d7b',
    skinMid: '#be8360',
    skinShadow: '#966041',
    hairDark: '#171210',
    hairMid: '#28201d',
    hairHighlight: '#3e322d',
    jacketLight: '#3b4340',
    jacketMid: '#2b312f',
    jacketDark: '#1c201f',
    lapel: '#242a28',
    innerShirt: '#dfd7cb',
    pantsDark: '#181b20',
    pantsLight: '#21252c',
    shoe: '#171513',
  },
  execB: {
    skinLight: '#edd0ba',
    skinMid: '#dab296',
    skinShadow: '#b3866a',
    hairDark: '#362319',
    hairMid: '#4f3425',
    hairHighlight: '#6b4734',
    jacketLight: '#493c4a',
    jacketMid: '#362b37',
    jacketDark: '#231b24',
    lapel: '#2c232d',
    innerShirt: '#eae2d8',
    pantsDark: '#181a20',
    pantsLight: '#22252d',
    shoe: '#1a1716',
  },
};

export function drawExecutiveCharacter(ctx, opts = {}) {
  const {
    role = 'julian',
    x = 540,
    y = 1240, // hip anchor Y
    scale = 1.0,
    time = 0,
    // Progressive non-repetitive acting controls:
    headTurn = 0, // -1 (left) .. 0 (front) .. +1 (right)
    headTilt = 0, // radians (+ tilts ear down, - lifts chin arrogantly)
    chinLift = 0, // -1 (modest downward) .. +1 (arrogant chin-up)
    torsoLean = 0, // horizontal lean in px
    shoulderShrug = 0, // 0..1 (modest unassuming shrug OR puffed chest)
    chestPuff = 0, // 0..1 (Victor's inflated ego expansion!)
    breathDepth = 1.0,
    gazeX = 0,
    gazeY = 0,
    lidOpen = 1.0,
    expression = 'calm', // 'unassuming' | 'razorObserver' | 'quietSmile' | 'arrogantSmirk' | 'boasting' | 'dismissive' | 'exposedShock'
    pose = 'standing', // 'standing' | 'seated' | 'walking' | 'leanBack'
    walkCycle = null,
    seatDir = 1,
    showLegs = true,
    viewerLeftHand = null,
    viewerRightHand = null,
    leftHandPose = 'relaxed', // 'relaxed' | 'open' | 'point' | 'shrugPalm' | 'penHold' | 'chinTouch'
    rightHandPose = 'relaxed',
    leftProp = null, // 'closedNotebook' | 'openBlueprint' | 'fountainPen' | 'crystalGlass' | 'goldPawn' | 'goldKing'
    rightProp = null,
    rimColor = '#f6c453',
    rimAlpha = 0.32,
    rimSide = 1,
  } = opts;

  const pal = PALETTES[role] || PALETTES.julian;
  const seed = role === 'julian' ? 0.6 : role === 'victor' ? 2.3 : 3.9;

  // Organic breath curve
  const breathWave = Math.sin(time * 1.75 + seed) * 0.65 + Math.sin(time * 0.88 + seed) * 0.35;
  const breathY = breathWave * 3.0 * breathDepth * scale;

  // Aperiodic natural blink
  const bPhase = (time + seed * 1.45) % 5.1;
  const autoBlink =
    bPhase > 4.88 && bPhase < 5.04 ? Math.sin(((bPhase - 4.88) / 0.16) * Math.PI) : 0;
  const effectiveLid = clamp(lidOpen * (1 - autoBlink * 0.95), 0.03, 1.3);

  const walkBob =
    pose === 'walking' && walkCycle !== null ? Math.abs(Math.sin(walkCycle)) * -10 * scale : 0;

  const hipX = x;
  const hipY = y + walkBob;
  const chestX = x + torsoLean * scale;
  const chestY = hipY - 228 * scale + breathY - shoulderShrug * 10 * scale;
  const neckBaseY = chestY - 24 * scale + shoulderShrug * 5 * scale;
  const headX = chestX + headTurn * 10 * scale + torsoLean * 0.18 * scale;
  const headY = neckBaseY - 88 * scale - chinLift * 7 * scale;

  ctx.save();

  // 1. Tailored Trousers & Dress Shoes
  if (showLegs) {
    drawTailoredLegs(ctx, {
      pal,
      hipX,
      hipY,
      scale,
      pose,
      walkCycle: walkCycle ?? time * 4.4,
      seatDir,
    });
  }

  // 2. Back hair volume for female associate execB
  if (role === 'execB') {
    ctx.save();
    ctx.translate(headX - headTurn * 6 * scale, headY + 18 * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = pal.hairDark;
    ctx.beginPath();
    ctx.moveTo(-64, -14);
    ctx.bezierCurveTo(-80, 32, -74, 84, -48, 100);
    ctx.quadraticCurveTo(0, 110, 48, 100);
    ctx.bezierCurveTo(74, 84, 80, 32, 64, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Blazer / Pinstripe Suit Torso, Cashmere Turtleneck or Tie & Gold Tie Bar
  drawSuitTorso(ctx, {
    role,
    pal,
    hipX,
    hipY,
    chestX,
    chestY,
    scale,
    headTurn,
    shoulderShrug,
    chestPuff,
    rimColor,
    rimAlpha,
    rimSide,
  });

  // 4. Grounded Neck & Expressive Face
  drawHeadAndExpressions(ctx, {
    role,
    pal,
    chestX,
    neckBaseY,
    headX,
    headY,
    scale,
    time,
    headTurn,
    headTilt,
    chinLift,
    gazeX,
    gazeY,
    effectiveLid,
    expression,
    rimColor,
    rimAlpha,
    rimSide,
  });

  // 5. Articulated 2-Bone IK Arms, Cuffs, Dress Watch / Cufflinks & Props
  const shoulderSpan = (66 + chestPuff * 11) * scale;
  const sLeftX = chestX - shoulderSpan + headTurn * 5 * scale;
  const sRightX = chestX + shoulderSpan + headTurn * 5 * scale;
  const sY = chestY - 9 * scale - shoulderShrug * 9 * scale;

  let defLeft = { x: chestX - 86 * scale, y: hipY + 12 * scale };
  let defRight = { x: chestX + 86 * scale, y: hipY + 14 * scale };

  if (pose === 'walking' && walkCycle !== null) {
    const sw = Math.sin(walkCycle);
    defLeft = { x: chestX - 42 * scale - sw * 46 * scale, y: hipY + 8 * scale - Math.abs(sw) * 10 * scale };
    defRight = { x: chestX + 42 * scale + sw * 46 * scale, y: hipY + 8 * scale - Math.abs(sw) * 10 * scale };
  } else if (pose === 'seated' || pose === 'leanBack') {
    defLeft = { x: chestX - 58 * scale + seatDir * 24 * scale, y: hipY - 24 * scale };
    defRight = { x: chestX + 62 * scale + seatDir * 26 * scale, y: hipY - 24 * scale };
  }

  const tL = viewerLeftHand || defLeft;
  const tR = viewerRightHand || defRight;

  const arms = [
    {
      side: 'left',
      sx: sLeftX,
      sy: sY,
      tx: tL.x,
      ty: tL.y,
      outwardSign: -1,
      handPose: leftHandPose,
      prop: leftProp,
      hasWatch: role === 'julian',
    },
    {
      side: 'right',
      sx: sRightX,
      sy: sY,
      tx: tR.x,
      ty: tR.y,
      outwardSign: 1,
      handPose: rightHandPose,
      prop: rightProp,
      hasWatch: false,
    },
  ];
  const ordered = headTurn >= 0 ? arms : [arms[1], arms[0]];

  for (const arm of ordered) {
    drawSuitArm(ctx, { ...arm, role, pal, scale, time });
  }

  ctx.restore();
}

function drawTailoredLegs(ctx, { pal, hipX, hipY, scale, pose, walkCycle, seatDir }) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const legLen = 252;
  const legW = 42;

  if (pose === 'seated' || pose === 'leanBack') {
    for (const i of [-1, 1]) {
      const col = i === -1 ? pal.pantsDark : pal.pantsLight;
      const ox = i * 16;
      const stretch = pose === 'leanBack' ? 136 : 118; // Arrogant sprawled leg reach on leanBack!
      const kneeX = ox + seatDir * stretch;
      const kneeY = 18 + i * 4;
      const ankleX = kneeX + seatDir * (pose === 'leanBack' ? 28 : 10);
      const ankleY = legLen * 0.84;

      ctx.strokeStyle = col;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ox, 12);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      drawDressShoe(ctx, ankleX, ankleY + 8, seatDir, pal.shoe);
    }
  } else if (pose === 'walking') {
    for (const i of [-1, 1]) {
      const phase = walkCycle + (i === -1 ? Math.PI : 0);
      const stride = Math.sin(phase);
      const lift = Math.max(0, -Math.cos(phase));
      const col = i === -1 ? pal.pantsDark : pal.pantsLight;

      const hipOffX = i * 14;
      const kneeX = hipOffX + stride * 45 + lift * 16;
      const kneeY = legLen * 0.48 - lift * 20;
      const ankleX = hipOffX + stride * 72 - lift * 14;
      const ankleY = legLen - lift * 26;

      ctx.strokeStyle = col;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(hipOffX, 12);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(ankleX, ankleY);
      ctx.stroke();

      ctx.save();
      ctx.translate(ankleX, ankleY + 8);
      ctx.rotate(stride * 0.17);
      drawDressShoe(ctx, 0, 0, 1, pal.shoe);
      ctx.restore();
    }
  } else {
    for (const dir of [-1, 1]) {
      const lx = dir * 36;
      ctx.strokeStyle = dir === -1 ? pal.pantsDark : pal.pantsLight;
      ctx.lineWidth = legW;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 12);
      ctx.lineTo(lx + dir * 4, legLen * 0.5);
      ctx.lineTo(lx + dir * 6, legLen);
      ctx.stroke();

      drawDressShoe(ctx, lx + dir * 6, legLen + 8, dir >= 0 ? 1 : -1, pal.shoe);
    }
  }
  ctx.restore();
}

function drawDressShoe(ctx, x, y, dirSign, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dirSign >= 0 ? 1 : -1, 1);
  ctx.fillStyle = color;
  drawRoundedRect(ctx, -20, -10, 54, 22, 8);
  ctx.fill();
  // Subtle leather welt trim
  ctx.fillStyle = '#4a3525';
  drawRoundedRect(ctx, -20, 9, 54, 4, 2);
  ctx.fill();
  ctx.restore();
}

function drawSuitTorso(
  ctx,
  { role, pal, hipX, hipY, chestX, chestY, scale, headTurn, shoulderShrug, chestPuff, rimColor, rimAlpha, rimSide }
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const dx = (chestX - hipX) / scale;
  const topY = (chestY - hipY) / scale - 22;
  const wTop = 68 + chestPuff * 13;
  const wWaist = 85 + chestPuff * 6;

  const jGrad = ctx.createLinearGradient(dx - wWaist, topY, dx + wWaist, 48);
  jGrad.addColorStop(0, pal.jacketLight);
  jGrad.addColorStop(0.55, pal.jacketMid);
  jGrad.addColorStop(1, pal.jacketDark);

  ctx.save();
  ctx.fillStyle = jGrad;
  ctx.beginPath();
  ctx.moveTo(-wWaist, 46);
  ctx.bezierCurveTo(-wWaist - 8, -55, dx - wTop - 24, topY + 38, dx - wTop, topY);
  ctx.quadraticCurveTo(dx, topY - 14 - shoulderShrug * 6, dx + wTop, topY);
  ctx.bezierCurveTo(dx + wTop + 24, topY + 38, wWaist + 8, -55, wWaist, 46);
  ctx.closePath();
  ctx.fill();
  ctx.clip();

  // Subtle vertical chalk pinstripes on Victor's power suit!
  if (role === 'victor') {
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.08)';
    ctx.lineWidth = 1.4;
    for (let px = -100; px <= 100; px += 16) {
      ctx.beginPath();
      ctx.moveTo(px + dx * 0.4, topY - 20);
      ctx.lineTo(px, 55);
      ctx.stroke();
    }
  }

  // Warm boardroom spotlight rim along blazer edge
  if (rimAlpha > 0.03) {
    ctx.strokeStyle = hexToRgba(rimColor, 0.52 * rimAlpha);
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (rimSide >= 0) {
      ctx.moveTo(dx + wTop - 3, topY);
      ctx.bezierCurveTo(dx + wTop + 22, topY + 38, wWaist + 6, -55, wWaist - 2, 46);
    } else {
      ctx.moveTo(dx - wTop + 3, topY);
      ctx.bezierCurveTo(dx - wTop - 22, topY + 38, -wWaist - 6, -55, -wWaist + 2, 46);
    }
    ctx.stroke();
  }
  ctx.restore();

  const centerShift = headTurn * 11;

  // Inner Shirt / Cashmere Mock-Neck V-Zone
  ctx.fillStyle = pal.innerShirt;
  ctx.beginPath();
  ctx.moveTo(dx - 28 + centerShift * 0.5, topY + 2);
  ctx.lineTo(dx + 28 + centerShift * 0.5, topY + 2);
  ctx.lineTo(dx + centerShift, topY + 120);
  ctx.closePath();
  ctx.fill();

  if (role === 'julian') {
    // High charcoal cashmere mock-neck collar band
    ctx.fillStyle = '#242730';
    drawRoundedRect(ctx, dx - 24 + centerShift * 0.45, topY - 12, 48, 22, 7);
    ctx.fill();
  } else if (role === 'victor') {
    // Burgundy silk power tie + gold tie bar!
    const tx = dx + centerShift * 0.72;
    ctx.fillStyle = pal.tieMain;
    ctx.beginPath();
    ctx.moveTo(tx - 8, topY + 10);
    ctx.lineTo(tx + 8, topY + 10);
    ctx.lineTo(tx + 12, topY + 96);
    ctx.lineTo(tx, topY + 116);
    ctx.lineTo(tx - 12, topY + 96);
    ctx.closePath();
    ctx.fill();

    //Tie knot
    ctx.fillStyle = pal.tieDark;
    drawRoundedRect(ctx, tx - 9, topY + 4, 18, 14, 4);
    ctx.fill();

    // Gold tie clip
    ctx.fillStyle = '#f6c453';
    drawRoundedRect(ctx, tx - 10, topY + 58, 20, 4.5, 2);
    ctx.fill();
  }

  // Tailored Notched Suit Lapels
  ctx.fillStyle = pal.lapel;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dx + dir * 28 + centerShift * 0.5, topY + 1);
    ctx.lineTo(dx + dir * 56 + centerShift * 0.4, topY + 24);
    ctx.lineTo(dx + dir * 39 + centerShift * 0.6, topY + 58);
    ctx.lineTo(dx + dir * 50 + centerShift * 0.6, topY + 72);
    ctx.lineTo(dx + centerShift, topY + 122);
    ctx.closePath();
    ctx.fill();
  }

  // Center blazer seam + horn/suit buttons + breast pocket
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(dx + centerShift, topY + 122);
  ctx.lineTo(centerShift * 0.4, 46);
  ctx.stroke();

  ctx.fillStyle = role === 'julian' ? '#8c6b4f' : '#0f131d';
  for (const by of [topY + 138, topY + 178]) {
    ctx.beginPath();
    ctx.arc(dx + centerShift * 0.7 + 10, by, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (role === 'victor') {
    // Crimson silk pocket square matching tie
    ctx.fillStyle = '#be123c';
    ctx.beginPath();
    ctx.moveTo(dx + 32 + centerShift * 0.5, topY + 90);
    ctx.lineTo(dx + 48 + centerShift * 0.5, topY + 76);
    ctx.lineTo(dx + 58 + centerShift * 0.5, topY + 90);
    ctx.closePath();
    ctx.fill();
  } else if (role === 'julian') {
    // Understated stitched welt breast pocket
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, dx + 26 + centerShift * 0.5, topY + 88, 34, 9, 3);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHeadAndExpressions(
  ctx,
  {
    role,
    pal,
    chestX,
    neckBaseY,
    headX,
    headY,
    scale,
    time,
    headTurn,
    headTilt,
    chinLift,
    gazeX,
    gazeY,
    effectiveLid,
    expression,
    rimColor,
    rimAlpha,
    rimSide,
  }
) {
  // 1. Grounded Neck + Jaw Shadow
  ctx.save();
  ctx.fillStyle = pal.skinMid;
  const nw = 41 * scale;
  ctx.beginPath();
  ctx.moveTo(chestX - nw / 2, neckBaseY + 16 * scale);
  ctx.lineTo(headX - nw * 0.46, headY + 46 * scale);
  ctx.lineTo(headX + nw * 0.46, headY + 46 * scale);
  ctx.lineTo(chestX + nw / 2, neckBaseY + 16 * scale);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = hexToRgba(pal.skinShadow, 0.58);
  ctx.beginPath();
  ctx.ellipse(headX, headY + 62 * scale, nw * 0.52, 12 * scale, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();

  // 2. Sculpted Head & Facial Acting
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);
  ctx.scale(scale, scale);

  const shiftX = headTurn * 15;
  const shiftY = -chinLift * 5;

  // Ears
  for (const dir of [-1, 1]) {
    const earVis = 1 - Math.max(0, dir * headTurn * 0.55);
    const ex = dir * 59 - headTurn * 4;
    ctx.fillStyle = dir * rimSide > 0 ? pal.skinMid : pal.skinShadow;
    ctx.beginPath();
    ctx.ellipse(ex, 7, 9 * earVis, 15, dir * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted Face Contour
  const faceGrad = ctx.createLinearGradient(-56 * rimSide, -65, 62 * rimSide, 68);
  faceGrad.addColorStop(0, pal.skinShadow);
  faceGrad.addColorStop(0.45, pal.skinMid);
  faceGrad.addColorStop(1, pal.skinLight);
  ctx.fillStyle = faceGrad;

  ctx.beginPath();
  ctx.moveTo(-60, -16);
  ctx.bezierCurveTo(-63, -64, -34, -84, 0, -84);
  ctx.bezierCurveTo(34, -84, 63, -64, 60, -16);
  ctx.bezierCurveTo(58, 28, 39, 66, shiftX * 0.35, 72);
  ctx.bezierCurveTo(-39, 66, -58, 28, -60, -16);
  ctx.closePath();
  ctx.fill();

  // Subtle temple/jaw rim light
  if (rimAlpha > 0.05) {
    ctx.strokeStyle = hexToRgba(rimColor, 0.45 * rimAlpha);
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (rimSide >= 0) {
      ctx.moveTo(56, -34);
      ctx.bezierCurveTo(60, 8, 44, 52, 12, 69);
    } else {
      ctx.moveTo(-56, -34);
      ctx.bezierCurveTo(-60, 8, -44, 52, -12, 69);
    }
    ctx.stroke();
  }

  // Expressive Flush Eyes (Dark rich irises + warm amber catchlights, zero white eyeball rings)
  const eyeY = -3 + shiftY;
  const eyeSpacing = 24;

  for (const dir of [-1, 1]) {
    const persp = 1 - Math.max(0, -dir * headTurn * 0.22);
    const ex = shiftX + dir * eyeSpacing * persp;

    if (effectiveLid < 0.16) {
      ctx.strokeStyle = '#241713';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 9, eyeY + 1);
      ctx.quadraticCurveTo(ex, eyeY + 5, ex + 9, eyeY + 1);
      ctx.stroke();
    } else {
      const openH = clamp(5.3 * effectiveLid, 2.0, 7.4);
      const gx = ex + clamp(gazeX, -1, 1) * 3.5;
      const gy = eyeY + clamp(gazeY, -1, 1) * 2.0;

      // Upper eyelid fold crease
      ctx.strokeStyle = 'rgba(110, 66, 50, 0.40)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 9.5, eyeY - openH - 3);
      ctx.quadraticCurveTo(ex, eyeY - openH - 6, ex + 9.5, eyeY - openH - 3);
      ctx.stroke();

      // Subtle warm almond aperture
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ex - 9.5, eyeY);
      ctx.quadraticCurveTo(ex, eyeY - openH * 1.35, ex + 9.5, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + openH * 1.15, ex - 9.5, eyeY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(246, 236, 224, 0.72)';
      ctx.fill();
      ctx.clip();

      // Dark iris & pupil
      ctx.fillStyle = role === 'victor' ? '#1c2430' : '#241712';
      ctx.beginPath();
      ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0b0806';
      ctx.beginPath();
      ctx.arc(gx, gy, expression === 'razorObserver' ? 3.1 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Golden catchlight spec (extra crisp gleam when Julian is in 'razorObserver' / 'quietSmile'!)
      ctx.fillStyle = expression === 'razorObserver' || expression === 'quietSmile' ? '#fde68a' : '#fff8eb';
      ctx.beginPath();
      ctx.arc(gx + 1.8, gy - 1.8, expression === 'razorObserver' ? 1.65 : 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Upper lash line
      ctx.strokeStyle = '#1f130f';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 10, eyeY + 0.5);
      ctx.quadraticCurveTo(ex, eyeY - openH * 1.35, ex + 10, eyeY + 0.5);
      ctx.stroke();
    }

    // Nuanced Asymmetric Brows
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const by = eyeY - 14;
    if (expression === 'unassuming') {
      // Slightly raised innocent/curious brows ("like you don't even know what's going on")
      ctx.moveTo(ex - 11, by - 2);
      ctx.quadraticCurveTo(ex, by - 7.5, ex + 11, by - 1.5);
    } else if (expression === 'arrogantSmirk' || expression === 'dismissive') {
      // Cocky asymmetric brow (one brow arched high, the other condescendingly low)
      const cocky = dir === 1 ? -4.5 : 2.2;
      ctx.moveTo(ex - 11, by + cocky * 0.6);
      ctx.quadraticCurveTo(ex, by - 4 + cocky, ex + 11, by + cocky * 0.8);
    } else if (expression === 'boasting') {
      const lift = -2.5 - Math.abs(Math.sin(time * 5)) * 2;
      ctx.moveTo(ex - 11, by + lift);
      ctx.quadraticCurveTo(ex, by - 5 + lift, ex + 11, by + lift);
    } else if (expression === 'razorObserver') {
      // Poised, level, razor-sharp analytical brow
      ctx.moveTo(ex - 11, by + 0.5);
      ctx.quadraticCurveTo(ex, by - 3.2, ex + 11, by + 1);
    } else {
      ctx.moveTo(ex - 11, by);
      ctx.quadraticCurveTo(ex, by - 4, ex + 11, by + 0.5);
    }
    ctx.stroke();
  }

  // Understated Flush Nose Bridge
  ctx.strokeStyle = 'rgba(132, 78, 56, 0.56)';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  const noseDir = headTurn >= 0 ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(shiftX + noseDir * 1.5, -1 + shiftY);
  ctx.lineTo(shiftX + noseDir * 5.2, 20 + shiftY);
  ctx.quadraticCurveTo(shiftX + noseDir * 2, 24 + shiftY, shiftX - noseDir * 2.5, 22 + shiftY);
  ctx.stroke();

  // Nuanced Flush Mouth Expressions
  const mx = shiftX;
  const my = 42 + shiftY;
  ctx.lineCap = 'round';
  if (expression === 'arrogantSmirk' || expression === 'dismissive') {
    // One-sided smug upward curl
    ctx.strokeStyle = '#75372e';
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(mx - 12, my + 2);
    ctx.quadraticCurveTo(mx + 2, my + 4, mx + 14, my - 5.5);
    ctx.stroke();
  } else if (expression === 'boasting') {
    // Wide animated talking mouth showing confident teeth flash
    const open = 3.2 + Math.abs(Math.sin(time * 8.2)) * 5.5;
    ctx.fillStyle = '#4e1d18';
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 11.5, open, 0, 0, Math.PI * 2);
    ctx.fill();
    if (open > 4.5) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(mx - 8, my - open + 2, 16, 3.2);
    }
  } else if (expression === 'unassuming') {
    // Slight humble half-open questioning lip ("less informed")
    ctx.strokeStyle = '#824338';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 9, my + 2);
    ctx.quadraticCurveTo(mx, my - 0.5, mx + 9, my + 2);
    ctx.stroke();
  } else if (expression === 'quietSmile') {
    // Controlled, knowing master-strategist half-smile
    ctx.strokeStyle = '#844338';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx - 11, my);
    ctx.quadraticCurveTo(mx + 1, my + 6.5, mx + 13, my - 2.5);
    ctx.stroke();
  } else {
    // Calm poised line ('razorObserver' / 'calm')
    ctx.strokeStyle = '#804136';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 11, my + 1);
    ctx.quadraticCurveTo(mx, my + 2.5, mx + 11, my + 0.5);
    ctx.stroke();
  }

  // Sculpted Hair Styles
  const hGrad = ctx.createLinearGradient(-64, -94, 64, -12);
  hGrad.addColorStop(0, pal.hairHighlight);
  hGrad.addColorStop(0.48, pal.hairMid);
  hGrad.addColorStop(1, pal.hairDark);
  ctx.fillStyle = hGrad;

  if (role === 'julian') {
    // Textured gentleman's natural side-swept wave
    ctx.beginPath();
    ctx.moveTo(-61, -15);
    ctx.bezierCurveTo(-69, -70, -34, -97, 8, -95);
    ctx.bezierCurveTo(48, -93, 69, -66, 61, -15);
    ctx.bezierCurveTo(46, -46, 8, -52, -24, -58);
    ctx.bezierCurveTo(-38, -44, -50, -32, -61, -15);
    ctx.closePath();
    ctx.fill();
  } else if (role === 'victor') {
    // Slicked-back high-volume Wall Street / executive pomp
    ctx.beginPath();
    ctx.moveTo(-61, -16);
    ctx.bezierCurveTo(-68, -74, -36, -100, 0, -100);
    ctx.bezierCurveTo(38, -100, 68, -74, 61, -16);
    ctx.bezierCurveTo(46, -58, -46, -58, -61, -16);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-61, -14);
    ctx.bezierCurveTo(-68, -68, -34, -94, 4, -93);
    ctx.bezierCurveTo(44, -92, 68, -66, 61, -14);
    ctx.bezierCurveTo(42, -50, -40, -52, -61, -14);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawSuitArm(ctx, { side, sx, sy, tx, ty, outwardSign, handPose, prop, hasWatch, role, pal, scale, time }) {
  const dist = Math.hypot(tx - sx, ty - sy);
  const seg = Math.max(76 * scale, Math.min(116 * scale, dist * 0.57 + 34 * scale));
  const ik = solveTwoBoneIK(sx, sy, tx, ty, seg, seg * 0.97, outwardSign);

  ctx.save();
  const sleeveW = 31 * scale;

  // Upper sleeve
  ctx.strokeStyle = side === 'left' ? pal.jacketDark : pal.jacketMid;
  ctx.lineWidth = sleeveW;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ik.elbowX, ik.elbowY);
  ctx.stroke();

  // Forearm sleeve
  ctx.strokeStyle = pal.jacketLight;
  ctx.lineWidth = sleeveW * 0.86;
  ctx.beginPath();
  ctx.moveTo(ik.elbowX, ik.elbowY);
  ctx.lineTo(ik.wristX, ik.wristY);
  ctx.stroke();

  const angle = Math.atan2(ik.wristY - ik.elbowY, ik.wristX - ik.elbowX);

  ctx.save();
  ctx.translate(ik.wristX, ik.wristY);
  ctx.rotate(angle);

  // Shirt cuff + Victor's gold cufflink OR Julian's leather-gold dress watch
  ctx.fillStyle = role === 'victor' ? '#f1f5f9' : '#242730';
  drawRoundedRect(ctx, -11 * scale, -12.5 * scale, 13 * scale, 25 * scale, 4 * scale);
  ctx.fill();

  if (role === 'victor') {
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(-4 * scale, 8 * scale, 3.2 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (hasWatch) {
    ctx.fillStyle = pal.watchBand;
    drawRoundedRect(ctx, -4 * scale, -13 * scale, 7 * scale, 26 * scale, 2 * scale);
    ctx.fill();
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = pal.watchCase;
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  drawHandSilhouette(ctx, { pal, scale, handPose, outwardSign });
  ctx.restore();

  // Props anchored cleanly at wrist
  if (prop === 'closedNotebook') {
    drawLeatherNotebook(ctx, ik.wristX, ik.wristY, scale, false);
  } else if (prop === 'openBlueprint') {
    drawLeatherNotebook(ctx, ik.wristX, ik.wristY, scale, true, time);
  } else if (prop === 'fountainPen') {
    drawFountainPen(ctx, ik.wristX, ik.wristY, scale);
  } else if (prop === 'crystalGlass') {
    drawCrystalTumbler(ctx, ik.wristX, ik.wristY, scale, time);
  } else if (prop === 'goldKing') {
    drawStauntonKing(ctx, ik.wristX, ik.wristY - 26 * scale, scale * 0.9, '#f6c453');
  }

  ctx.restore();
}

function drawHandSilhouette(ctx, { pal, scale, handPose, outwardSign }) {
  ctx.save();
  ctx.translate(10 * scale, 0);
  ctx.fillStyle = pal.skinLight;
  ctx.strokeStyle = hexToRgba(pal.skinShadow, 0.55);
  ctx.lineWidth = 1.4 * scale;

  if (handPose === 'open' || handPose === 'shrugPalm') {
    ctx.beginPath();
    ctx.ellipse(2 * scale, 0, 14 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -11 * scale * outwardSign, 8 * scale, 4.2 * scale, -0.35 * outwardSign, 0, Math.PI * 2);
    ctx.fill();
    for (let f = -1.5; f <= 1.5; f += 1) {
      ctx.beginPath();
      ctx.ellipse(14 * scale, f * 3.4 * scale, 9 * scale, 2.9 * scale, f * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (handPose === 'point') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, 6 * scale, -4 * scale, 20 * scale, 7.5 * scale, 3.5 * scale);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(2 * scale, 0, 13.5 * scale, 10.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(4 * scale, -8.5 * scale, 7.5 * scale, 4 * scale, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLeatherNotebook(ctx, wx, wy, scale, isOpen = false, time = 0) {
  ctx.save();
  ctx.translate(wx + 6 * scale, wy - 10 * scale);
  if (!isOpen) {
    ctx.rotate(-0.14);
    ctx.fillStyle = '#1e1916';
    ctx.strokeStyle = '#785a3c';
    ctx.lineWidth = 2.2 * scale;
    drawRoundedRect(ctx, -26 * scale, -34 * scale, 52 * scale, 68 * scale, 7 * scale);
    ctx.fill();
    ctx.stroke();
    // Gold elastic strap
    ctx.fillStyle = '#d4a347';
    ctx.fillRect(14 * scale, -34 * scale, 4 * scale, 68 * scale);
  } else {
    // Open strategic dossier glowing softly with golden insight nodes!
    ctx.shadowColor = 'rgba(246, 196, 83, 0.38)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#241c17';
    drawRoundedRect(ctx, -56 * scale, -32 * scale, 112 * scale, 68 * scale, 8 * scale);
    ctx.fill();
    resetShadow(ctx);

    ctx.fillStyle = '#faf3e6';
    drawRoundedRect(ctx, -50 * scale, -27 * scale, 47 * scale, 58 * scale, 4 * scale);
    ctx.fill();
    drawRoundedRect(ctx, 3 * scale, -27 * scale, 47 * scale, 58 * scale, 4 * scale);
    ctx.fill();

    // Mapped golden schematic lines on pages
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2 * scale;
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(-42 * scale, (-14 + l * 13) * scale);
      ctx.lineTo(-12 * scale, (-14 + l * 13) * scale);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(26 * scale, 2 * scale, (11 + Math.sin(time * 3) * 1.5) * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFountainPen(ctx, wx, wy, scale) {
  ctx.save();
  ctx.translate(wx + 12 * scale, wy - 8 * scale);
  ctx.rotate(-0.62);
  ctx.fillStyle = '#18181b';
  drawRoundedRect(ctx, -26 * scale, -3.5 * scale, 46 * scale, 7 * scale, 3.5 * scale);
  ctx.fill();
  // Gold nib & trim ring
  ctx.fillStyle = '#f6c453';
  ctx.fillRect(4 * scale, -3.5 * scale, 4 * scale, 7 * scale);
  ctx.beginPath();
  ctx.moveTo(20 * scale, -3 * scale);
  ctx.lineTo(31 * scale, 0);
  ctx.lineTo(20 * scale, 3 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrystalTumbler(ctx, wx, wy, scale, time) {
  ctx.save();
  ctx.translate(wx + 6 * scale, wy - 14 * scale);
  ctx.rotate(Math.sin(time * 2.6) * 0.09);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.62)';
  ctx.lineWidth = 2 * scale;
  drawRoundedRect(ctx, -17 * scale, -22 * scale, 34 * scale, 42 * scale, 5 * scale);
  ctx.fill();
  ctx.stroke();
  // Amber liquid swirl inside tumbler
  ctx.fillStyle = 'rgba(217, 119, 6, 0.72)';
  drawRoundedRect(ctx, -14 * scale, -2 * scale, 28 * scale, 18 * scale, 3 * scale);
  ctx.fill();
  ctx.restore();
}

export function drawStauntonKing(ctx, x, y, scale = 1, color = '#f6c453', alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const g = ctx.createLinearGradient(-28, -95, 28, 25);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.5, color);
  g.addColorStop(1, '#92400e');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2;

  // Pedestal base
  drawRoundedRect(ctx, -30, 12, 60, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Tapered column & collar
  ctx.beginPath();
  ctx.moveTo(-22, 12);
  ctx.quadraticCurveTo(-12, -26, -16, -54);
  ctx.lineTo(16, -54);
  ctx.quadraticCurveTo(12, -26, 22, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crown flare
  ctx.beginPath();
  ctx.moveTo(-22, -54);
  ctx.lineTo(-27, -74);
  ctx.lineTo(27, -74);
  ctx.lineTo(22, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sovereign Cross Finial
  drawRoundedRect(ctx, -4, -98, 8, 24, 2);
  ctx.fill();
  drawRoundedRect(ctx, -12, -91, 24, 8, 2);
  ctx.fill();

  ctx.restore();
}

export function drawWoodenPawn(ctx, x, y, scale = 1, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const g = ctx.createLinearGradient(-22, -65, 22, 20);
  g.addColorStop(0, '#a88b73');
  g.addColorStop(1, '#574232');
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(255, 248, 235, 0.35)';
  ctx.lineWidth = 1.8;

  drawRoundedRect(ctx, -24, 8, 48, 12, 5);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-17, 8);
  ctx.quadraticCurveTo(-8, -18, -11, -34);
  ctx.lineTo(11, -34);
  ctx.quadraticCurveTo(8, -18, 17, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -48, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
