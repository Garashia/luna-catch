// Positions are in cabinet units. A positive Z points towards the player.
export const BACK_HEIGHT = 0.62;
export const TOP = 4.85;
export const SLOTS = [
  [-3, 1],
  [-1, 1],
  [1, 1],
  [3, 1],
  [-3.9, -1.05],
  [-1.4, -1.05],
  [1.4, -1.05],
  [3.9, -1.05],
];
export const CHUTE = { x: -4.35, z: 1.65 };
export const LIMITS = { x: 4.2, z: 1.48 };
const POSES = [
  [0.22, -0.09],
  [-0.12, 0.05],
  [0.13, -0.075],
  [-0.22, 0.085],
  [0.25, 0.075],
  [0.1, -0.085],
  [-0.18, 0.06],
  [-0.23, -0.04],
];
const DT = 1 / 120;
const HANG = 1.4;
const GRIP = 0.77;
const NO_RESPONSE = 4;
const KINEMATIC = 2;
const DOLL = 1,
  BED = 2,
  TIP = 4;
const clamp = (x, max = 1) => Math.min(max, Math.max(-max, x));
const smooth = (x) => x * x * (3 - 2 * x);
const ease = (x) => x * x * x * (10 + x * (6 * x - 15));
const mix = (a, b, t) => a + (b - a) * t;

/**
 * A is the resolved Ammo module. Call step(elapsedSeconds) from the render loop.
 * All reported positions are world coordinates. Objects stay stable across reset().
 */
export function createGame(A, onEvent = () => {}) {
  const owned = [],
    bodies = [];
  const own = (obj) => (owned.push(obj), obj);
  const config = own(new A.btDefaultCollisionConfiguration());
  const dispatcher = own(new A.btCollisionDispatcher(config));
  const broadphase = own(new A.btDbvtBroadphase());
  const solver = own(new A.btSequentialImpulseConstraintSolver());
  const world = own(new A.btDiscreteDynamicsWorld(dispatcher, broadphase, solver, config));
  const vector = own(new A.btVector3(0, 0, 0));
  const lever = own(new A.btVector3(0, 0, 0));
  const quaternion = own(new A.btQuaternion(0, 0, 0, 1));
  const transform = own(new A.btTransform());
  function v(x, y, z) {
    vector.setValue(x, y, z);
    return vector;
  }
  function at(x, y, z) {
    transform.setIdentity();
    transform.setOrigin(v(x, y, z));
    return transform;
  }
  world.setGravity(v(0, -11.8, 0));
  function rigid(shape, mass, group, index, x, y, z) {
    const motion = own(new A.btDefaultMotionState(at(x, y, z)));
    const inertia = v(0, 0, 0);
    if (mass) shape.calculateLocalInertia(mass, inertia);
    const info = new A.btRigidBodyConstructionInfo(mass, motion, shape, inertia);
    const body = own(new A.btRigidBody(info));
    A.destroy(info);
    body.setUserIndex(index);
    body.setRestitution(group === BED ? 0.75 : 0.5);
    body.setFriction(group === BED ? 0.28 : 0.14);
    if (group === TIP) {
      // Soft pads report actual Bullet contact points. Capping their impact
      // prevents a descending motor from catapulting the entire rack.
      body.setCollisionFlags(KINEMATIC | NO_RESPONSE);
      body.setActivationState(4); // DISABLE_DEACTIVATION
    }
    world.addRigidBody(body, group, group === DOLL ? DOLL | BED | TIP : DOLL);
    bodies.push(body);
    return body;
  }

  function box(x, y, z, hx, hy, hz) {
    rigid(own(new A.btBoxShape(v(hx, hy, hz))), 0, BED, -1, x, y, z);
  }
  box(0, -0.25, 0, 5, 0.25, 2.3);
  box(0, BACK_HEIGHT / 2, -1.15, 5, BACK_HEIGHT / 2, 1.15);
  for (const side of [-1, 1]) {
    box(5.1 * side, 2, 0, 0.1, 3, 2.3);
    box(0, 2, 2.4 * side, 5, 3, 0.1);
  }
  const pad = own(new A.btSphereShape(0.18));
  const tips = [-1, 1].map((_, i) => rigid(pad, 0, TIP, 100 + i, 0, TOP, 0));
  const silhouette = own(new A.btCompoundShape());
  for (const [y, radius] of [
    [0.35, 0.61],
    [-0.27, 0.37],
    [-0.57, 0.33],
  ]) {
    silhouette.addChildShape(at(0, y, 0), own(new A.btSphereShape(radius)));
  }
  const claw = {};
  const dolls = SLOTS.map(([x, z], id) => ({ id, visible: true, x, z }));
  const rack = dolls.map((d, i) => {
    const [yaw, roll] = POSES[i];
    const y = (d.z < 0 ? BACK_HEIGHT : 0) + 0.9;
    const mass = 0.6 + 0.015 * (i % 3);
    const body = rigid(silhouette, mass, DOLL, i, d.x, y, d.z);
    body.setDamping(0.12, 0.58);
    quaternion.setEulerZYX(roll, yaw, -0.13);
    const pose = [quaternion.x(), quaternion.y(), quaternion.z(), quaternion.w()];
    return { d, body, mass, pose, x: d.x, y, z: d.z, taps: 0 };
  });

  function sync({ d, body }) {
    const tr = body.getWorldTransform();
    const p = tr.getOrigin();
    tr.getBasis().getRotation(quaternion);
    d.x = p.x();
    d.y = p.y();
    d.z = p.z();
    d.qx = quaternion.x();
    d.qy = quaternion.y();
    d.qz = quaternion.z();
    d.qw = quaternion.w();
  }
  function place(slot, height = 0) {
    const { d, body, pose, x, y, z } = slot;
    slot.taps = 0;
    d.visible = true;
    at(x, y + height, z);
    quaternion.setValue(...pose);
    transform.setRotation(quaternion);
    body.setCollisionFlags(0);
    body.setCenterOfMassTransform(transform);
    body.getMotionState().setWorldTransform(transform);
    body.setLinearVelocity(v(0, 0, 0));
    body.setAngularVelocity(vector);
    body.clearForces();
    body.activate(true);
    sync(slot);
  }

  // Like a shallow foam nest: a loose figure can rock and bounce, then rights
  // itself. Use the vector part of rest * inverse(current) for the torque.
  function cradle(slot) {
    const { d, body, pose, mass, x, z } = slot;
    if (!body.isActive()) return;
    const vel = body.getLinearVelocity();
    if (slot === falling) {
      // A tapered chute damps the sideways throw. Gravity still drives the fall.
      body.applyCentralForce(
        v(
          mass * (125 * (CHUTE.x - d.x) - 20 * vel.x()),
          0,
          mass * (125 * (CHUTE.z - d.z) - 20 * vel.z()),
        ),
      );
    } else if (slot !== held) {
      body.applyCentralForce(
        v(mass * (30 * (x - d.x) - 6.3 * vel.x()), 0, mass * (30 * (z - d.z) - 6.3 * vel.z())),
      );
    }
    const [a, b, c, w] = pose;
    const { qx, qy, qz, qw } = d;
    const k = (slot === held ? 27 : 32) * Math.sign(a * qx + b * qy + c * qz + w * qw);
    const damping = slot === held ? 5.1 : 3.5;
    const spin = body.getAngularVelocity();
    body.applyTorque(
      v(
        k * (a * qw - w * qx - b * qz + c * qy) - damping * spin.x(),
        k * (b * qw - w * qy - c * qx + a * qz) - 2.2 * spin.y(),
        k * (c * qw - w * qz - a * qy + b * qx) - damping * spin.z(),
      ),
    );
  }

  let phase, time, remainder, inputX, inputZ, vx, vz, startX, startZ, bottom;
  let joint,
    held,
    falling,
    carryTime,
    returnTime,
    disposed = false;
  function enter(next) {
    phase = next;
    time = 0;
    startX = claw.railX;
    startZ = claw.railZ;
    if (phase === 'return') returnTime = falling ? 0.89 : 0.68;
  }
  function detach() {
    if (!joint) return;
    world.removeConstraint(joint);
    A.destroy(joint);
    joint = held = null;
  }
  function reset() {
    if (disposed) return;
    detach();
    falling = null;
    remainder = inputX = inputZ = vx = vz = 0;
    Object.assign(claw, { railX: 0, railZ: 0, x: 0, y: TOP, z: 0, closed: 0 });
    for (const slot of rack) place(slot);
    enter('aim');
  }
  function move(x, z) {
    const norm = Math.max(1, Math.hypot(x, z));
    inputX = x / norm;
    inputZ = z / norm;
  }
  function drop() {
    if (disposed || phase !== 'aim') return false;
    inputX = inputZ = 0;
    for (const slot of rack) slot.taps = 0;
    bottom = (claw.railZ < 0 ? BACK_HEIGHT : 0) + 0.9 + HANG;
    enter('lower');
    onEvent('drop', null);
    return true;
  }

  // At most one soft knock per finger per figure. The contact mask also
  // distinguishes marginal single-pad catches from full two-pad grips.
  function sense() {
    for (let i = 0; i < dispatcher.getNumManifolds(); ++i) {
      const m = dispatcher.getManifoldByIndexInternal(i);
      const a = m.getBody0().getUserIndex(),
        b = m.getBody1().getUserIndex();
      const finger = Math.max(a, b) - 100;
      const slot = rack[Math.min(a, b)];
      if (finger < 0 || !slot || slot.taps & (1 << finger)) continue;
      for (let j = 0; j < m.getNumContacts(); ++j) {
        const point = m.getContactPoint(j);
        if (point.getDistance() > 0) continue;
        slot.taps |= 1 << finger;
        const p = a < 100 ? point.getPositionWorldOnA() : point.getPositionWorldOnB();
        const { d, body } = slot;
        body.activate(true);
        lever.setValue(p.x() - d.x, p.y() - d.y, p.z() - d.z);
        body.applyImpulse(v((finger ? -1 : 1) * 0.062, -0.043, (d.z - p.z()) * 0.14), lever);
        break;
      }
    }
  }
  function pinch() {
    let radius = 0.81;
    for (const slot of rack) {
      if (!slot.taps) continue;
      const d = slot.d;
      const dx = claw.x - d.x,
        dz = claw.z - d.z;
      const distance = Math.hypot(dx, dz, claw.y - HANG - d.y);
      if (distance < radius) {
        radius = distance;
        held = slot;
      }
    }
    if (held) {
      const { d, body, mass, taps } = held;
      // A grip away from the crown produces an off-axis torque. The impulse
      // limit is per solver step. The grasp fails only if the joint stretches.
      const x = (claw.x - d.x) * 0.48,
        z = (claw.z - d.z) * 0.48;
      joint = new A.btPoint2PointConstraint(body, v(x, GRIP, z));
      const strength = (56 - 85 * radius * radius) * (taps === 3 ? 1 : 0.89);
      joint.get_m_setting().set_m_impulseClamp(Math.max(3, strength) * mass * DT);
      joint.setPivotB(v(claw.x, claw.y - HANG + GRIP, claw.z));
      body.activate(true);
      world.addConstraint(joint, true);
      onEvent('grab', d.id);
    }
    enter('lift');
  }

  function advance() {
    time += DT;
    if (phase === 'aim') {
      claw.railX = clamp(claw.railX + inputX * DT * 3.35, LIMITS.x);
      claw.railZ = clamp(claw.railZ + inputZ * DT * 2.65, LIMITS.z);
    } else if (phase === 'lower') {
      const t = Math.min(1, time / 0.76);
      claw.y = mix(TOP, bottom, smooth(t));
      if (t === 1) {
        enter('close');
        onEvent('close', null);
      }
    } else if (phase === 'close') {
      claw.closed = smooth(Math.min(1, time / 0.34));
    } else if (phase === 'lift') {
      const t = Math.min(1, time / 0.84);
      claw.y = mix(bottom, TOP, ease(t));
      if (t === 1) {
        if (held) {
          carryTime = 0.72 + Math.hypot(startX - CHUTE.x, startZ - CHUTE.z) * 0.15;
          enter('carry');
        } else {
          enter('return');
          onEvent('miss', null);
        }
      }
    } else if (phase === 'carry') {
      const t = Math.min(1, time / carryTime);
      claw.railX = mix(startX, CHUTE.x, smooth(t));
      claw.railZ = mix(startZ, CHUTE.z, smooth(t));
      if (t === 1) enter('release');
    } else if (phase === 'release') {
      claw.closed = 1 - smooth(Math.min(1, time / 0.32));
      if (held && time >= 0.11) {
        falling = held;
        detach();
        // Open only the prize's exit. Other figures still see the full floor.
        falling.body.setCollisionFlags(NO_RESPONSE);
      }
    } else if (phase === 'return') {
      const t = Math.min(1, time / returnTime);
      claw.closed = 1 - smooth(Math.min(1, time / 0.24));
      claw.railX = mix(startX, 0, smooth(t));
      claw.railZ = mix(startZ, 0, smooth(t));
      if (falling && t >= 0.55) {
        place(falling, 0.41);
        falling = null;
      }
      if (t === 1) {
        enter('aim');
        onEvent('ready', null);
      }
    }

    // The trolley can stop instantly. The suspended carriage cannot.
    const k = held ? 166 : 232;
    vx += (k * (claw.railX - claw.x) - 11 * vx) * DT;
    vz += (k * (claw.railZ - claw.z) - 11 * vz) * DT;
    claw.x += vx * DT;
    claw.z += vz * DT;
    // Follow the rubber pads in makeFinger() around the two moving hinges.
    const angle = 0.371 * claw.closed;
    const spread = 0.31 + 0.559 * Math.cos(angle) - 1.281 * Math.sin(angle);
    const y = claw.y - 0.12 * claw.closed - 1.281 * Math.cos(angle) - 0.559 * Math.sin(angle);
    tips[0].getMotionState().setWorldTransform(at(claw.x - spread, y, claw.z));
    tips[1].getMotionState().setWorldTransform(at(claw.x + spread, y, claw.z));
    if (joint) joint.setPivotB(v(claw.x, claw.y - HANG + GRIP, claw.z));
    for (const slot of rack) cradle(slot);
    world.stepSimulation(DT, 0);
    for (const slot of rack) sync(slot);
    if (phase === 'lower' || phase === 'close') sense();
    if (phase === 'close' && time >= 0.36) pinch();
    if (phase === 'lift' && held && claw.y - HANG - held.d.y > 0.24) {
      const id = held.d.id;
      detach();
      onEvent('slip', id);
    }
    if (falling) {
      if (falling.d.y < -1.3) falling.d.visible = false;
      if (phase === 'release' && falling.d.y < 0.16) {
        enter('return');
        onEvent('win', falling.d.id);
      }
    }
  }
  function step(seconds) {
    if (disposed || !Number.isFinite(seconds) || seconds <= 0) return;
    remainder += Math.min(0.25, seconds);
    while (remainder + 1e-10 >= DT && !disposed) {
      remainder -= DT;
      advance();
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    detach();
    for (const body of bodies) world.removeRigidBody(body);
    for (const obj of owned.reverse()) A.destroy(obj);
  }
  reset();
  return {
    dolls,
    claw,
    get phase() {
      return phase;
    },
    move,
    drop,
    step,
    reset,
    dispose,
  };
}
