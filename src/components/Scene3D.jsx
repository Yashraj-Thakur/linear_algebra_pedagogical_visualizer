import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function Scene3D({ matrix }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Validate matrix
    if (
      !matrix ||
      matrix.length !== 2 ||
      matrix[0].length !== 2 ||
      matrix[1].length !== 2
    ) {
      console.error("Scene3D requires a valid 2x2 matrix.");
      return;
    }

    const [a, b] = matrix[0];
    const [c, d] = matrix[1];

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );

    camera.position.set(7, 7, 9);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    renderer.setSize(
      container.clientWidth,
      container.clientHeight
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(
      camera,
      renderer.domElement
    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;

    controls.minDistance = 3;
    controls.maxDistance = 30;

    controls.target.set(0, 0, 0);

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      1.2
    );

    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(
      0xffffff,
      2
    );

    directionalLight.position.set(5, 8, 6);
    directionalLight.castShadow = true;

    scene.add(directionalLight);

    // Grid
    const grid = new THREE.GridHelper(
      20,
      20,
      0x7890a8,
      0xdce3eb
    );

    grid.position.y = -2;
    scene.add(grid);

    // Axes
    const axes = new THREE.AxesHelper(5);
    scene.add(axes);

    // Original cube
    const geometry = new THREE.BoxGeometry(2, 2, 2);

    // Apply 2D matrix transformation to X and Y coordinates.
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);

      const transformedX = a * x + b * y;
      const transformedY = c * x + d * y;

      positions.setXYZ(
        i,
        transformedX,
        transformedY,
        positions.getZ(i)
      );
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();

    // Cube material
    const material = new THREE.MeshStandardMaterial({
      color: 0x2584d8,
      metalness: 0.15,
      roughness: 0.45,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
    });

    const cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    cube.receiveShadow = true;

    scene.add(cube);

    // Cube edges
    const edges = new THREE.EdgesGeometry(geometry);

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x2584d8,
      linewidth: 2,
    });

    const wireframe = new THREE.LineSegments(
      edges,
      edgeMaterial
    );

    scene.add(wireframe);

    // Vertex points
    const vertexGeometry = new THREE.SphereGeometry(
      0.055,
      16,
      16
    );

    const vertexMaterial = new THREE.MeshStandardMaterial({
      color: 0xe99b42,
      metalness: 0.2,
      roughness: 0.35,
    });

    const vertexPositions = [
      [-1, -1, -1],
      [-1, -1, 1],
      [-1, 1, -1],
      [-1, 1, 1],
      [1, -1, -1],
      [1, -1, 1],
      [1, 1, -1],
      [1, 1, 1],
    ];

    vertexPositions.forEach(([x, y, z]) => {
      const transformedX = a * x + b * y;
      const transformedY = c * x + d * y;

      const vertex = new THREE.Mesh(
        vertexGeometry,
        vertexMaterial
      );

      vertex.position.set(
        transformedX,
        transformedY,
        z
      );

      scene.add(vertex);
    });

    // Animation
    let animationId;

    const animate = () => {
      animationId = requestAnimationFrame(animate);

      controls.update();

      renderer.render(scene, camera);
    };

    animate();

    // Responsive resizing
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      if (width === 0 || height === 0) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
    });

    resizeObserver.observe(container);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);

      resizeObserver.disconnect();

      controls.dispose();

      geometry.dispose();
      material.dispose();
      edges.dispose();
      edgeMaterial.dispose();
      vertexGeometry.dispose();
      vertexMaterial.dispose();

      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [matrix]);

  return (
    <div
      ref={mountRef}
      style={{
        width: "100%",
        height: "480px",
        minHeight: "400px",
        position: "relative",
        overflow: "hidden",
        background: "#ffffff",
        borderRadius: "12px",
      }}
    >
      <div
        style={{
          position: "absolute",
          bottom: "14px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 2,
          background: "rgba(255,255,255,0.9)",
          padding: "8px 16px",
          borderRadius: "20px",
          fontSize: "12px",
          color: "#52677e",
          pointerEvents: "none",
          whiteSpace: "nowrap",
        }}
      >
        Drag to rotate · Scroll to zoom · Right-click to pan
      </div>
    </div>
  );
}