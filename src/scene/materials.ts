import * as THREE from 'three'

export const createLeather = () =>
  new THREE.MeshPhysicalMaterial({
    color: 0x140f0e,
    roughness: 0.45,
    clearcoat: 0.4,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.55
  })

export const createRedLeather = () =>
  new THREE.MeshPhysicalMaterial({
    color: 0x7d0b04,
    roughness: 0.42,
    clearcoat: 0.4,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.45
  })
