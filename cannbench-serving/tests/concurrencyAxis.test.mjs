import test from 'node:test'
import assert from 'node:assert/strict'
import {concurrencyAxis} from '../src/concurrencyAxis.js'

test('keeps the two actual screenshot concurrency values with padded bounds',()=>{
  assert.deepEqual(concurrencyAxis([64,128,64],600),{min:57.6,max:134.4,ticks:[64,128]})
})

test('a single concurrency value is centered and is the only tick',()=>{
  const axis=concurrencyAxis([64,64],400)
  assert.deepEqual(axis.ticks,[64])
  assert.equal((axis.min+axis.max)/2,64)
})

test('eight concurrency values retain the real range and ordered ticks',()=>{
  const values=[1,2,4,8,16,32,64,128]
  const axis=concurrencyAxis(values,6000)
  assert.equal(axis.min,0)
  assert.equal(axis.max,140.7)
  assert.deepEqual(axis.ticks,values)
})

test('narrow widths omit crowded interior ticks while keeping endpoints',()=>{
  const axis=concurrencyAxis([10,20,30,40,50],100)
  assert.equal(axis.ticks[0],10)
  assert.equal(axis.ticks.at(-1),50)
  assert.ok(axis.ticks.length<5)
})

test('empty or non-positive input returns null',()=>{
  assert.equal(concurrencyAxis([],400),null)
  assert.equal(concurrencyAxis([0,-1,NaN],400),null)
})

test('thin out intermediate ticks next to the last load',()=>{
  assert.deepEqual(concurrencyAxis([16, 127, 128],500).ticks,[16,128])
})
