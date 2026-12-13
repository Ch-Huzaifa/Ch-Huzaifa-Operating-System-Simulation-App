export function simulatePages(referenceString, frameCount, algorithm='FIFO') {
 const refs=Array.isArray(referenceString)?referenceString:referenceString.trim().split(/[ ,]+/).filter(Boolean).map(Number);
 const frames=Array(Math.max(1,+frameCount||1)).fill(null), steps=[], lastUsed=new Map(); let queue=[],faults=0,hits=0;
 refs.forEach((page,index)=>{let hit=frames.includes(page),replaced=null;if(hit){hits++;}else{faults++;let slot=frames.indexOf(null);if(slot<0){if(algorithm==='FIFO'){const victim=queue.shift();slot=frames.indexOf(victim);replaced=victim;}else if(algorithm==='LRU'){let victim=frames.reduce((a,b)=>lastUsed.get(a)<lastUsed.get(b)?a:b);slot=frames.indexOf(victim);replaced=victim;}else{let distances=frames.map(f=>{let n=refs.slice(index+1).indexOf(f);return n<0?Infinity:n;});slot=distances.indexOf(Math.max(...distances));replaced=frames[slot];}}frames[slot]=page;if(algorithm==='FIFO')queue.push(page);}lastUsed.set(page,index);steps.push({index:index+1,page,frames:[...frames],status:hit?'Hit':'Fault',replaced});});
 return {steps,faults,hits,faultRatio:refs.length?faults/refs.length:0,hitRatio:refs.length?hits/refs.length:0};
}
