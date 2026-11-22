import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import {
  createDieGeometry,
  extractPolyhedronFaces,
  buildFaceNumbersForDie,
  computeTargetDieQuaternion
} from '../../utils/threeDiceFactory'

describe('threeDiceFactory — polyhedron face extraction, on-die numbers & camera alignment', () => {
  it('should extract exact unique flat face counts for every D&D polyhedron', () => {
    expect(extractPolyhedronFaces(createDieGeometry('d4'))).toHaveLength(4)
    expect(extractPolyhedronFaces(createDieGeometry('d6'))).toHaveLength(6)
    expect(extractPolyhedronFaces(createDieGeometry('d8'))).toHaveLength(8)
    expect(extractPolyhedronFaces(createDieGeometry('d10'))).toHaveLength(10)
    expect(extractPolyhedronFaces(createDieGeometry('d12'))).toHaveLength(12)
    expect(extractPolyhedronFaces(createDieGeometry('d20'))).toHaveLength(20)
  })

  it('should always place the winning result on face index 0 without duplicates', () => {
    const nums = buildFaceNumbersForDie('d20', 17, 20)
    expect(nums).toHaveLength(20)
    expect(nums[0]).toBe('17')
    expect(new Set(nums).size).toBe(20)
  })

  it('should compute an exact quaternion aligning the winning face normal straight toward the camera', () => {
    const faces = extractPolyhedronFaces(createDieGeometry('d20'))
    const winningNormal = faces[0].normal
    const camDir = new THREE.Vector3(0, 7.6, 8.8).normalize()
    const targetQ = computeTargetDieQuaternion(winningNormal, camDir)

    const rotatedNormal = winningNormal.clone().applyQuaternion(targetQ).normalize()
    expect(rotatedNormal.dot(camDir)).toBeGreaterThan(0.999)
  })
})
