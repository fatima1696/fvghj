/**
 * 9:16 Cinematic Multi-Plane 2.5D Vector Scene Director (src/scenes.js)
 *
 * Project: The Power of Being Underestimated (62.9566s @ 92 BPM)
 * Directed with @[plugin:cinematic-skills] (shot-director):
 * - 3 true parallax depth planes in every shot (BG 0.55x, MG 1.0x, FG 1.48x)
 * - Sealed single-purpose camera moves (dolly push, vertical pedestal hierarchy tilt,
 *   triggered whip-truck, forensic X-ray push, depth rack truck, scale-shift chessboard,
 *   wide pull-back contrast, held stillness, poster-grade noir finale)
 * - Non-repetitive progressive character acting locked to exact Whisper word timestamps
 */
import {
  drawExecutiveCharacter,
  drawStauntonKing,
  drawWoodenPawn,
} from './character.js';
import {
  applyParallaxCamera,
  clamp,
  drawRoundedRect,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  hexToRgba,
  lerp,
  linearRange,
  resetShadow,
  smoothRange,
} from './math.js';

export function renderSceneTimeline(ctx, t, duration = 62.9566) {
  ctx.save();

  if (t < 5.75) {
    renderShot1_HideTheKing(ctx, t);
  } else if (t < 10.95) {
    renderShot2_HierarchyGuardDrop(ctx, t);
  } else if (t < 19.65) {
    renderShot3_UnassumingWakesArrogance(ctx, t);
  } else if (t < 26.75) {
    renderShot4_OverconfidentUnlockedFolder(ctx, t);
  } else if (t < 37.05) {
    renderShot5_ForensicXRayExposures(ctx, t);
  } else if (t < 43.65) {
    renderShot6_IllusionVsQuietObserver(ctx, t);
  } else if (t < 53.45) {
    renderShot7_UnderestimatedKingAndThreeStreams(ctx, t);
  } else if (t < 59.25) {
    renderShot8_LoudProvingVsQuietStillness(ctx, t);
  } else {
    renderShot9_ExactAmountToShowFinale(ctx, t, duration);
  }

  drawCinemaVignette(ctx);
  ctx.restore();
}

function drawCinemaVignette(ctx) {
  const vg = ctx.createRadialGradient(540, 920, 440, 540, 960, 1180);
  vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vg.addColorStop(0.76, 'rgba(8, 6, 5, 0.22)');
  vg.addColorStop(1, 'rgba(5, 4, 3, 0.65)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 1080, 1920);
}

function drawAmbientMotes(ctx, t, count = 16, color = '#f6c453', alphaScale = 0.32) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 179 + t * (10 + (i % 5) * 3)) % 1140) - 30;
    const py = (((i * 263 - t * (13 + (i % 4) * 3.5)) % 1960) + 1960) % 1960;
    const r = 1.7 + (i % 3) * 1.05;
    const a = (0.35 + 0.65 * Math.sin(t * 1.7 + i)) * alphaScale;
    ctx.fillStyle = hexToRgba(color, clamp(a, 0, 1));
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHudTag(ctx, x, y, label, sublabel, accent = '#f6c453', pop = 1) {
  if (pop <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  const s = clamp(pop, 0, 1.1);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(pop, 0, 1);

  ctx.font = `800 21px 'JetBrains Mono', monospace`;
  const w1 = ctx.measureText(label).width;
  ctx.font = `600 16px 'Inter', sans-serif`;
  const w2 = sublabel ? ctx.measureText(sublabel).width : 0;
  const boxW = Math.max(w1, w2) + 42;
  const boxH = sublabel ? 74 : 48;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(16, 13, 11, 0.90)';
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 14);
  ctx.fill();
  resetShadow(ctx);

  ctx.strokeStyle = hexToRgba(accent, 0.74);
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 14);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = `800 20px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, sublabel ? -7 : 7);

  if (sublabel) {
    ctx.fillStyle = 'rgba(245, 239, 230, 0.85)';
    ctx.font = `600 16px 'Inter', sans-serif`;
    ctx.fillText(sublabel, 0, 19);
  }
  ctx.restore();
}

function drawSkylineBackdrop(ctx, t, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Tall night penthouse boardroom windows
  ctx.fillStyle = '#111622';
  drawRoundedRect(ctx, 110, 350, 860, 790, 14);
  ctx.fill();

  // Distant lit high-rise towers
  const towers = [
    [160, 620, 110, 520],
    [300, 510, 135, 630],
    [475, 575, 115, 565],
    [630, 465, 145, 675],
    [810, 555, 115, 585],
  ];
  for (let i = 0; i < towers.length; i++) {
    const [tx, ty, tw, th] = towers[i];
    ctx.fillStyle = i % 2 === 0 ? '#182030' : '#141b29';
    ctx.fillRect(tx, ty, tw, th);

    // Subtle warm office window grid dots
    ctx.fillStyle = 'rgba(246, 196, 83, 0.24)';
    for (let wy = ty + 24; wy < ty + th - 30; wy += 32) {
      for (let wx = tx + 16; wx < tx + tw - 20; wx += 24) {
        if ((wx + wy + i * 7) % 5 !== 0) {
          ctx.fillRect(wx, wy, 9, 5);
        }
      }
    }
  }

  // Mahogany window mullions
  ctx.strokeStyle = '#271b14';
  ctx.lineWidth = 16;
  ctx.strokeRect(110, 350, 860, 790);
  ctx.beginPath();
  ctx.moveTo(395, 350);
  ctx.lineTo(395, 1140);
  ctx.moveTo(685, 350);
  ctx.lineTo(685, 1140);
  ctx.stroke();
  ctx.restore();
}

function drawSpotlightCone(ctx, x, topY, botY, topW, botW, color = '#f6c453', alpha = 0.22) {
  const g = ctx.createLinearGradient(x, topY, x, botY);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - topW / 2, topY);
  ctx.lineTo(x + topW / 2, topY);
  ctx.lineTo(x + botW / 2, botY);
  ctx.lineTo(x - botW / 2, botY);
  ctx.closePath();
  ctx.fill();
}

// ============================================================================
// SHOT 1 (0.00s - 5.75s): "Knowing when to hide how smart you are"
// ============================================================================
function renderShot1_HideTheKing(ctx, t) {
  const push = smoothRange(0.0, 5.6, t);
  const cam = {
    panX: lerp(-10, 14, push),
    panY: lerp(14, -26, push),
    zoom: lerp(1.0, 1.14, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#14100d');
  bg.addColorStop(0.6, '#1c1511');
  bg.addColorStop(1, '#0e0b09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSkylineBackdrop(ctx, t, 0.75);
  drawSpotlightCone(ctx, 540, 290, 1420, 90, 740, '#f6c453', 0.25);

  // Subtle towering Golden King wall shadow behind Julian (stays present even when he hides the piece!)
  const shadowGlow = 0.16 + 0.12 * smoothRange(3.2, 5.2, t);
  drawStauntonKing(ctx, 540, 780, 2.75, '#f6c453', shadowGlow);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian Closes Blueprint & Places Wooden Pawn Forward ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // High-backed leather executive chair
  ctx.fillStyle = '#221813';
  drawRoundedRect(ctx, 365, 910, 350, 510, 28);
  ctx.fill();

  // Progressive Acting:
  // 0..3.1s: Studies open golden blueprint & holds gleaming Golden King over the board
  // 3.1..4.4s ("when to hide"): Smoothly closes notebook with left hand & tucks Golden King inside lapel
  // 4.2..5.7s ("how smart you are"): Slides humble wooden Pawn forward onto center table
  const hideMove = smoothRange(3.05, 4.25, t);
  const pawnPush = smoothRange(4.0, 5.1, t);

  const lHandX = lerp(420, 470, hideMove);
  const lHandY = lerp(1195, 1215, hideMove);
  const rHandX = lerp(635, 518, hideMove);
  const rHandY = lerp(1145, 1110, hideMove);

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 540,
    y: 1295,
    scale: 1.05,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: lerp(0.14, 0.0, hideMove),
    headTilt: lerp(-0.02, 0.04, hideMove),
    gazeX: lerp(0.22, 0.0, hideMove),
    gazeY: lerp(0.32, 0.04, hideMove),
    expression: hideMove > 0.6 ? 'quietSmile' : 'razorObserver',
    viewerLeftHand: { x: lHandX, y: lHandY },
    leftProp: hideMove < 0.55 ? 'openBlueprint' : 'closedNotebook',
    viewerRightHand: { x: rHandX, y: rHandY },
    rightProp: hideMove < 0.72 ? 'goldKing' : null,
    rightHandPose: 'relaxed',
    rimColor: '#f6c453',
    rimAlpha: 0.48,
    rimSide: 1,
  });

  // Polished Walnut Boardroom Table Surface
  const tGrad = ctx.createLinearGradient(120, 1245, 960, 1340);
  tGrad.addColorStop(0, '#4f301e');
  tGrad.addColorStop(1, '#24140b');
  ctx.fillStyle = tGrad;
  drawRoundedRect(ctx, 130, 1248, 820, 62, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Humble Wooden Pawn placed forward on the walnut table
  const pawnX = lerp(575, 625, pawnPush);
  drawWoodenPawn(ctx, pawnX, 1236, 1.08, smoothRange(3.6, 4.3, t));

  const tagPop = easeOutBack(clamp((t - 3.85) / 0.42, 0, 1), 1.2);
  if (tagPop > 0.02) {
    drawHudTag(ctx, 540, 660, 'STRATEGIC CONCEALMENT', 'Show the pawn · Veil the king', '#f6c453', tagPop);
  }
  ctx.restore();

  // --- FOREGROUND PLANE (1.48x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 16, '#f6c453', 0.34);
  ctx.restore();
}

// ============================================================================
// SHOT 2 (5.75s - 10.95s): "People don't protect themselves around someone below them"
// ============================================================================
function renderShot2_HierarchyGuardDrop(ctx, t) {
  // Vertical pedestal tilt from elevated Victor down toward lower-seated Julian
  const tilt = smoothRange(5.75, 10.7, t);
  const cam = {
    panX: lerp(18, -12, tilt),
    panY: lerp(-45, 38, tilt),
    zoom: lerp(1.07, 1.01, tilt),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#12151e');
  bg.addColorStop(1, '#0c0d12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSpotlightCone(ctx, 690, 260, 1480, 80, 620, '#38bdf8', 0.18);
  // Diagonal hierarchy step divider architecture
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 1420);
  ctx.lineTo(980, 1060);
  ctx.stroke();
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Elevated Victor Lowering His Shield Over Seated Julian ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Mezzanine podium platform under Victor (right side, elevated!)
  ctx.fillStyle = '#1e222d';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 515, 1215, 450, 380, 14);
  ctx.fill();
  ctx.stroke();

  // Progressive Acting on Victor:
  // 5.75..8.3s: Arms crossed defensively behind glowing steel-blue GUARD SHIELD
  // 8.3..10.95s ("someone they think is below them"): Waves left hand dismissively down, uncrosses arms, shield powers down!
  const dropGuard = smoothRange(8.35, 9.55, t);

  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 735,
    y: 965,
    scale: 0.96,
    time: t,
    pose: 'standing',
    headTurn: -0.55,
    chinLift: lerp(0.2, 0.65, dropGuard),
    chestPuff: dropGuard * 0.65,
    gazeX: -0.68,
    gazeY: 0.65, // Looking condescendingly down at Julian!
    expression: dropGuard > 0.3 ? 'dismissive' : 'calm',
    viewerLeftHand: {
      x: lerp(705, 585, dropGuard),
      y: lerp(835, 920, dropGuard),
    },
    leftHandPose: dropGuard > 0.4 ? 'open' : 'relaxed',
    viewerRightHand: {
      x: lerp(675, 825, dropGuard),
      y: lerp(845, 965, dropGuard),
    },
    rimColor: '#38bdf8',
    rimAlpha: 0.38,
    rimSide: -1,
  });

  // Translucent Steel-Blue Defensive Guard Shield in front of Victor powering down & dropping!
  const shieldIntact = 1 - dropGuard;
  if (shieldIntact > 0.03) {
    ctx.save();
    ctx.translate(615, 835 + dropGuard * 135);
    ctx.globalAlpha = shieldIntact * 0.88;
    ctx.strokeStyle = '#38bdf8';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.lineTo(75, -75);
    ctx.lineTo(62, 48);
    ctx.quadraticCurveTo(0, 112, 0, 112);
    ctx.quadraticCurveTo(0, 112, -62, 48);
    ctx.lineTo(-75, -75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sightline arrow showing Victor's downward condescension ("BELOW THEM")
  if (dropGuard > 0.25) {
    ctx.save();
    ctx.strokeStyle = hexToRgba('#f6c453', 0.55 * dropGuard);
    ctx.setLineDash([8, 7]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(675, 760);
    ctx.lineTo(365, 1185);
    ctx.stroke();
    ctx.setLineDash([]);

    drawHudTag(ctx, 735, 555, 'DEFENSES: OFFLINE', 'No guard around perceived inferiors', '#fb7185', dropGuard);
    ctx.restore();
  }

  // Julian seated quietly lower on frame-left holding his modest notebook, watching upward calmly
  ctx.fillStyle = '#201814';
  drawRoundedRect(ctx, 145, 1190, 290, 390, 22);
  ctx.fill();

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 295,
    y: 1475,
    scale: 0.88,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: 0.58,
    chinLift: -0.15,
    gazeX: 0.78,
    gazeY: -0.52,
    expression: 'unassuming',
    viewerLeftHand: { x: 355, y: 1410 },
    leftProp: 'closedNotebook',
    rimColor: '#f6c453',
    rimAlpha: 0.36,
    rimSide: 1,
  });

  ctx.restore();
}

// ============================================================================
// SHOT 3 (10.95s - 19.65s): Unassuming Act -> Whip-Truck to "ARROGANCE" Ignition
// ============================================================================
function renderShot3_UnassumingWakesArrogance(ctx, t) {
  // Stage A (10.95..15.85s): Medium focus on Julian's 3-step unassuming modesty
  // Stage B (15.85..19.65s): Triggered lateral whip-truck right onto Victor as ARROGANCE wakes up!
  const truckToVictor = smoothRange(15.85, 16.75, t);
  const finalPush = smoothRange(17.5, 19.5, t);

  const cam = {
    panX: lerp(-155, 185, truckToVictor),
    panY: lerp(0, -34, finalPush),
    zoom: lerp(1.04, 1.18, finalPush),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#15110f');
  bg.addColorStop(1, '#0e0b0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSkylineBackdrop(ctx, t, 0.58);
  drawSpotlightCone(ctx, 360, 280, 1450, 75, 520, '#94a3b8', 0.14);
  drawSpotlightCone(ctx, 760, 260, 1450, 85, 620, '#ef4444', 0.12 + 0.24 * truckToVictor);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian's 3-Step Modest Act (Left) & Victor's Ego Ignition (Right) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Julian's 3 sequential non-repetitive actions:
  // 1) 11.1..12.6s ("less informed"): Curious head tilt + brow lift
  // 2) 12.7..14.0s ("less capable"): Modest shoulder shrug + upturned open palm
  // 3) 14.0..15.8s ("don't even know what's going on"): Lowers hands humbly while eyes flick sideways to clock Victor!
  const tilt1 = smoothRange(11.15, 11.8, t) * (1 - smoothRange(14.2, 15.0, t));
  const shrug2 = smoothRange(12.75, 13.35, t) * (1 - smoothRange(14.5, 15.3, t));
  const secretGaze3 = smoothRange(14.4, 15.2, t);

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 345,
    y: 1285,
    scale: 0.98,
    time: t,
    pose: 'standing',
    headTurn: lerp(0.18, 0.45, secretGaze3),
    headTilt: tilt1 * 0.09,
    shoulderShrug: shrug2 * 0.85,
    gazeX: lerp(0.05, 0.88, secretGaze3),
    expression: secretGaze3 > 0.7 ? 'razorObserver' : 'unassuming',
    viewerLeftHand: { x: 280, y: 1185 - shrug2 * 45 },
    leftProp: 'closedNotebook',
    viewerRightHand: {
      x: lerp(420, 468, shrug2),
      y: lerp(1220, 1118, shrug2),
    },
    rightHandPose: shrug2 > 0.25 ? 'shrugPalm' : 'relaxed',
    rimColor: '#cbd5e1',
    rimAlpha: 0.3,
    rimSide: 1,
  });

  // Subtle understated tags during Julian's act (Stage 3A)
  if (t < 16.2) {
    const p1 = easeOutBack(clamp((t - 11.55) / 0.32, 0, 1), 1.2) * (1 - truckToVictor);
    if (p1 > 0.02) {
      drawHudTag(ctx, 345, 720, 'APPEAR UNASSUMING', '“Less informed · Less capable”', '#cbd5e1', p1);
    }
  }

  // Victor on Frame-Right Waking Up Dangerous ARROGANCE!
  const egoWake = smoothRange(16.2, 18.85, t);
  const arroganceHit = easeOutBack(clamp((t - 18.62) / 0.38, 0, 1), 1.35);

  // Fiery Crimson-Gold Ego Aura & Floating Crown behind Victor's head
  if (egoWake > 0.05) {
    ctx.save();
    const vx = 755;
    const vy = 865;
    const aura = ctx.createRadialGradient(vx, vy, 20, vx, vy, 260);
    aura.addColorStop(0, hexToRgba('#ef4444', 0.44 * egoWake));
    aura.addColorStop(0.55, hexToRgba('#f59e0b', 0.22 * egoWake));
    aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(vx, vy, 260, 0, Math.PI * 2);
    ctx.fill();

    // Sharp 3-point crimson-gold ego crown hovering above Victor on "Arrogance." (18.70s)!
    if (arroganceHit > 0.02) {
      ctx.save();
      ctx.translate(vx, vy - 155);
      ctx.scale(arroganceHit, arroganceHit);
      ctx.fillStyle = '#f6c453';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-58, 22);
      ctx.lineTo(-46, -34);
      ctx.lineTo(-18, -4);
      ctx.lineTo(0, -48);
      ctx.lineTo(18, -4);
      ctx.lineTo(46, -34);
      ctx.lineTo(58, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawHudTag(ctx, vx, 565, 'TRIGGERED: ARROGANCE', 'Ego inflated · Blind spot active', '#ef4444', arroganceHit);
    }
    ctx.restore();
  }

  // Victor puffs his chest, lifts his chin arrogantly, and adjusts his silk tie with his right hand!
  const tieTouch = smoothRange(16.8, 18.4, t);
  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 755,
    y: 1285,
    scale: lerp(1.0, 1.08, egoWake),
    time: t,
    pose: 'standing',
    headTurn: -0.35,
    chinLift: lerp(0.1, 0.95, egoWake),
    chestPuff: egoWake,
    gazeX: -0.45,
    gazeY: 0.35,
    expression: 'arrogantSmirk',
    viewerLeftHand: { x: 675, y: 1225 },
    viewerRightHand: {
      x: lerp(830, 748, tieTouch),
      y: lerp(1225, 1068, tieTouch),
    },
    rightHandPose: 'point',
    rimColor: '#ef4444',
    rimAlpha: 0.52,
    rimSide: -1,
  });

  ctx.restore();
}

// ============================================================================
// SHOT 4 (19.65s - 26.75s): Underestimation, Confidence & Unlocked Briefing Folder
// ============================================================================
function renderShot4_OverconfidentUnlockedFolder(ctx, t) {
  const push = smoothRange(19.65, 26.6, t);
  const cam = {
    panX: lerp(-16, 26, push),
    panY: lerp(-8, 18, push),
    zoom: lerp(1.0, 1.13, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#141218');
  bg.addColorStop(1, '#0c0b0f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Boardroom Associates Leaning Toward Victor ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSkylineBackdrop(ctx, t, 0.45);
  ctx.save();
  ctx.globalAlpha = 0.52;
  drawExecutiveCharacter(ctx, {
    role: 'execA',
    x: 515,
    y: 1235,
    scale: 0.68,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: 0.55,
    expression: 'calm',
    rimAlpha: 0.15,
  });
  ctx.restore();
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Boardroom Table — Underestimated Julian vs. Sprawled Victor ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Julian seated quietly on left — tagged by Victor's perception as "HARMLESS"
  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 265,
    y: 1295,
    scale: 0.92,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: 0.58,
    gazeX: 0.85,
    expression: 'calm',
    viewerRightHand: { x: 345, y: 1225 },
    rightProp: 'closedNotebook',
    rimColor: '#94a3b8',
    rimAlpha: 0.25,
    rimSide: 1,
  });

  const lowTag = smoothRange(20.4, 21.1, t) * (1 - smoothRange(24.6, 25.2, t));
  if (lowTag > 0.02) {
    drawHudTag(ctx, 275, 760, 'UNDERESTIMATED', 'Perceived threat: 0%', '#94a3b8', lowTag);
  }

  // Executive chair behind Victor tilting back as his confidence swells!
  const leanBack = smoothRange(22.8, 24.4, t);
  const guardDrops = smoothRange(24.95, 25.85, t);

  ctx.save();
  ctx.translate(765, 1260);
  ctx.rotate(leanBack * 0.11);
  ctx.fillStyle = '#251d24';
  drawRoundedRect(ctx, -155, -340, 310, 440, 26);
  ctx.fill();
  ctx.restore();

  // Victor leaning back, swirling crystal whiskey tumbler high, dropping left hand off his folder!
  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 745,
    y: 1295,
    scale: 1.02,
    time: t,
    pose: 'leanBack',
    seatDir: -1,
    headTurn: -0.45,
    chinLift: 0.72,
    torsoLean: 22 * leanBack,
    chestPuff: 0.85,
    gazeX: -0.5,
    expression: 'boasting',
    viewerLeftHand: {
      x: lerp(635, 785, guardDrops), // Pulls guarding hand completely AWAY from confidential folder!
      y: lerp(1228, 1285, guardDrops),
    },
    viewerRightHand: {
      x: 645 + Math.sin(t * 2.8) * 18,
      y: lerp(1195, 1055, leanBack),
    },
    rightProp: 'crystalGlass',
    rimColor: '#f6c453',
    rimAlpha: 0.44,
    rimSide: -1,
  });

  // Long Mahogany Boardroom Table
  const tGrad = ctx.createLinearGradient(80, 1245, 1000, 1330);
  tGrad.addColorStop(0, '#4d2e1d');
  tGrad.addColorStop(1, '#23130b');
  ctx.fillStyle = tGrad;
  drawRoundedRect(ctx, 85, 1248, 910, 58, 11);
  ctx.fill();

  // Victor's Confidential Briefing Dossier on the Table Sliding UNLOCKED & OPEN as his guard drops!
  const folderX = 575;
  const folderY = 1236;
  ctx.save();
  ctx.translate(folderX, folderY);
  // Folder base + sliding open top cover
  ctx.fillStyle = '#7f1d1d';
  drawRoundedRect(ctx, -62, -16, 124, 22, 4);
  ctx.fill();

  // Exposed glowing golden internal strategy sheets fanning upward when guardDrops > 0!
  if (guardDrops > 0.05) {
    ctx.shadowColor = 'rgba(246, 196, 83, 0.55)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fef3c7';
    drawRoundedRect(ctx, -54, -16 - guardDrops * 34, 108, 28, 4);
    ctx.fill();
    resetShadow(ctx);
  }
  ctx.restore();

  if (guardDrops > 0.05) {
    drawHudTag(
      ctx,
      585,
      1105,
      'GUARD DROPPED · UNLOCKED',
      'Confidential cards left exposed',
      '#f6c453',
      easeOutBack(guardDrops, 1.25)
    );
  }

  ctx.restore();
}

// ============================================================================
// SHOT 5 (26.75s - 37.05s): Forensic X-Ray Scan — Intentions, Insecurities, Weaknesses
// ============================================================================
function renderShot5_ForensicXRayExposures(ctx, t) {
  const push = smoothRange(26.75, 36.9, t);
  const cam = {
    panX: lerp(-12, 18, push),
    panY: lerp(-18, 26, push),
    zoom: lerp(1.03, 1.15, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#12131c');
  bg.addColorStop(1, '#0a0b10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSpotlightCone(ctx, 565, 250, 1540, 90, 680, '#f6c453', 0.18);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Boasting Victor Scanned by 3 Psychological X-Ray Layers ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Boasting Victor gesturing wide while unknowingly revealing everything
  const gestureBeat = smoothRange(27.0, 36.5, t);
  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 565,
    y: 1385,
    scale: 1.14,
    time: t,
    pose: 'standing',
    showLegs: false,
    headTurn: -0.22,
    chinLift: 0.55,
    chestPuff: 0.8,
    gazeX: -0.35,
    expression: 'boasting',
    viewerLeftHand: {
      x: 410 - Math.sin(t * 2.3) * 24,
      y: 1155 - gestureBeat * 35,
    },
    leftHandPose: 'open',
    viewerRightHand: {
      x: 725 + Math.cos(t * 2.1) * 20,
      y: 1140,
    },
    rightProp: 'crystalGlass',
    rimColor: '#f6c453',
    rimAlpha: 0.42,
    rimSide: -1,
  });

  // Sweeping Golden Psychological X-Ray Laser Plane (27.2s .. 36.8s)
  const scanU = ((t - 26.8) * 0.34) % 1;
  const scanY = lerp(740, 1380, scanU);
  ctx.save();
  const sg = ctx.createLinearGradient(0, scanY - 45, 0, scanY + 12);
  sg.addColorStop(0, 'rgba(246, 196, 83, 0)');
  sg.addColorStop(1, 'rgba(246, 196, 83, 0.28)');
  ctx.fillStyle = sg;
  ctx.fillRect(320, scanY - 45, 490, 57);
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(310, scanY + 12);
  ctx.lineTo(820, scanY + 12);
  ctx.stroke();
  ctx.restore();

  // 1) "Their real intentions." (30.58s+) — Hidden Agenda Pocket Node
  const pIntent = easeOutBack(clamp((t - 30.6) / 0.4, 0, 1), 1.25);
  if (pIntent > 0.02) {
    drawXRayNode(ctx, 615, 1110, 790, 650, '1. REAL INTENTIONS', 'Hidden agenda · Self-serving motive', '#ef4444', pIntent);
  }

  // 2) "Their insecurities." (32.80s+) — Fragile Hairline Cracks Inside Puffed Chest
  const pInsec = easeOutBack(clamp((t - 32.8) / 0.4, 0, 1), 1.25);
  if (pInsec > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(pInsec, 0, 1);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(545, 1140);
    ctx.lineTo(525, 1175);
    ctx.lineTo(558, 1205);
    ctx.moveTo(525, 1175);
    ctx.lineTo(498, 1192);
    ctx.stroke();
    ctx.restore();

    drawXRayNode(ctx, 525, 1175, 285, 755, '2. INSECURITIES', 'Craving approval · Status fragility', '#f59e0b', pInsec);
  }

  // 3) "The weaknesses they're trying to cover." (34.54s+) — Lower Structural Blind Spot
  const pWeak = easeOutBack(clamp((t - 34.55) / 0.42, 0, 1), 1.25);
  if (pWeak > 0.02) {
    drawXRayNode(ctx, 605, 1295, 775, 1515, '3. COVERED WEAKNESSES', 'Unprotected flank · Overleveraged', '#38bdf8', pWeak);
  }

  ctx.restore();

  // --- FOREGROUND PLANE (1.48x): Julian's Quietly Watching OTS Left Silhouette ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  ctx.fillStyle = '#09080a';
  ctx.beginPath();
  ctx.arc(65, 980, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(80, 1440, 215, 330, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawXRayNode(ctx, nx, ny, cardX, cardY, title, sub, color, pop) {
  ctx.save();
  ctx.globalAlpha = clamp(pop, 0, 1);

  // Pulsing forensic target ring on Victor
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(nx, ny, 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Leader line to HUD card (attaches to top or bottom edge cleanly)
  const attachY = cardY < ny ? cardY + 38 : cardY - 38;
  const startY = cardY < ny ? ny - 24 : ny + 24;
  ctx.strokeStyle = hexToRgba(color, 0.72);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(nx, startY);
  ctx.lineTo(cardX, attachY);
  ctx.stroke();

  drawHudTag(ctx, cardX, cardY, title, sub, color, pop);
  ctx.restore();
}

// ============================================================================
// SHOT 6 (37.05s - 43.65s): "Believing they're in control" -> Truck Left to Julian Learning Everything
// ============================================================================
function renderShot6_IllusionVsQuietObserver(ctx, t) {
  // Starts showing Victor performing in background-right (37.05..39.9s),
  // then smoothly trucks left & pushes into Julian quietly mapping everything in his open dossier!
  const focusJulian = smoothRange(39.75, 41.2, t);
  const cam = {
    panX: lerp(110, -105, focusJulian),
    panY: lerp(10, -28, focusJulian),
    zoom: lerp(1.01, 1.17, focusJulian),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#13100e');
  bg.addColorStop(1, '#0b0908');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Victor Performing Under Spotlight to Associates ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSpotlightCone(ctx, 790, 260, 1380, 70, 480, '#f59e0b', lerp(0.28, 0.1, focusJulian));

  ctx.save();
  ctx.globalAlpha = lerp(0.9, 0.34, focusJulian);
  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 790,
    y: 1210,
    scale: 0.72,
    time: t,
    pose: 'standing',
    headTurn: -0.35,
    chinLift: 0.75,
    chestPuff: 0.9,
    expression: 'boasting',
    viewerLeftHand: { x: 705, y: 1050 + Math.sin(t * 3.5) * 18 },
    leftHandPose: 'open',
    viewerRightHand: { x: 870, y: 1060 - Math.sin(t * 3.5) * 18 },
    rightHandPose: 'open',
    rimAlpha: 0.3,
  });

  if (focusJulian < 0.75) {
    drawHudTag(ctx, 785, 750, 'ILLUSION OF CONTROL', 'Performing for the room', '#f59e0b', 1 - focusJulian);
  }
  ctx.restore();
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian in Quiet Shadow Writing Complete Blueprint ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Progressive Writing Choreography:
  // Julian holds open strategic dossier in left hand while his fountain pen glides deliberately across 3 nodes!
  const writeStroke = linearRange(41.1, 43.4, t);
  const penX = lerp(395, 448, writeStroke);
  const penY = 1172 + Math.sin(writeStroke * Math.PI * 3) * 8;

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 375,
    y: 1350,
    scale: 1.08,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: lerp(0.48, 0.22, focusJulian),
    headTilt: lerp(0, 0.05, focusJulian),
    gazeX: lerp(0.85, 0.28, focusJulian),
    gazeY: lerp(-0.15, 0.35, focusJulian), // Eyes drop calmly from Victor down to his mapped blueprint!
    lidOpen: 1.06,
    expression: 'razorObserver',
    viewerLeftHand: { x: 375, y: 1205 },
    leftProp: 'openBlueprint',
    viewerRightHand: { x: penX, y: penY },
    rightProp: 'fountainPen',
    rimColor: '#f6c453',
    rimAlpha: 0.55,
    rimSide: 1,
  });

  const learnPop = easeOutBack(clamp((t - 41.55) / 0.42, 0, 1), 1.2);
  if (learnPop > 0.02) {
    drawHudTag(
      ctx,
      385,
      685,
      'QUIETLY LEARNING EVERYTHING',
      '100% signal · Zero noise revealed',
      '#f6c453',
      learnPop
    );
  }

  ctx.restore();

  // --- FOREGROUND PLANE (1.48x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 14, '#f6c453', 0.35);
  ctx.restore();
}

// ============================================================================
// SHOT 7 (43.65s - 53.45s): Towering Golden King Shadow & 3 Intelligence Streams
// ============================================================================
function renderShot7_UnderestimatedKingAndThreeStreams(ctx, t) {
  const push = smoothRange(43.65, 53.3, t);
  const cam = {
    panX: lerp(-12, 10, push),
    panY: lerp(12, -20, push),
    zoom: lerp(1.0, 1.10, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#14110e');
  bg.addColorStop(1, '#090807');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Perspective Chessboard Floor & Towering Golden King Silhouette ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);

  // Perspective obsidian-and-amber chessboard floor grid
  const horizonY = 1320;
  for (let row = 0; row < 6; row++) {
    const y0 = horizonY + Math.pow(row / 6, 1.6) * 580;
    const y1 = horizonY + Math.pow((row + 1) / 6, 1.6) * 580;
    for (let col = -4; col < 4; col++) {
      if ((row + col + 8) % 2 === 0) {
        const x0Top = 540 + col * 115 * (1 + row * 0.22);
        const x1Top = 540 + (col + 1) * 115 * (1 + row * 0.22);
        const x0Bot = 540 + col * 115 * (1 + (row + 1) * 0.22);
        const x1Bot = 540 + (col + 1) * 115 * (1 + (row + 1) * 0.22);
        ctx.fillStyle = 'rgba(246, 196, 83, 0.08)';
        ctx.beginPath();
        ctx.moveTo(x0Top, y0);
        ctx.lineTo(x1Top, y0);
        ctx.lineTo(x1Bot, y1);
        ctx.lineTo(x0Bot, y1);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Towering Golden Staunton King rising majestically behind Julian ("power of being underestimated")!
  const kingRise = smoothRange(43.85, 45.6, t);
  drawStauntonKing(ctx, 300, lerp(960, 795, kingRise), lerp(2.1, 3.15, kingRise), '#f6c453', 0.28 * kingRise);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian Harvesting 3 Intelligence Streams From Victor ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Victor on right believing he holds the spotlight ("let them think they have the power")
  const victorFade = smoothRange(46.8, 47.6, t);
  if (victorFade > 0.02) {
    ctx.save();
    ctx.globalAlpha = victorFade;
    drawExecutiveCharacter(ctx, {
      role: 'victor',
      x: 810,
      y: 1320,
      scale: 0.88,
      time: t,
      pose: 'standing',
      headTurn: -0.42,
      chinLift: 0.8,
      chestPuff: 0.9,
      expression: 'arrogantSmirk',
      viewerLeftHand: { x: 725, y: 1145 },
      leftHandPose: 'point',
      rimColor: '#ef4444',
      rimAlpha: 0.35,
      rimSide: -1,
    });
    ctx.restore();
  }

  // Julian standing poised on frame-left in complete strategic command
  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 285,
    y: 1320,
    scale: 1.02,
    time: t,
    pose: 'standing',
    headTurn: 0.38,
    gazeX: 0.62,
    expression: t > 51.5 ? 'quietSmile' : 'razorObserver',
    viewerLeftHand: { x: 225, y: 1225 },
    leftProp: 'closedNotebook',
    viewerRightHand: {
      x: lerp(355, 335, smoothRange(48.5, 52.5, t)),
      y: lerp(1230, 1085, smoothRange(48.5, 52.5, t)),
    },
    rightHandPose: 'open',
    rimColor: '#f6c453',
    rimAlpha: 0.56,
    rimSide: 1,
  });

  // Three Flowing Golden Intelligence Streams from Victor -> Julian:
  // 1) 49.58s: "HOW THEY THINK"
  // 2) 51.00s: "WHAT THEY WANT"
  // 3) 52.08s: "WHAT THEY'RE HIDING"
  const streams = [
    { start: 49.5, y: 620, title: 'HOW THEY THINK', sub: 'Decision triggers mapped', col: '#f6c453' },
    { start: 50.95, y: 745, title: 'WHAT THEY WANT', sub: 'Appetite & ego leverage', col: '#38bdf8' },
    { start: 52.05, y: 870, title: 'WHAT THEY’RE HIDING', sub: 'True constraints decoded', col: '#34d399' },
  ];

  for (let i = 0; i < streams.length; i++) {
    const st = streams[i];
    const pop = easeOutBack(clamp((t - st.start) / 0.38, 0, 1), 1.2);
    if (pop <= 0.02) continue;

    ctx.save();
    ctx.strokeStyle = hexToRgba(st.col, 0.55 * clamp(pop, 0, 1));
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(765, 980 + i * 55);
    ctx.quadraticCurveTo(560, st.y, 355, 965);
    ctx.stroke();
    ctx.setLineDash([]);

    drawHudTag(ctx, 555, st.y, st.title, st.sub, st.col, pop);
    ctx.restore();
  }

  if (t < 49.3) {
    const pPower = easeOutBack(clamp((t - 44.3) / 0.42, 0, 1), 1.2);
    drawHudTag(ctx, 540, 560, 'POWER OF BEING UNDERESTIMATED', 'Invisible leverage', '#f6c453', pPower);
  }

  ctx.restore();
}

// ============================================================================
// SHOT 8 (53.45s - 59.25s): "Smartest person isn't the one proving how much they know"
// ============================================================================
function renderShot8_LoudProvingVsQuietStillness(ctx, t) {
  // Controlled slow pull-back making Victor's frantic whiteboard boasting look small beside Julian's calm stillness
  const pull = smoothRange(53.45, 59.1, t);
  const cam = {
    panX: lerp(24, -18, pull),
    panY: 0,
    zoom: lerp(1.09, 1.0, pull),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#141318');
  bg.addColorStop(1, '#0c0b0e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Cluttered Presentation Screen & Frantic Boasting Victor ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.65);

  // Cluttered glowing wall presentation board behind Victor
  ctx.fillStyle = '#1b202c';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 455, 470, 515, 360, 14);
  ctx.fill();
  ctx.stroke();

  // Noisy tangled red/grey boast charts on Victor's board
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.58)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const px = 490 + i * 24;
    const py = 670 + Math.sin(i * 1.9 + t * 6) * 65;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Victor waving both arms frantically at the board trying to prove how much he knows!
  drawExecutiveCharacter(ctx, {
    role: 'victor',
    x: 735,
    y: 1215,
    scale: 0.82,
    time: t,
    pose: 'standing',
    headTurn: -0.25,
    chinLift: 0.45,
    expression: 'boasting',
    viewerLeftHand: {
      x: 615 + Math.sin(t * 7.5) * 32,
      y: 865 + Math.cos(t * 6.5) * 28,
    },
    leftHandPose: 'point',
    viewerRightHand: {
      x: 845 - Math.cos(t * 7.0) * 28,
      y: 940 + Math.sin(t * 6.2) * 24,
    },
    rightHandPose: 'open',
    rimAlpha: 0.22,
  });

  drawHudTag(
    ctx,
    715,
    415,
    'LOUDLY PROVING',
    'Showing every card for validation',
    '#ef4444',
    smoothRange(56.4, 57.1, t)
  );
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian in Rock-Steady Held Composure at Foreground Table ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Julian calmly places his fountain pen parallel beside his closed leather notebook and folds his hands
  const setPenDown = smoothRange(54.2, 56.2, t);

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 310,
    y: 1365,
    scale: 1.06,
    time: t,
    pose: 'seated',
    seatDir: 1,
    headTurn: 0.12,
    gazeX: 0.18,
    expression: 'quietSmile',
    viewerLeftHand: { x: 265, y: 1285 },
    viewerRightHand: {
      x: lerp(395, 345, setPenDown),
      y: lerp(1245, 1285, setPenDown),
    },
    rightProp: setPenDown < 0.75 ? 'fountainPen' : null,
    rimColor: '#f6c453',
    rimAlpha: 0.54,
    rimSide: 1,
  });

  // Foreground Walnut Table Edge
  const tGrad = ctx.createLinearGradient(60, 1310, 620, 1390);
  tGrad.addColorStop(0, '#4e2f1d');
  tGrad.addColorStop(1, '#21120a');
  ctx.fillStyle = tGrad;
  drawRoundedRect(ctx, 65, 1312, 560, 56, 10);
  ctx.fill();

  ctx.restore();
}

// ============================================================================
// SHOT 9 (59.25s - End): "The one who knows exactly how much to show."
// ============================================================================
function renderShot9_ExactAmountToShowFinale(ctx, t, duration) {
  // Subtle intimate push-in settling to a rock-solid poster hold at 61.9s
  const push = smoothRange(59.25, 61.9, t);
  const cam = {
    panX: 0,
    panY: lerp(14, -14, push),
    zoom: lerp(1.0, 1.08, push),
  };

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  bg.addColorStop(0, '#17120e');
  bg.addColorStop(0.55, '#221a13');
  bg.addColorStop(1, '#0e0b09');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // --- BACKGROUND PLANE (0.55x): Golden Night Skyline & Sovereign King Crest ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 0.55);
  drawSkylineBackdrop(ctx, t, 0.65);
  drawSpotlightCone(ctx, 540, 260, 1580, 95, 760, '#f6c453', 0.28);
  drawStauntonKing(ctx, 540, 525, 2.05, '#f6c453', 0.24);
  ctx.restore();

  // --- MIDGROUND PLANE (1.0x): Julian Revealing Just a Measured Glimpse of the Golden King ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.0);

  // Calibration Visual Bar above Julian (60.2s+): "SHOWN: 15%  |  HELD IN RESERVE: 85%"
  const meterIn = easeOutCubic(clamp((t - 59.8) / 0.65, 0, 1));
  if (meterIn > 0.02) {
    ctx.save();
    ctx.globalAlpha = meterIn;
    const mx = 540;
    const my = 705;
    ctx.fillStyle = 'rgba(16, 13, 11, 0.90)';
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.65)';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, mx - 330, my - 78, 660, 156, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f6c453';
    ctx.font = `800 22px 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('CALIBRATED DISCLOSURE', mx, my - 34);

    // Split bar: 18% bright gold ("SHOWN") vs 82% deep obsidian-gold ("HELD IN RESERVE")
    drawRoundedRect(ctx, mx - 275, my - 6, 550, 26, 13);
    ctx.fillStyle = '#26201a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const showW = lerp(40, 115, smoothRange(60.1, 61.5, t));
    ctx.fillStyle = '#f6c453';
    drawRoundedRect(ctx, mx - 275, my - 6, showW, 26, 13);
    ctx.fill();

    ctx.fillStyle = 'rgba(245, 239, 230, 0.85)';
    ctx.font = `600 16px 'Inter', sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('15% SHOWN', mx - 272, my + 50);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f6c453';
    ctx.fillText('85% HELD IN RESERVE', mx + 272, my + 50);
    ctx.restore();
  }

  // Julian lifts the gleaming Golden Chess King cleanly to chest/lapel height with composed mastery
  const revealKing = smoothRange(59.45, 61.15, t);

  drawExecutiveCharacter(ctx, {
    role: 'julian',
    x: 540,
    y: 1495,
    scale: 1.16,
    time: t,
    pose: 'standing',
    showLegs: false,
    headTurn: lerp(0.18, 0.0, revealKing),
    headTilt: -0.02,
    gazeX: 0,
    gazeY: 0,
    lidOpen: 1.04,
    expression: 'quietSmile',
    viewerLeftHand: { x: 425, y: 1455 },
    viewerRightHand: {
      x: lerp(655, 705, revealKing),
      y: lerp(1455, 1320, revealKing),
    },
    rightProp: 'goldKing',
    rimColor: '#fde68a',
    rimAlpha: 0.62,
    rimSide: 1,
  });

  // Closing Sovereign Plaque
  const outroPop = easeOutBack(clamp((t - 60.8) / 0.5, 0, 1), 1.15);
  if (outroPop > 0.02) {
    drawHudTag(
      ctx,
      540,
      1730,
      'KNOW EXACTLY HOW MUCH TO SHOW',
      'True intelligence needs no applause',
      '#f6c453',
      outroPop
    );
  }

  ctx.restore();

  // --- FOREGROUND PLANE (1.48x) ---
  ctx.save();
  applyParallaxCamera(ctx, cam, 1.48);
  drawAmbientMotes(ctx, t, 22, '#fde68a', 0.42);
  ctx.restore();
}
