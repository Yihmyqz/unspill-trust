import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verificationRecord, waitForVerification } from '../src/open/verification.ts';
import { importContentKey, sealRecord, openRecord } from '../src/open/record-crypto.ts';
import { createIdentity, pairingFingerprint, sealGrant, openGrant } from '../src/open/device-crypto.ts';
import { selectPdfPages } from '../src/open/pdf-selection.ts';
import { includedIds } from '../src/open/request-scope.ts';
test('verification requires positive evidence and respects abort', async () => {
  assert.equal(verificationRecord(undefined,1).status,'unavailable');
  for(const value of [false, null, 'true', 1]) assert.equal(verificationRecord({securityVerified:value},1).status,'unconfirmed');
  assert.equal(verificationRecord({securityVerified:true,releaseDigest:'synthetic'},1).releaseDigest,'synthetic');
  const c=new AbortController();
  const pending=waitForVerification({ready:()=>new Promise(()=>{})},c.signal);c.abort();
  await assert.rejects(pending);
});
test('record encryption authenticates ciphertext and vault and record names', async () => {
  const key=await importContentKey(crypto.getRandomValues(new Uint8Array(32)));
  assert.equal(key.extractable,false);
  const box=await sealRecord(key,'vault','record',{text:'synthetic marker'});
  assert.deepEqual(await openRecord(key,'vault','record',box),{text:'synthetic marker'});
  await assert.rejects(openRecord(key,'vault2','record',box));
  await assert.rejects(openRecord(key,'vault','record2',box));
  const altered=new Uint8Array(box.data.slice(0));altered[0]^=1;
  await assert.rejects(openRecord(key,'vault','record',{iv:box.iv,data:altered.buffer}));
});
test('grant is bound to owner, vault, device and epoch',async()=>{
  const device=await createIdentity();
  assert.equal(device.unwrap.extractable,false);
  const raw=crypto.getRandomValues(new Uint8Array(32));
  const grant=await sealGrant(raw,device.bundle,'owner','vault',device.deviceId,1);
  assert.deepEqual(await openGrant(grant,device,'owner','vault',1),raw);
  await assert.rejects(openGrant(grant,device,'owner','vault',2));
  await assert.rejects(openGrant(grant,device,'other','vault',1));
  assert.notEqual(await pairingFingerprint('owner','vault',device.deviceId,device.bundle),await pairingFingerprint('owner','other',device.deviceId,device.bundle));
});
test('page selection and explicit request scope fail closed',()=>{
  assert.deepEqual(selectPdfPages(8,new Set([5,2])),[2,5]);
  for(const set of [new Set(),new Set([0]),new Set([9]),new Set([1.5])])assert.throws(()=>selectPdfPages(8,set));
  const selection=includedIds([{id:'include',included:true},{id:'omit',included:false}]);
  assert.equal(selection.get('omit'),false);assert.equal(selection.has('unknown'),false);
  assert.throws(()=>includedIds([{id:'duplicate',included:true},{id:'duplicate',included:false}]));
});

test('record encryption uses fresh IVs and rejects a different key', async()=>{
  const key=await importContentKey(crypto.getRandomValues(new Uint8Array(32)));
  const other=await importContentKey(crypto.getRandomValues(new Uint8Array(32)));
  const original=await sealRecord(key,'v','r',{marker:'fictional'});
  const repeated=await sealRecord(key,'v','r',{marker:'fictional'});
  assert.equal(original.iv.length,12);
  assert.notDeepEqual(original.iv,repeated.iv);
  await assert.rejects(openRecord(other,'v','r',original));
});
test('wrong device cannot decrypt a content-key grant',async()=>{
  const device=await createIdentity(), other=await createIdentity();
  const grant=await sealGrant(crypto.getRandomValues(new Uint8Array(32)),device.bundle,'owner','vault',device.deviceId,1);
  await assert.rejects(openGrant(grant,other,'owner','vault',1));
  assert.notEqual(await pairingFingerprint('owner','vault',device.deviceId,device.bundle),await pairingFingerprint('owner','vault',other.deviceId,other.bundle));
});
test('a pre-cancelled readiness check never starts the SDK call',async()=>{
  const controller=new AbortController();controller.abort();
  let called=false;
  await assert.rejects(async()=>waitForVerification({ready:async()=>{called=true;}},controller.signal));
  assert.equal(called,false);
});
test('page selection rejects oversized selections and requires explicit pages above the default maximum',()=>{
  assert.throws(()=>selectPdfPages(100,new Set(Array.from({length:13},(_,i)=>i+1))));
  assert.throws(()=>selectPdfPages(101));
  assert.deepEqual(selectPdfPages(101,new Set([101,2])),[2,101]);
  assert.throws(()=>selectPdfPages(Number.NaN,new Set([1])));
});
