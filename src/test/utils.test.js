import { describe, expect, it } from 'vitest'
import {
  clamp,
  cn,
  dataURLtoBlob,
  deepClone,
  hexToRgb,
  isHexColor,
  mixHex,
  rgbToHex,
  safeFilename,
  uid,
} from '../lib/utils'

describe('utils', () => {
  it('clamps values into range', () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(-3, 0, 10)).toBe(0)
    expect(clamp(42, 0, 10)).toBe(10)
  })

  it('joins truthy class names', () => {
    expect(cn('a', false, null, 'b', undefined, 'c')).toBe('a b c')
  })

  it('creates unique ids with a prefix', () => {
    const a = uid('slot')
    const b = uid('slot')
    expect(a.startsWith('slot_')).toBe(true)
    expect(a).not.toBe(b)
  })

  it('deep clones without sharing references', () => {
    const source = { a: 1, nested: { b: [1, 2, 3] } }
    const copy = deepClone(source)
    copy.nested.b.push(4)
    expect(source.nested.b).toEqual([1, 2, 3])
    expect(copy.nested.b).toEqual([1, 2, 3, 4])
  })

  it('sanitizes filenames safely', () => {
    expect(safeFilename('My <Cool> Photo')).toBe('My-Cool-Photo')
    expect(safeFilename('a/b:c?d')).toBe('abcd')
    expect(safeFilename('   ')).toBe('cinthora')
    expect(safeFilename('   ', 'fallback')).toBe('fallback')
    expect(safeFilename('x'.repeat(200)).length).toBe(60)
  })

  it('converts and validates hex colours', () => {
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })
    expect(hexToRgb('#795C4B')).toEqual({ r: 121, g: 92, b: 75 })
    expect(hexToRgb('nope')).toEqual({ r: 0, g: 0, b: 0 })
    expect(rgbToHex(121, 92, 75)).toBe('#795c4b')
    expect(rgbToHex(300, -1, 0)).toBe('#ff0000')
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(isHexColor('#abc')).toBe(true)
    expect(isHexColor('#a1b2c3')).toBe(true)
    expect(isHexColor('abc')).toBe(false)
    expect(isHexColor('#12')).toBe(false)
  })

  it('decodes a data URL into a blob', () => {
    const url = 'data:text/plain;base64,aGVsbG8='
    const blob = dataURLtoBlob(url)
    expect(blob.type).toBe('text/plain')
    expect(blob.size).toBe(5)
  })
})
