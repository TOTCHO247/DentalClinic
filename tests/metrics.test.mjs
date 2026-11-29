import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateMetrics } from '../lib/metrics.mjs';
test('calculates CAC, CPL, visit conversion and contribution',()=>{
 assert.deepEqual(calculateMetrics({leads:20,firstVisits:5,spend:10000,revenue:35000,variableCosts:20000}),{cpl:500,cac:2000,conversion:.25,contribution:15000});
});
test('returns null for missing expenses and zero denominators',()=>{
 assert.deepEqual(calculateMetrics({leads:0,firstVisits:0,spend:300}),{cpl:null,cac:null,conversion:null,contribution:null});
 assert.equal(calculateMetrics({leads:4,firstVisits:0}).conversion,0);
 assert.equal(calculateMetrics({leads:4,firstVisits:0}).cpl,null);
});