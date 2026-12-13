export function bankers(available, allocation, maximum){
 const n=allocation.length,m=available.length; const need=maximum.map((row,i)=>row.map((v,j)=>v-allocation[i][j])); let work=[...available],finish=Array(n).fill(false),sequence=[]; let changed=true;
 while(changed){changed=false;for(let i=0;i<n;i++){if(!finish[i]&&need[i].every((v,j)=>v<=work[j])){work=work.map((v,j)=>v+allocation[i][j]);finish[i]=true;sequence.push(`P${i}`);changed=true;}}}
 return {need,sequence,safe:finish.every(Boolean),unfinished:finish.map((v,i)=>v?null:`P${i}`).filter(Boolean)};
}
