export const SIZE=6,COUNT=36,UNKNOWN=0,INK=1,EMPTY=2,HISTORY_LIMIT=128;

export function runs(line) {
  const result=[];
  let length=0;
  for(const value of line) {
    if(value===INK)length++;
    else if(length){result.push(length);length=0}
  }
  if(length)result.push(length);
  return result;
}

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const validClue=c=>Array.isArray(c)&&Array.from(c).every(v=>Number.isInteger(v)&&v>=1&&v<=SIZE)&&
  c.reduce((x,y)=>x+y,0)+Math.max(0,c.length-1)<=SIZE;

const patterns=Array.from({length:64},(_,mask)=>Array.from({length:SIZE},(_,i)=>
  mask&(1<<i)?INK:EMPTY));

export function lineStatus(line,clue) {
  if(!Array.isArray(line)||line.length!==SIZE||!Array.from(line).every(v=>[UNKNOWN,INK,EMPTY].includes(v))||!validClue(clue)) {
    throw new TypeError('Invalid line or clue.');
  }
  const possible=patterns.some(candidate=>same(runs(candidate),clue)&&
    line.every((v,i)=>v===UNKNOWN||v===candidate[i]));
  if(!possible)return 'conflict';
  if(!line.includes(UNKNOWN))return 'complete';
  return 'open';
}

// Bounded catalogue integrity check only; never returns or changes a puzzle solution.
function hasSolution(rows,columns) {
  const options=clue=>patterns.filter(candidate=>same(runs(candidate),clue));
  const rowOptions=rows.map(options);
  function search(r,possibleColumns) {
    if(r===SIZE)return true;
    for(const row of rowOptions[r]) {
      const next=possibleColumns.map((list,c)=>list.filter(candidate=>candidate[r]===row[c]));
      if(next.every(list=>list.length)&&search(r+1,next))return true;
    }
    return false;
  }
  return search(0,columns.map(options));
}

export function validatePlate(spec) {
  if(!spec||typeof spec.id!=='string'||!spec.id||typeof spec.name!=='string'||!spec.name||
     !Array.isArray(spec.rows)||!Array.isArray(spec.columns)||spec.rows.length!==SIZE||spec.columns.length!==SIZE||
     !Array.from(spec.rows).every(validClue)||!Array.from(spec.columns).every(validClue))throw new TypeError('Invalid mosaic clues.');
  const sum=list=>list.flat().reduce((a,b)=>a+b,0);
  if(sum(spec.rows)!==sum(spec.columns))throw new TypeError('Clue totals differ.');
  if(!hasSolution(spec.rows,spec.columns))throw new TypeError('Clues have no complete mosaic.');
  return {id:spec.id,name:spec.name,rows:spec.rows.map(c=>c.slice()),columns:spec.columns.map(c=>c.slice())};
}

export function catalogue(raw) {
  if(!raw||raw.kind!=='original-fictional-nonograms'||!Array.isArray(raw.plates)||raw.plates.length!==3) {
    throw new TypeError('Invalid mosaic catalogue.');
  }
  const levels=raw.plates.map(validatePlate);
  if(new Set(levels.map(x=>x.id)).size!==3)throw new TypeError('Duplicate mosaic.');
  return levels;
}

export function inspect(cells,plate) {
  if(!Array.isArray(cells)||cells.length!==COUNT||!Array.from(cells).every(v=>[UNKNOWN,INK,EMPTY].includes(v))) {
    throw new TypeError('Invalid tile state.');
  }
  const rows=plate.rows.map((clue,r)=>lineStatus(cells.slice(r*SIZE,r*SIZE+SIZE),clue));
  const columns=plate.columns.map((clue,c)=>lineStatus(Array.from({length:SIZE},(_,r)=>cells[r*SIZE+c]),clue));
  const all=[...rows,...columns];
  const complete=all.filter(s=>s==='complete').length;
  const conflict=all.filter(s=>s==='conflict').length;
  const filled=cells.filter(v=>v===INK).length;
  const empty=cells.filter(v=>v===EMPTY).length;
  const unknown=COUNT-filled-empty;
  return {rows,columns,complete,conflict,filled,empty,unknown,won:unknown===0&&complete===SIZE*2};
}

export function start(plate) {
  return {plate,cells:Array(COUNT).fill(UNKNOWN),moves:0,past:[]};
}

export function paint(state,index,value) {
  if(!Number.isInteger(index)||index<0||index>=COUNT||![UNKNOWN,INK,EMPTY].includes(value)) {
    throw new RangeError('Invalid tile or brush.');
  }
  if(state.cells[index]===value||inspect(state.cells,state.plate).won)return state;
  const cells=state.cells.slice();
  cells[index]=value;
  return {...state,cells,moves:state.moves+1,past:[...state.past,state.cells.slice()].slice(-HISTORY_LIMIT)};
}

export function undo(state) {
  if(!state.past.length)return state;
  return {...state,cells:state.past.at(-1).slice(),moves:state.moves-1,past:state.past.slice(0,-1)};
}

export function nextFocus(index,key,ctrl=false) {
  if(!Number.isInteger(index)||index<0||index>=COUNT)throw new RangeError('Invalid focus position.');
  const r=Math.floor(index/SIZE),c=index%SIZE;
  if(key==='Home')return ctrl?0:r*SIZE;
  if(key==='End')return ctrl?COUNT-1:r*SIZE+SIZE-1;
  if(key==='ArrowUp')return r===0?index:index-SIZE;
  if(key==='ArrowDown')return r===SIZE-1?index:index+SIZE;
  if(key==='ArrowLeft')return c===0?index:index-1;
  if(key==='ArrowRight')return c===SIZE-1?index:index+1;
  return index;
}
