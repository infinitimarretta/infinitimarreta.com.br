import * as THREE from 'three'

/** Caixas de luz de estúdio que viram reflexo no metal, no couro e na tinta. */
const createEnvironment = (renderer: THREE.WebGLRenderer) => {
  const studio = new THREE.Scene()

  const lightBox = (
    position: [number, number, number],
    size: [number, number, number],
    color: number,
    intensity: number
  ) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) })
    )
    box.position.set(...position)
    studio.add(box)
  }

  studio.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(20, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0x090606, side: THREE.BackSide })
    )
  )
  lightBox([0, 9, 2], [9, 0.2, 3], 0xfff1e8, 14)
  lightBox([-9, 2, 3], [0.2, 9, 2], 0xffffff, 7)
  lightBox([9, 1, 1], [0.2, 9, 2], 0xff2a12, 12)
  lightBox([0, -2, 9], [7, 1.2, 0.2], 0xffe5dc, 2.5)

  return new THREE.PMREMGenerator(renderer).fromScene(studio, 0.03).texture
}

export const createLights = (scene: THREE.Scene, renderer: THREE.WebGLRenderer) => {
  scene.environment = createEnvironment(renderer)

  const key = new THREE.SpotLight(0xfff0e6, 1.5, 40, 0.5, 0.7, 1)
  key.position.set(-3, 9, 7)
  scene.add(key, key.target)

  const rim = new THREE.PointLight(0xff2a12, 5, 16, 1.6)
  rim.position.set(0, 0.4, -2.2)
  scene.add(rim)

  return {
    place: (x: number) => {
      rim.position.x = x
    },
    update: (cameraY: number, flash: number) => {
      rim.intensity = 5 + flash * 26
      key.position.y = 9 + cameraY
      key.target.position.set(0, cameraY, 0)
    }
  }
}
