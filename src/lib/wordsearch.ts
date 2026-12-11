export type SearchWord={word:string;path:number[]}
export function makeWordSearch(input:string[],size=10,random=Math.random){
  const grid=Array<string>(size*size).fill('');const placed:SearchWord[]=[];const dirs=[[1,0],[0,1],[1,1]]
  for(const original of [...new Set(input.map(w=>w.toUpperCase().replace(/[^A-Z]/g,'')))].filter(w=>w.length>1&&w.length<=size).sort((a,b)=>b.length-a.length).slice(0,5)){
    for(let attempt=0;attempt<200;attempt++){const [dx,dy]=dirs[Math.floor(random()*dirs.length)]!;const x=Math.floor(random()*size),y=Math.floor(random()*size);const endX=x+dx!*(original.length-1),endY=y+dy!*(original.length-1);if(endX>=size||endY>=size)continue;const path=Array.from(original,(_,i)=>(y+dy!*i)*size+x+dx!*i);if(path.some((p,i)=>grid[p]&&grid[p]!==original[i]))continue;path.forEach((p,i)=>grid[p]=original[i]!);placed.push({word:original,path});break}
  }
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';return {size,grid:grid.map(c=>c||alphabet[Math.floor(random()*26)]!),words:placed}
}
export function linePath(start:number,end:number,size:number){const x1=start%size,y1=Math.floor(start/size),x2=end%size,y2=Math.floor(end/size),dx=x2-x1,dy=y2-y1;if(dx!==0&&dy!==0&&Math.abs(dx)!==Math.abs(dy))return[];const length=Math.max(Math.abs(dx),Math.abs(dy));return Array.from({length:length+1},(_,i)=>(y1+Math.sign(dy)*i)*size+x1+Math.sign(dx)*i)}
