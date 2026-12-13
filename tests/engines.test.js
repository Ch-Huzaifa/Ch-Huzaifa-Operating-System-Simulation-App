import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleCPU } from '../src/engines/cpuScheduling.js';
import { simulatePages } from '../src/engines/pageReplacement.js';
import { bankers } from '../src/engines/bankers.js';
import { firstFit } from '../src/engines/memory.js';

test('CPU scheduling handles non-zero arrival and idle time',()=>{
 const r=scheduleCPU([{id:'P1',arrival:3,burst:2},{id:'P2',arrival:7,burst:1}],'FCFS');
 assert.equal(r.results[0].completion,5); assert.equal(r.results[1].completion,8);
 assert.ok(r.timeline.some(x=>x.id==='Idle'));
});
test('Round Robin rotates ready processes',()=>{
 const r=scheduleCPU([{id:'P1',arrival:0,burst:4},{id:'P2',arrival:0,burst:3}],'Round Robin',2);
 assert.deepEqual(r.timeline.slice(0,3).map(x=>x.id),['P1','P2','P1']);
});
test('SRTF preempts when a shorter process arrives',()=>{
 const r=scheduleCPU([{id:'P1',arrival:0,burst:7},{id:'P2',arrival:2,burst:2}],'SRTF');
 assert.equal(r.timeline[0].id,'P1'); assert.equal(r.timeline[0].end,2); assert.equal(r.timeline[1].id,'P2');
});
test('FIFO page replacement counts hits and faults',()=>{
 const r=simulatePages('1 2 3 1 4',3,'FIFO'); assert.equal(r.faults,4); assert.equal(r.hits,1);
});
test('Banker safety test finds a safe sequence',()=>{
 const r=bankers([3,3,2],[[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]],[[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]]);
 assert.equal(r.safe,true); assert.equal(r.sequence.length,5);
});
test('First Fit reports allocations and unallocated processes',()=>{
 const r=firstFit([100,500,200,300,600],[212,417,112,426]);
 assert.deepEqual(r.allocations.map(x=>x.block),[2,5,2,null]);
});

test('MLQ and MLFQ execute all processes',()=>{
 const input=[{id:'P1',arrival:0,burst:4,queue:2},{id:'P2',arrival:1,burst:3,queue:1}];
 for(const algo of ['Multilevel Queue','Multilevel Feedback Queue']){const r=scheduleCPU(input,algo,2);assert.equal(r.results.length,2);assert.ok(r.results.every(p=>p.completion>0));}
});
