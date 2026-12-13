export function scheduleCPU(raw, algorithm='FCFS', quantum=2, priorityMode='lower') {
 const ps=raw.map((p,i)=>({id:String(p.id||`P${i+1}`),arrival:Math.max(0,+p.arrival||0),burst:Math.max(1,+p.burst||1),remaining:Math.max(1,+p.burst||1),priority:+p.priority||0,queue:Math.max(1,+p.queue||1),level:0,used:0,order:i,first:null,completion:0}));
 if(!ps.length) return {timeline:[],results:[],averages:{waiting:0,turnaround:0,response:0},utilization:0};
 const timeline=[]; let t=0,done=0,current=null,ready=[]; const preemptive=['SRTF','Priority (Preemptive)'].includes(algorithm); const isPriority=algorithm.toLowerCase().includes('priority');
 const addSegment=(id,start,end)=>{if(end<=start)return;const last=timeline[timeline.length-1];if(last&&last.id===id&&last.end===start)last.end=end;else timeline.push({id,start,end});};
 if(algorithm==='Multilevel Queue' || algorithm==='Multilevel Feedback Queue'){
  const ready=[[],[],[]],arrived=new Set();let active=null;
  const addArrivals=()=>ps.filter(p=>p.arrival<=t&&!arrived.has(p.order)).sort((a,b)=>a.arrival-b.arrival||a.order-b.order).forEach(p=>{const level=algorithm==='Multilevel Queue'?Math.min(2,p.queue-1):0; p.level=level;ready[level].push(p);arrived.add(p.order)});
  while(done<ps.length&&t<100000){addArrivals();
   if(algorithm==='Multilevel Queue'){
    const eligible=ready.flat().filter(p=>p.remaining>0).sort((a,b)=>a.level-b.level||a.arrival-b.arrival||a.order-b.order);active=eligible[0]||null;
   }else{
    active=ready.find(q=>q.length)?.[0]||null;
   }
   if(!active){const next=ps.filter(p=>p.remaining>0).sort((a,b)=>a.arrival-b.arrival)[0];if(next&&next.arrival>t){addSegment('Idle',t,next.arrival);t=next.arrival;continue;}t++;continue;}
   if(active.first===null)active.first=t;const start=t;active.remaining--;active.used++;t++;addSegment(active.id,start,t);addArrivals();
   if(active.remaining===0){active.completion=t;done++;for(const q of ready){const ix=q.indexOf(active);if(ix>=0)q.splice(ix,1);}}
   else if(algorithm==='Multilevel Feedback Queue'&&active.used>=(active.level===0?2:active.level===1?4:8)&&active.level<2){const q=ready[active.level];const ix=q.indexOf(active);if(ix>=0)q.splice(ix,1);active.level++;active.used=0;ready[active.level].push(active);}
   else if(algorithm==='Multilevel Feedback Queue'&&active.level===2&&active.used>=8){const q=ready[2];const ix=q.indexOf(active);if(ix>=0)q.splice(ix,1);active.used=0;q.push(active);}
  }
  const results=ps.map(p=>({id:p.id,arrival:p.arrival,burst:p.burst,priority:p.priority,completion:p.completion,turnaround:p.completion-p.arrival,waiting:p.completion-p.arrival-p.burst,response:(p.first??p.arrival)-p.arrival}));const avg=k=>results.reduce((s,p)=>s+p[k],0)/results.length;const busy=timeline.filter(x=>x.id!=='Idle').reduce((s,x)=>s+x.end-x.start,0);const end=timeline.at(-1)?.end||0;return {timeline,results,averages:{waiting:avg('waiting'),turnaround:avg('turnaround'),response:avg('response')},utilization:end?busy/end*100:0};
 }
 if(algorithm==='Round Robin'){
  const queue=[];const arrived=new Set();const enqueueArrivals=(until)=>ps.filter(p=>p.arrival<=until&&!arrived.has(p.order)).sort((a,b)=>a.arrival-b.arrival||a.order-b.order).forEach(p=>{queue.push(p);arrived.add(p.order)});
  while(done<ps.length&&t<100000){enqueueArrivals(t);if(!queue.length){const next=ps.filter(p=>p.remaining>0).sort((a,b)=>a.arrival-b.arrival)[0];if(!next)break;if(next.arrival>t){addSegment('Idle',t,next.arrival);t=next.arrival;}enqueueArrivals(t);}
   const p=queue.shift();if(!p||p.remaining<=0)continue;if(p.first===null)p.first=t;const start=t,run=Math.min(Math.max(1,+quantum||1),p.remaining);p.remaining-=run;t+=run;addSegment(p.id,start,t);enqueueArrivals(t);if(p.remaining===0){p.completion=t;done++;}else queue.push(p);
  }
  const results=ps.map(p=>({id:p.id,arrival:p.arrival,burst:p.burst,priority:p.priority,completion:p.completion,turnaround:p.completion-p.arrival,waiting:p.completion-p.arrival-p.burst,response:(p.first??p.arrival)-p.arrival}));const avg=k=>results.reduce((s,p)=>s+p[k],0)/results.length;const busy=timeline.filter(x=>x.id!=='Idle').reduce((s,x)=>s+x.end-x.start,0);const end=timeline.at(-1)?.end||0;return {timeline,results,averages:{waiting:avg('waiting'),turnaround:avg('turnaround'),response:avg('response')},utilization:end?busy/end*100:0};
 }
 const higher=(a,b)=>priorityMode==='lower'?a.priority-b.priority:b.priority-a.priority;
 while(done<ps.length && t<100000){
  const arrived=ps.filter(p=>p.arrival<=t&&p.remaining>0);
  if(algorithm==='FCFS'||algorithm==='Round Robin'||algorithm==='Priority (Non-preemptive)'||algorithm==='SJF'){
   if(!current){let candidates=arrived.filter(p=>!ready.includes(p)&&p!==current); if(algorithm==='FCFS'||algorithm==='Round Robin') candidates.sort((a,b)=>a.arrival-b.arrival||a.order-b.order); else if(algorithm==='SJF') candidates.sort((a,b)=>a.remaining-b.remaining||a.arrival-b.arrival||a.order-b.order); else candidates.sort((a,b)=>higher(a,b)||a.arrival-b.arrival||a.order-b.order); current=candidates[0]||null;}
  } else {
   let candidates=arrived.slice(); if(algorithm==='SRTF')candidates.sort((a,b)=>a.remaining-b.remaining||a.arrival-b.arrival||a.order-b.order); else candidates.sort((a,b)=>higher(a,b)||a.arrival-b.arrival||a.order-b.order); current=candidates[0]||null;
  }
  if(!current){const next=ps.filter(p=>p.remaining>0).sort((a,b)=>a.arrival-b.arrival)[0];if(next&&next.arrival>t){addSegment('Idle',t,next.arrival);t=next.arrival;}else t++;continue;}
  if(current.first===null)current.first=t;
  const runFor=algorithm==='Round Robin'?Math.min(Math.max(1,+quantum||1),current.remaining):1;
  const start=t; current.remaining-=runFor;t+=runFor;addSegment(current.id,start,t);
  if(current.remaining===0){current.completion=t;done++;current=null;}
  else if(algorithm==='Round Robin')current=null;
 }
 const results=ps.map(p=>({id:p.id,arrival:p.arrival,burst:p.burst,priority:p.priority,completion:p.completion,turnaround:p.completion-p.arrival,waiting:p.completion-p.arrival-p.burst,response:(p.first??p.arrival)-p.arrival}));
 const avg=k=>results.reduce((s,p)=>s+p[k],0)/results.length; const busy=timeline.filter(x=>x.id!=='Idle').reduce((s,x)=>s+x.end-x.start,0); const end=timeline.at(-1)?.end||0;
 return {timeline,results,averages:{waiting:avg('waiting'),turnaround:avg('turnaround'),response:avg('response')},utilization:end?busy/end*100:0};
}
