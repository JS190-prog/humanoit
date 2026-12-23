import test from 'node:test'
import assert from 'node:assert/strict'
import {createAccents} from '../../src/portrait/accents.js'
import {browStyle} from '../../src/portrait/brows.js'
import {lashTop} from '../../src/portrait/pigment.js'

// A flat synthetic lid. The upper lash line runs outward at eye height.
// Unused vertices rest at the origin, behind every cosmetic mask.
test('the liner wing leaves the outer corner as a thin rising line on both sides',()=>{
  const anchor=new Float32Array(24049*3)
  const put=(i,x,y)=>anchor.set([x*.001,1.6+y*.001,.095],3*i)
  lashTop.forEach((id,k)=>put(id,14+32*k/(lashTop.length-1),10))
  // On the wing, beside it, past its tip, and the same point on the other eye.
  const [on,beside,past,other]=[0,1,2,3]
  put(on,50,10.57+.6*4);put(beside,50,10.57+.6*4+6);put(past,59,10.57+.6*13);put(other,-50,10.57+.6*4)
  const accents=createAccents(anchor,{tint:new Float32Array(anchor.length).fill(1)})
  // No brow hair: its pigment would reach the same skin.
  const red=look=>{
    const options={faceFidelity:true,browDensity:0,...look}
    accents.update(options,false,browStyle(options,.5))
    return i=>accents.tint[3*i]
  }
  let at=red({})
  for(const i of [on,beside,past,other])assert.equal(at(i),1)
  // The liner itself stops at the corner.
  at=red({liner:100})
  assert.ok(at(on)>.95)
  at=red({linerWing:100})
  assert.ok(at(on)<.05)
  assert.equal(at(other),at(on))
  assert.ok(at(beside)>.99)
  assert.equal(at(past),1)
  at=red({linerWing:40})
  assert.ok(at(on)>.05&&at(on)<.2)
})
