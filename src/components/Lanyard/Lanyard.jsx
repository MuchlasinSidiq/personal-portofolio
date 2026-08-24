/* eslint-disable react/no-unknown-property */
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

import {
  Canvas,
  extend,
  useFrame,
} from '@react-three/fiber';

import {
  Environment,
  Lightformer,
  useGLTF,
  useTexture,
} from '@react-three/drei';

import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier';

import {
  MeshLineGeometry,
  MeshLineMaterial,
} from 'meshline';

import * as THREE from 'three';

import './Lanyard.css';

/* =========================================================
   REGISTER MESHLİNE
   ========================================================= */

extend({
  MeshLineGeometry,
  MeshLineMaterial,
});

/* =========================================================
   ASSETS
   ========================================================= */

const LANYARD_TEXTURE =
  '/assets/lanyard.png';

// Model kartu 3D (hasil export/optimasi glTF-Transform).
// Taruh file card.glb di public/assets/card.glb
const CARD_MODEL =
  '/assets/card.glb';

const CARD_MODEL_ROTATION = [0, 0, 0];

// -------------------------------------------------------
// AUTO-FIT KARTU
// Dulu scale/posisi model, collider fisik, dan titik
// sambung tali masing-masing di-hardcode terpisah — itu
// sebabnya gampang "meleset" (klip nongol di tengah kartu,
// dsb) kalau proporsi card.glb beda dari perkiraan.
//
// Sekarang semuanya diturunkan otomatis dari bounding box
// ASLI model card.glb, jadi selalu konsisten:
// - TARGET_CARD_HEIGHT: tinggi kartu di "dunia fisika"
//   (satuan yang dipakai rope joint & gravity).
// - CARD_ATTACH_GAP: jarak kecil antara ujung tali & tepi
//   atas kartu (biar kliatan ada "lubang gantungan").
// Kalau masih kurang pas dengan model kamu, dua knob di
// bawah ini yang perlu diutak-atik, BUKAN angka scale
// manual lagi.
// -------------------------------------------------------
const TARGET_CARD_HEIGHT = 4.3;
const CARD_ATTACH_GAP = 0.12;
const CARD_SCALE_MULTIPLIER = 1; // knob halus kalau masih kurang pas
const CARD_EXTRA_OFFSET = [0, 0, 0]; // nudge manual kalau masih kurang pas

/* =========================================================
   MAIN LANYARD COMPONENT
   ========================================================= */

export default function Lanyard({
  position = [0, 0, 19],
  gravity = [0, -40, 0],
  fov = 22,
  transparent = true,
}) {
  return (
    <div className="lanyard-wrapper">
      <Canvas
        camera={{
          position,
          fov,
        }}
        gl={{
          alpha: transparent,
          antialias: true,
        }}
        dpr={[1, 2]}
        onCreated={({ gl }) => {
          gl.setClearColor(
            new THREE.Color(0x000000),
            transparent ? 0 : 1
          );
        }}
      >
        {/* =================================================
            LIGHT
            ================================================= */}

        <ambientLight intensity={1.8} />

        <directionalLight
          position={[4, 6, 6]}
          intensity={2}
        />

        <directionalLight
          position={[-4, 3, 4]}
          intensity={1.5}
        />

        <pointLight
          position={[0, 0, 5]}
          intensity={2}
          distance={20}
        />

        {/* =================================================
            PHYSICS
            ================================================= */}

        <Physics
          gravity={gravity}
          timeStep={1 / 60}
        >
          <Band />
        </Physics>

        {/* =================================================
            ENVIRONMENT
            ================================================= */}

        <Environment blur={0.7}>
          <Lightformer
            intensity={3}
            position={[0, 5, 5]}
            scale={[10, 5, 1]}
          />

          <Lightformer
            intensity={2}
            position={[-5, 2, 2]}
            scale={[5, 5, 1]}
          />

          <Lightformer
            intensity={2}
            position={[5, 2, 2]}
            scale={[5, 5, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
}

/* =========================================================
   BAND
   ========================================================= */

function Band() {
  /* =======================================================
     REFS
     ======================================================= */

  const band = useRef();

  const fixed = useRef();
  const joint1 = useRef();
  const joint2 = useRef();
  const joint3 = useRef();

  const card = useRef();

  /* =======================================================
     STATE
     ======================================================= */

  // dragTarget menyimpan ref rigid body mana yang sedang
  // ditarik (card ATAU salah satu titik tali/joint).
  // null artinya tidak ada yang sedang ditarik.
  const [dragTarget, setDragTarget] = useState(null);

  const [hovered, setHovered] = useState(false);

  /* =======================================================
     DRAG
     ======================================================= */

  const dragOffset = useRef(
    new THREE.Vector3()
  );

  const pointerPosition = new THREE.Vector3();

  const direction = new THREE.Vector3();

  // Dipakai untuk menghitung kecepatan gerak pointer saat
  // drag, supaya waktu kartu dilepas dia bisa "dilempar"
  // (fling) dan berputar (spin) secara natural, bukan cuma
  // jatuh diam.
  const lastDragPoint = useRef(new THREE.Vector3());
  const dragVelocity = useRef(new THREE.Vector3());

  /* =======================================================
     TEXTURES
     ======================================================= */

  const lanyardTexture =
    useTexture(LANYARD_TEXTURE);

  lanyardTexture.wrapS =
    THREE.RepeatWrapping;

  lanyardTexture.wrapT =
    THREE.RepeatWrapping;

  lanyardTexture.repeat.set(1, 3);

  /* =======================================================
     MODEL KARTU (card.glb)
     Di-clone supaya aman kalau komponen ini pernah
     di-render lebih dari sekali (useGLTF nge-cache scene
     yang sama untuk semua instance).
     ======================================================= */

  const { scene: cardModelScene } =
    useGLTF(CARD_MODEL);

  const clonedCardScene = useMemo(
    () => cardModelScene.clone(true),
    [cardModelScene]
  );

  /* =======================================================
     AUTO-FIT: hitung scale, offset posisi, ukuran collider,
     dan titik sambung tali langsung dari bounding box asli
     model card.glb. Ini satu-satunya "sumber kebenaran"
     ukuran kartu — semua bagian lain (collider, klip, ujung
     tali) mengikuti angka ini, jadi nggak akan pernah
     "meleset" satu sama lain lagi.
     ======================================================= */

  const cardFit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(
      clonedCardScene
    );

    const size = new THREE.Vector3();
    box.getSize(size);

    const center = new THREE.Vector3();
    box.getCenter(center);

    // Jaga-jaga kalau model kosong/aneh, jangan sampai
    // scale jadi Infinity atau NaN.
    const safeHeight =
      size.y > 0.0001 ? size.y : 1;

    const scale =
      (TARGET_CARD_HEIGHT / safeHeight) *
      CARD_SCALE_MULTIPLIER;

    const scaledSize = size
      .clone()
      .multiplyScalar(scale);

    // Geser model supaya titik tengah bounding box-nya
    // persis di origin RigidBody (0,0,0), plus nudge manual
    // kalau memang masih perlu.
    const modelOffset = center
      .clone()
      .multiplyScalar(-scale)
      .add(
        new THREE.Vector3(...CARD_EXTRA_OFFSET)
      );

    const halfExtents = {
      x: Math.max(scaledSize.x / 2, 0.4),
      y: Math.max(scaledSize.y / 2, 0.4),
      z: Math.max(scaledSize.z / 2, 0.06),
    };

    const attachPoint = [
      0,
      halfExtents.y + CARD_ATTACH_GAP,
      0,
    ];

    return {
      modelScale: scale,
      modelOffset: [
        modelOffset.x,
        modelOffset.y,
        modelOffset.z,
      ],
      colliderArgs: [
        halfExtents.x,
        halfExtents.y,
        halfExtents.z,
      ],
      attachPoint,
    };
  }, [clonedCardScene]);

  /* =======================================================
     ROPE CURVE
     ======================================================= */

  const [curve] = useState(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
  });

  /* =======================================================
     PHYSICS JOINTS
     ======================================================= */

  useRopeJoint(
    fixed,
    joint1,
    [
      [0, 0, 0],
      [0, 0, 0],
      0.2,
    ]
  );

  useRopeJoint(
    joint1,
    joint2,
    [
      [0, 0, 0],
      [0, 0, 0],
      0.2,
    ]
  );

  useRopeJoint(
    joint2,
    joint3,
    [
      [0, 0, 0],
      [0, 0, 0],
      0.2,
    ]
  );

  useSphericalJoint(
    joint3,
    card,
    [
      [0, 0, 0],
      cardFit.attachPoint,
    ]
  );

  /* =======================================================
     CURSOR
     ======================================================= */

  useEffect(() => {
    document.body.style.cursor = hovered
      ? dragTarget
        ? 'grabbing'
        : 'grab'
      : 'auto';

    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, dragTarget]);

  /* =======================================================
     IDLE SWAY
     Sedikit dorongan halus begitu kartu selesai di-load,
     supaya dari awal kartu kelihatan hidup & fleksibel
     mengikuti tali (berayun pelan), bukan diam kaku persis
     lurus ke bawah.
     ======================================================= */

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!card.current) {
        return;
      }

      card.current.wakeUp();

      card.current.applyImpulse(
        { x: 0.35, y: 0, z: 0.18 },
        true
      );

      card.current.applyTorqueImpulse(
        { x: 0, y: 0.25, z: 0.1 },
        true
      );
    }, 300);

    return () => clearTimeout(timeout);
  }, []);

  /* =======================================================
     ANIMATION
     ======================================================= */

  useFrame((state, delta) => {
    /* -----------------------------------------------------
       DRAG (CARD ATAU TITIK TALI)
       ----------------------------------------------------- */

    if (dragTarget?.current) {
      pointerPosition
        .set(
          state.pointer.x,
          state.pointer.y,
          0.5
        )
        .unproject(state.camera);

      direction
        .copy(pointerPosition)
        .sub(state.camera.position)
        .normalize();

      pointerPosition.add(
        direction.multiplyScalar(
          state.camera.position.length()
        )
      );

      const target =
        pointerPosition
          .clone()
          .sub(dragOffset.current);

      // Hitung kecepatan pointer (unit/detik) supaya waktu
      // dilepas kita tahu seberapa cepat & ke arah mana
      // kartu harus "dilempar".
      const safeDelta = Math.max(delta, 1 / 120);

      dragVelocity.current
        .copy(target)
        .sub(lastDragPoint.current)
        .divideScalar(safeDelta);

      lastDragPoint.current.copy(target);

      dragTarget.current.setNextKinematicTranslation(
        {
          x: target.x,
          y: target.y,
          z: target.z,
        }
      );
    }

    /* -----------------------------------------------------
       ROPE
       Titik terakhir tali (index 0) dihitung ulang dari
       posisi + rotasi kartu + cardFit.attachPoint (bukan
       dari joint3 mentah). Karena spherical joint memaksa
       dua titik ini selalu berhimpit, hasilnya sama persis
       secara fisika — tapi dengan cara ini rope akan selalu
       "napak" tepat di klip kartu, walau kartu lagi
       berayun/berputar/miring.
       ----------------------------------------------------- */

    if (
      fixed.current &&
      joint1.current &&
      joint2.current &&
      joint3.current &&
      card.current &&
      band.current
    ) {
      const cardPos = card.current.translation();
      const cardRot = card.current.rotation();

      const attachWorld = new THREE.Vector3(
        ...cardFit.attachPoint
      )
        .applyQuaternion(
          new THREE.Quaternion(
            cardRot.x,
            cardRot.y,
            cardRot.z,
            cardRot.w
          )
        )
        .add(
          new THREE.Vector3(
            cardPos.x,
            cardPos.y,
            cardPos.z
          )
        );

      curve.points[0].copy(attachWorld);

      curve.points[1].copy(
        joint2.current.translation()
      );

      curve.points[2].copy(
        joint1.current.translation()
      );

      curve.points[3].copy(
        fixed.current.translation()
      );

      band.current.geometry.setPoints(
        curve.getPoints(32)
      );
    }
  });

  /* =======================================================
     GRAB / DRAG HANDLERS (GENERIC)
     Dipakai baik untuk kartu maupun tiap titik tali,
     supaya keduanya bisa ditarik dengan cara yang sama.
     ======================================================= */

  const handleGrabStart = (targetRef) => (event) => {
    event.stopPropagation();

    if (!targetRef.current) {
      return;
    }

    const bodyPosition =
      targetRef.current.translation();

    dragOffset.current.set(
      event.point.x - bodyPosition.x,
      event.point.y - bodyPosition.y,
      event.point.z - bodyPosition.z
    );

    lastDragPoint.current.set(
      bodyPosition.x,
      bodyPosition.y,
      bodyPosition.z
    );

    dragVelocity.current.set(0, 0, 0);

    targetRef.current.setBodyType(
      'kinematicPosition',
      true
    );

    targetRef.current.wakeUp();

    setDragTarget(targetRef);

    event.target.setPointerCapture(
      event.pointerId
    );
  };

  // Klik/tarik di sembarang titik sepanjang tali visual ->
  // cari joint (bukan titik "fixed" di langit-langit) yang
  // paling dekat dengan titik klik, lalu itu yang di-grab.
  // Dengan ini seluruh tali kerasa "bisa ditarik", bukan
  // cuma 3 titik kecilnya saja.
  const handleRopePointerDown = (event) => {
    event.stopPropagation();

    const grabbableJoints = [joint1, joint2, joint3];

    let nearestJoint = null;
    let nearestDistance = Infinity;

    grabbableJoints.forEach((jointRef) => {
      if (!jointRef.current) {
        return;
      }

      const pos = jointRef.current.translation();

      const distance = event.point.distanceTo(
        new THREE.Vector3(pos.x, pos.y, pos.z)
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestJoint = jointRef;
      }
    });

    if (nearestJoint) {
      handleGrabStart(nearestJoint)(event);
    }
  };

  const handleGrabEnd = (event) => {
    event.stopPropagation();

    if (!dragTarget?.current) {
      return;
    }

    const releasedBody = dragTarget.current;
    const isCard = releasedBody === card.current;

    releasedBody.setBodyType(
      'dynamic',
      true
    );

    releasedBody.wakeUp();

    if (isCard) {
      // Lempar (fling) kartu sesuai kecepatan tangan/mouse
      // terakhir sebelum dilepas, plus sedikit putaran biar
      // kartu terasa fleksibel & bisa berputar natural,
      // bukan cuma jatuh lurus diam.
      const velocity = dragVelocity.current
        .clone()
        .clampLength(0, 9);

      releasedBody.setLinvel(
        { x: velocity.x, y: velocity.y, z: velocity.z },
        true
      );

      releasedBody.setAngvel(
        {
          x: velocity.y * 0.5,
          y: velocity.x * 0.35,
          z: -velocity.x * 0.5,
        },
        true
      );
    }

    setDragTarget(null);

    try {
      event.target.releasePointerCapture(
        event.pointerId
      );
    } catch {
      // Tidak masalah jika pointer capture
      // sudah dilepas browser.
    }
  };

  /* =======================================================
     FLIP KARTU (BOLAK-BALIK 3D)
     Double-click memberi impuls torsi sehingga kartu
     benar-benar berputar di dunia 3D dan memperlihatkan
     sisi depan lalu belakang secara fisik, bukan sekadar
     tekstur statis.
     ======================================================= */

  const handleCardFlip = (event) => {
    event.stopPropagation();

    if (!card.current) {
      return;
    }

    card.current.wakeUp();

    card.current.applyTorqueImpulse(
      { x: 0, y: 6, z: 0 },
      true
    );
  };

  /* =======================================================
     RETURN
     ======================================================= */

  return (
    <>
      {/* ===================================================
          FIXED POINT
          =================================================== */}

      <RigidBody
        ref={fixed}
        type="fixed"
        position={[0, 3.2, 0]}
      >
        <BallCollider args={[0.12]} />
      </RigidBody>

      {/* ===================================================
          JOINT 1 (bisa ditarik)
          =================================================== */}

      <RigidBody
        ref={joint1}
        position={[0, 2.4, 0]}
        colliders={false}
        linearDamping={2}
        angularDamping={2}
      >
        <BallCollider args={[0.12]} />

        {/* Area klik/tarik — tidak terlihat, sengaja dibuat
            besar supaya gampang di-grab pakai mouse. */}
        <mesh
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
          }}
          onPointerDown={handleGrabStart(joint1)}
          onPointerUp={handleGrabEnd}
        >
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
        </mesh>

        {/* Bead logam kecil yang terlihat (dekoratif saja) */}
        <mesh>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial
            color="#b9b9c8"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </RigidBody>

      {/* ===================================================
          JOINT 2 (bisa ditarik)
          =================================================== */}

      <RigidBody
        ref={joint2}
        position={[0, 1.6, 0]}
        colliders={false}
        linearDamping={2}
        angularDamping={2}
      >
        <BallCollider args={[0.12]} />

        <mesh
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
          }}
          onPointerDown={handleGrabStart(joint2)}
          onPointerUp={handleGrabEnd}
        >
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial
            color="#b9b9c8"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </RigidBody>

      {/* ===================================================
          JOINT 3 (bisa ditarik)
          =================================================== */}

      <RigidBody
        ref={joint3}
        position={[0, 0.8, 0]}
        colliders={false}
        linearDamping={2}
        angularDamping={2}
      >
        <BallCollider args={[0.12]} />

        <mesh
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
          }}
          onPointerDown={handleGrabStart(joint3)}
          onPointerUp={handleGrabEnd}
        >
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} depthTest={false} />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial
            color="#b9b9c8"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </RigidBody>

      {/* ===================================================
          CARD (pakai model card.glb, auto-fit)
          =================================================== */}

      <RigidBody
        ref={card}
        type="dynamic"
        position={[0, -1, 0]}
        colliders={false}
        mass={1.5}
        linearDamping={1}
        angularDamping={0.6}
        restitution={0.1}
        friction={0.8}
      >
        {/* Collider mengikuti ukuran ASLI model card.glb
            (dihitung otomatis di cardFit), jadi selalu
            match dengan bentuk visualnya. */}

        <CuboidCollider
          args={cardFit.colliderArgs}
        />

        {/* =================================================
            CARD GROUP
            ================================================= */}

        <group
          onPointerOver={(event) => {
            event.stopPropagation();
            setHovered(true);
          }}
          onPointerOut={(event) => {
            event.stopPropagation();
            setHovered(false);
          }}
          onPointerDown={handleGrabStart(card)}
          onPointerUp={handleGrabEnd}
          onDoubleClick={handleCardFlip}
        >
          {/* Model 3D kartu asli (card.glb). Scale & posisi
              dihitung otomatis dari bounding box model itu
              sendiri (lihat cardFit di atas) — nggak ada
              lagi angka scale/posisi manual yang gampang
              nggak sinkron. */}
          <primitive
            object={clonedCardScene}
            scale={cardFit.modelScale}
            position={cardFit.modelOffset}
            rotation={CARD_MODEL_ROTATION}
          />

          {/* Klip logam kecil tepat di titik sambung tali.
              Posisinya (cardFit.attachPoint) dan posisi
              ujung tali di useFrame di atas sama-sama
              diturunkan dari bounding box yang sama, jadi
              keduanya dijamin selalu ketemu di titik yang
              sama persis — nggak akan ada lagi bead yang
              "melayang" terpisah. */}
          <mesh position={cardFit.attachPoint}>
            <torusGeometry args={[0.14, 0.045, 8, 20]} />
            <meshStandardMaterial
              color="#b9b9c8"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      </RigidBody>

      {/* ===================================================
          LANYARD / ROPE
          =================================================== */}

      <mesh
        ref={band}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          setHovered(false);
        }}
        onPointerDown={handleRopePointerDown}
        onPointerUp={handleGrabEnd}
      >
        <meshLineGeometry />

        <meshLineMaterial
          map={lanyardTexture}
          useMap
          repeat={[-3, 1]}
          lineWidth={1.5}
          transparent
        />
      </mesh>
    </>
  );
}

useGLTF.preload(CARD_MODEL);