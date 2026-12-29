import test from 'node:test'
import assert from 'node:assert/strict'
import {hasHidden,summaryKeys,selectedRun} from '../src/legend.js'
import {allSoc,socVersions,variantId} from '../src/metrics.js'

const asc9591={key:'asc',soc:socVersions[0]}
const asc9582={key:'asc',soc:socVersions[1]}
const nv={key:'nv',soc:'B300'}
const dyn={key:'dyn',soc:'B300'}

test('detects hidden runs across platforms',()=>{
  assert.equal(hasHidden([asc9591,nv,dyn],{hide:['nv'],soc:allSoc}),true)
  assert.equal(hasHidden([asc9591,nv,dyn],{hide:['nv'],soc:socVersions[0]}),true)
})

test('detects only selected hidden versions while showing all types',()=>{
  assert.equal(hasHidden([asc9591,asc9582],{hide:[variantId(asc9582)],soc:allSoc}),true)
  assert.equal(hasHidden([asc9591],{hide:[variantId(asc9591)],soc:socVersions[0]}),false)
})

test('detects brand-wide hiding for a single version and all types',()=>{
  assert.equal(hasHidden([asc9591],{hide:['asc'],soc:socVersions[0]}),true)
  assert.equal(hasHidden([asc9591,asc9582,nv,dyn],{hide:['asc','dyn'],soc:allSoc}),true)
})

test('returns false when no eligible run is hidden',()=>{
  assert.equal(hasHidden([asc9591,nv],{hide:[variantId(asc9582)],soc:allSoc}),false)
})

test('summary keys preserve order and remove duplicates',()=>{
  assert.deepEqual(summaryKeys('speed','rate'),['concurrency','speed','rate'])
  assert.deepEqual(summaryKeys('concurrency','rate'),['concurrency','rate'])
  assert.deepEqual(summaryKeys('rate','rate'),['concurrency','rate'])
})

test('summary requires a selection and does not silently move to a different visible line',()=>{
  const a={...asc9591,id:'asc-128',concurrency:128}
  const b={...asc9582,id:'asc-128-9582',concurrency:128}
  assert.equal(selectedRun([a,b],{run:'',soc:allSoc}),undefined)
  assert.equal(selectedRun([a,b],{run:b.id,soc:allSoc}),b)
  assert.equal(selectedRun([a],{run:b.id,soc:allSoc}),undefined)
  assert.equal(selectedRun([a],{run:b.id,soc:a.soc}),a)
  assert.equal(selectedRun([],{run:b.id,soc:a.soc}),undefined)
})
