import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, RotateCw } from 'lucide-react';
import { flatTone } from './flatTone';
import './Estate3D.css';

// A turntable 3D model of the estate. Each building is a box of CSS faces;
// the flats are lit windows on its front. It spins slowly by itself and
// turns when dragged with a mouse or finger.
//
// buildings: [{ id, name, status: { tone, label }, floors: [{ floor, units }] }]
//   units: [{ id, label, openReportCount, dangerCount, hasOpenRecurrenceAlert }]

const FLOOR = 40;
const GROUND = 34;
const TOP = 10;
const WINDOW_W = 32;
const WINDOW_GAP = 12;
const PAD = 14;
const DEPTH = 120;
const SPACING = 70;
const MARGIN = 50;
const TILT = 58;
const SPIN_DEG_PER_MS = 0.006; // one turn a minute

// The API has no building style yet, so the looks take turns
const LOOKS = [
  { // Brick, stepped rooftop boxes
    front: '#8e4a3c', side: '#6f372d', back: '#7a4034', left: '#844436',
    roof: '#b9958a', edge: '#7a4034', glass: '#3a2c2c', kind: 'brick',
  },
  { // Grey render, timber fins, black roof canopy
    front: '#d8d4cb', side: '#b5b0a5', back: '#bdb8ad', left: '#cbc6bc',
    roof: '#e8e4dc', edge: '#9c978c', glass: '#5c6673', kind: 'timber',
  },
  { // White tower, terracotta strip, rooftop frame
    front: '#f4f1ea', side: '#d6d0c3', back: '#dcd6ca', left: '#ebe7de',
    roof: '#fbf9f4', edge: '#cfc8b8', glass: '#5c6673', kind: 'white',
  },
];

const WINDOW_COLOR = { clear: null, fault: '#fbb315', danger: '#e3261a' };
const WINDOW_GLOW = {
  clear: 'inset 0 -6px 0 rgba(255, 255, 255, 0.08)',
  fault: '0 0 12px 3px rgba(251, 179, 21, 0.75)',
  danger: '0 0 12px 3px rgba(255, 70, 50, 0.8)',
};
const WOOD = 'linear-gradient(90deg, #b8743e, #d39256)';
const RAIL = 'repeating-linear-gradient(90deg, rgba(20,20,20,.85) 0 2px, transparent 2px 6px)';

const applyAngle = (element, degrees) => {
  element?.style.setProperty('--a', `${degrees}deg`);
};


// Plain windows for the walls without flats
const plainWindows = (length, perFloor, floorCount, height, glass) => {
  const bits = [];
  const pad = 16;
  const gap = 14;
  const width = (length - pad * 2 - gap * (perFloor - 1)) / perFloor;

  for (let floor = 1; floor <= floorCount; floor += 1) {
    for (let i = 0; i < perFloor; i += 1) {
      bits.push({
        x: pad + i * (width + gap),
        y: height - GROUND - floor * FLOOR + 10,
        w: width,
        h: 20,
        bg: glass,
      });
    }
  }
  return bits;
};

const makeBox = (box) => ({
  z: 0,
  parapet: 0,
  edge: 'transparent',
  frontBits: [],
  sideBits: [],
  backBits: [],
  leftBits: [],
  windows: [],
  ...box,
  back: box.back || box.side,
  left: box.left || box.front,
});

// Turns buildings into positioned boxes on a ground plot
const buildScene = (buildings) => {
  const columns = Math.min(3, Math.max(1, buildings.length));
  const rows = Math.ceil(buildings.length / columns);
  const footprints = buildings.map((building) => {
    const perFloor = Math.max(1, ...building.floors.map((f) => f.units.length));
    return {
      w: PAD * 2 + perFloor * WINDOW_W + (perFloor - 1) * WINDOW_GAP,
      d: DEPTH,
      floors: building.floors.length,
      perFloor,
    };
  });

  const columnWidth = Math.max(...footprints.map((f) => f.w));
  const groundW = MARGIN * 2 + columns * columnWidth + (columns - 1) * SPACING;
  const groundD = MARGIN * 2 + rows * DEPTH + (rows - 1) * SPACING + 40;

  const boxes = [
    makeBox({ key: 'ground', x: 0, y: 0, w: groundW, d: groundD, h: 14, z: -14, roof: '#efe9da', front: '#cfc6ad', side: '#bdb39a' }),
    makeBox({ key: 'path', x: 0, y: groundD - 46, w: groundW, d: 32, h: 1, roof: '#d9d1bb', front: '#d9d1bb', side: '#d9d1bb' }),
  ];
  for (let c = 1; c < columns; c += 1) {
    boxes.push(makeBox({
      key: `walk-${c}`,
      x: MARGIN + c * columnWidth + (c - 1) * SPACING + SPACING / 2 - 15,
      y: 0, w: 30, d: groundD - 46, h: 1,
      roof: '#d9d1bb', front: '#d9d1bb', side: '#d9d1bb',
    }));
  }

  let tallest = 0;

  buildings.forEach((building, index) => {
    const look = LOOKS[index % LOOKS.length];
    const fp = footprints[index];
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = MARGIN + column * (columnWidth + SPACING) + (columnWidth - fp.w) / 2;
    const y = MARGIN + row * (DEPTH + SPACING);
    const height = GROUND + fp.floors * FLOOR + TOP;
    tallest = Math.max(tallest, height);

    const frontBits = [
      // Entrance door and lobby glass
      { x: fp.w / 2 - 14, y: height - GROUND + 6, w: 28, h: GROUND - 6, bg: '#2a2f36', z: 1 },
      { x: PAD, y: height - GROUND + 10, w: fp.w / 2 - PAD - 22, h: 16, bg: '#5c6673', z: 1 },
      { x: fp.w / 2 + 22, y: height - GROUND + 10, w: fp.w / 2 - PAD - 22, h: 16, bg: '#5c6673', z: 1 },
    ];
    const sideBits = plainWindows(fp.d, 2, fp.floors, height, look.glass);
    const backBits = plainWindows(fp.w, fp.perFloor, fp.floors, height, look.glass);
    const leftBits = plainWindows(fp.d, 2, fp.floors, height, look.glass);

    if (look.kind === 'timber') {
      const finHeight = height - TOP - GROUND;
      frontBits.push({ x: 0, y: TOP, w: 8, h: finHeight, bg: WOOD, z: 2 });
      frontBits.push({ x: fp.w - 8, y: TOP, w: 8, h: finHeight, bg: WOOD, z: 2 });
      sideBits.push({ x: fp.d / 2 - 13, y: TOP, w: 26, h: finHeight, bg: WOOD });
      backBits.push({ x: fp.w / 2 - 13, y: TOP, w: 26, h: finHeight, bg: WOOD });
    }
    if (look.kind === 'white') {
      sideBits.push({ x: fp.d / 2 - 12, y: 0, w: 24, h: height, bg: '#b2573c' });
      leftBits.push({ x: fp.d / 2 - 12, y: 0, w: 24, h: height, bg: '#b2573c' });
    }

    // Floors top to bottom in the data; draw from the ground up
    const windows = [];
    const floorsBottomUp = [...building.floors].reverse();
    floorsBottomUp.forEach((floor, level) => {
      const bandTop = height - GROUND - (level + 1) * FLOOR;
      floor.units.forEach((unit, i) => {
        const tone = flatTone(unit);
        const wx = PAD + i * (WINDOW_W + WINDOW_GAP);
        windows.push({
          unit,
          tone,
          x: wx,
          y: bandTop + 8,
          w: WINDOW_W,
          h: 24,
          bg: WINDOW_COLOR[tone] || look.glass,
          glow: WINDOW_GLOW[tone],
        });

        // Balconies give each look its own rhythm
        const balconyColumn =
          look.kind === 'brick' ? (level % 2 ? fp.perFloor - 1 : -1)
            : look.kind === 'timber' ? 0
              : Math.floor(fp.perFloor / 2);
        if (i === balconyColumn) {
          frontBits.push({
            x: wx - 4, y: bandTop + 22, w: WINDOW_W + 8, h: 12,
            bg: RAIL, top: '2px solid #1b1b1b', z: 10,
          });
        }
      });
    });

    boxes.push(makeBox({
      key: building.id,
      building,
      x, y, w: fp.w, d: fp.d, h: height,
      roof: look.roof, front: look.front, side: look.side, back: look.back, left: look.left,
      parapet: 5, edge: look.edge,
      frontBits, sideBits, backBits, leftBits, windows,
    }));

    // Rooftop silhouettes
    if (look.kind === 'brick') {
      for (let rx = 12; rx + 36 <= fp.w - 6; rx += 50) {
        boxes.push(makeBox({
          key: `${building.id}-roof-${rx}`,
          x: x + rx, y: y + fp.d - 34, w: 36, d: 30, h: 18, z: height,
          roof: '#b9958a', front: '#8e4a3c', side: '#6f372d',
        }));
      }
    }
    if (look.kind === 'timber') {
      boxes.push(makeBox({ key: `${building.id}-canopy`, x: x - 6, y: y - 6, w: fp.w + 12, d: fp.d + 12, h: 4, z: height, roof: '#2b2b2b', front: '#1f1f1f', side: '#161616' }));
      boxes.push(makeBox({ key: `${building.id}-plant`, x: x + 20, y: y + 20, w: 50, d: 40, h: 16, z: height + 4, roof: '#e8e4dc', front: '#cfcac0', side: '#aea99e' }));
    }
    if (look.kind === 'white') {
      const white = { roof: '#fbf9f4', front: '#f4f1ea', side: '#d6d0c3' };
      const fx = x + fp.w - 80;
      boxes.push(makeBox({ key: `${building.id}-room`, x: fx, y: y + 20, w: 60, d: 50, h: 22, z: height, ...white, front: '#ece8df' }));
      boxes.push(makeBox({ key: `${building.id}-post1`, x: fx, y: y + 20, w: 6, d: 50, h: 40, z: height, ...white }));
      boxes.push(makeBox({ key: `${building.id}-post2`, x: fx + 54, y: y + 20, w: 6, d: 50, h: 40, z: height, ...white }));
      boxes.push(makeBox({ key: `${building.id}-beam`, x: fx, y: y + 20, w: 60, d: 6, h: 6, z: height + 40, ...white }));
    }
  });

  return { boxes, groundW, groundD, tallest };
};

function Face({ className, style, bits, children }) {
  return (
    <div className={`e3d-p3d ${className}`} style={style}>
      {bits.map((bit, index) => (
        <div
          key={index}
          className="e3d-p3d"
          style={{
            left: bit.x,
            top: bit.y,
            width: bit.w,
            height: bit.h,
            background: bit.bg,
            borderTop: bit.top || 'none',
            transform: `translateZ(${bit.z || 1}px)`,
          }}
        />
      ))}
      {children}
    </div>
  );
}

function Estate3D({ buildings, selectedId, onSelectFlat, width }) {
  const stageRef = useRef(null);
  const angle = useRef(45);
  const drag = useRef(null);
  const hover = useRef(false);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  const { boxes, groundW, groundD, tallest } = useMemo(
    () => buildScene(buildings),
    [buildings]
  );

  // Fit the whole plot, at any angle, into the available width
  const diagonal = Math.hypot(groundW, groundD);
  const scale = Math.min(1, (width - 16) / diagonal);
  const rise = (tallest + 90) * Math.sin((TILT * Math.PI) / 180);
  const stageHeight = Math.round((diagonal * Math.cos((TILT * Math.PI) / 180) + rise) * scale + 70);
  const centerOffset = (rise * scale) / 2;

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Slow turntable; stopped while dragging, hovering, paused, or when the
  // person has asked their device for reduced motion
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let last = null;
    let frame;

    const tick = (now) => {
      const still = drag.current || hover.current || pausedRef.current || reduce?.matches;
      if (last !== null && !still) {
        angle.current += (now - last) * SPIN_DEG_PER_MS;
        applyAngle(stageRef.current, angle.current);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };

    applyAngle(stageRef.current, angle.current);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const handlePointerDown = (event) => {
    drag.current = { x: event.clientX, start: angle.current, id: event.pointerId, moved: false };
  };

  const handlePointerMove = (event) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;

    const dx = event.clientX - current.x;
    if (!current.moved && Math.abs(dx) > 4) {
      // A real drag, not a tap: keep the pointer until it lets go
      current.moved = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // The pointer may already be gone; turning still works without it
      }
      stageRef.current?.classList.add('e3d-dragging');
    }
    if (current.moved) {
      angle.current = current.start + dx * 0.45;
      applyAngle(stageRef.current, angle.current);
    }
  };

  const handlePointerUp = () => {
    drag.current = null;
    stageRef.current?.classList.remove('e3d-dragging');
  };

  return (
    <div
      ref={stageRef}
      className="e3d-stage"
      style={{ height: stageHeight }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') hover.current = true; }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') hover.current = false; }}
    >
      <div
        className="e3d-anchor"
        style={{ top: `calc(50% + ${centerOffset}px)`, transform: `scale(${scale})` }}
      >
        <div
          className="e3d-p3d e3d-spin"
          style={{ left: -groundW / 2, top: -groundD / 2, width: groundW, height: groundD }}
        >
          {boxes.map((box) => (
            <div
              key={box.key}
              className="e3d-p3d"
              style={{ left: box.x, top: box.y, width: box.w, height: box.d, transform: `translateZ(${box.z}px)` }}
            >
              {/* Roof */}
              <div
                className="e3d-p3d"
                style={{
                  left: 0, top: 0, width: box.w, height: box.d,
                  background: box.roof,
                  boxShadow: `inset 0 0 0 ${box.parapet}px ${box.edge}`,
                  transform: `translateZ(${box.h}px)`,
                }}
              />

              {/* Front, with the flats */}
              <Face
                className="e3d-front"
                style={{ top: box.d - box.h, width: box.w, height: box.h, background: box.front }}
                bits={box.frontBits}
              >
                {box.windows.map(({ unit, tone, x, y, w, h, bg, glow }) => (
                  <button
                    key={unit.id}
                    type="button"
                    className={`e3d-window${tone === 'danger' ? ' e3d-window-danger' : ''}${unit.id === selectedId ? ' e3d-window-selected' : ''}`}
                    style={{ left: x, top: y, width: w, height: h, background: bg, boxShadow: glow }}
                    aria-label={`Flat ${unit.label}, ${box.building.name}`}
                    aria-pressed={unit.id === selectedId}
                    onClick={() => onSelectFlat(unit, box.building)}
                  />
                ))}
              </Face>

              <Face
                className="e3d-side"
                style={{ top: -box.h, width: box.d, height: box.h, background: box.side, transform: `translateX(${box.w}px) translateY(${box.d}px) rotateZ(-90deg) rotateX(-90deg)` }}
                bits={box.sideBits}
              />
              <Face
                className="e3d-side"
                style={{ top: -box.h, width: box.w, height: box.h, background: box.back, transform: `translateX(${box.w}px) rotateZ(180deg) rotateX(-90deg)` }}
                bits={box.backBits}
              />
              <Face
                className="e3d-side"
                style={{ top: -box.h, width: box.d, height: box.h, background: box.left, transform: 'rotateZ(90deg) rotateX(-90deg)' }}
                bits={box.leftBits}
              />

              {/* Floating name tag that always faces the viewer */}
              {box.building && (
                <div
                  className="e3d-p3d"
                  style={{ left: box.w / 2, top: box.d / 2, width: 0, height: 0, transform: `translateZ(${box.h + 70}px)` }}
                >
                  <div className="e3d-p3d e3d-billboard">
                    <div className="e3d-tag" style={{ transform: `translateX(-50%) scale(${Math.min(1.6, 1 / scale)})` }}>
                      <span className="e3d-tag-name">{box.building.name}</span>
                      <span className={`e3d-tag-status e3d-status-${box.building.status.tone}`}>
                        {box.building.status.label}
                      </span>
                      <span className="e3d-tag-stem" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="e3d-pause"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? 'Start spinning the model' : 'Pause the spinning model'}
      >
        {paused ? <RotateCw size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
        {paused ? 'Spin' : 'Pause'}
      </button>
    </div>
  );
}

export default Estate3D;
