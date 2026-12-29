import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {runs,lineStatus,validatePlate,catalogue,inspect,start,paint,undo,nextFocus,HISTORY_LIMIT} from '../site/model.mjs';
const read=name=>fs.readFileSync(new URL('../site/'+name,import.meta.url));
const raw=JSON.parse(read('catalogue.json')),levels=catalogue(raw);
const answers=[
  ['001100','011110','111111','110011','011110','001100'],
  ['110000','011000','001100','000110','000011','111111'],
  ['000000','001100','011110','111111','011110','001100']
];
const clueOf=word=>Array.from(word.matchAll(/1+/g),m=>m[0].length);
const key=clue=>clue.join(',');
const binary=Array.from({length:64},(_,n)=>n.toString(2).padStart(6,'0'));

function oracle(line,clue) {
  const feasible=binary.some(word=>key(clueOf(word))===key(clue)&&line.every((v,i)=>
    v===0||v===1&&word[i]==='1'||v===2&&word[i]==='0'));
  if(!feasible)return 'conflict';
  return line.includes(0)?'open':'complete';
}

test('all 64 binary run patterns against independent string run extraction',()=>{
  for(const word of binary) {
    const line=[...word].map(c=>c==='1'?1:2);
    assert.deepEqual(runs(line),clueOf(word));
  }
});

test('all 729 tri-state lines and every distinct valid clue against independent feasibility',()=>{
  const clues=Array.from(new Map(binary.map(word=>[key(clueOf(word)),clueOf(word)])).values());
  let cases=0;
  for(let n=0;n<729;n++) {
    const line=n.toString(3).padStart(6,'0').split('').map(Number);
    for(const clue of clues) {
      assert.equal(lineStatus(line,clue),oracle(line,clue));
      cases++;
    }
  }
  assert.equal(cases,729*clues.length);
  assert.equal(clues.length,21);
});

test('independent exhaustive row-mask solver proves each original clue matrix exactly unique',()=>{
  let visited=0;
  levels.forEach((plate,i)=>{
    const answer=answers[i];
    assert.deepEqual(answer.map(clueOf),plate.rows);
    assert.deepEqual(Array.from({length:6},(_,c)=>clueOf(answer.map(row=>row[c]).join(''))),plate.columns);
    const options=plate.rows.map(clue=>binary.filter(word=>key(clueOf(word))===key(clue)));
    const solutions=[];
    function enumerate(rows) {
      if(rows.length===6) {
        visited++;
        const match=plate.columns.every((clue,c)=>key(clueOf(rows.map(r=>r[c]).join('')))===key(clue));
        if(match)solutions.push(rows);
        return;
      }
      for(const row of options[rows.length])enumerate([...rows,row]);
    }
    enumerate([]);
    assert.equal(solutions.length,1);
    assert.deepEqual(solutions[0],answer);
  });
  assert.equal(visited,4025);
});

test('all three full play witnesses require 36 explicitly assigned cells',()=>{
  levels.forEach((plate,i)=>{
    let state=start(plate);
    const values=answers[i].join('').split('').map(v=>v==='1'?1:2);
    const initial=inspect(state.cells,plate);
    assert.deepEqual([initial.complete,initial.conflict,initial.unknown,initial.won],[0,0,36,false]);
    for(let j=0;j<36;j++)if(values[j]===1)state=paint(state,j,1);
    assert.equal(inspect(state.cells,plate).won,false);
    for(let j=0;j<36;j++)if(values[j]===2)state=paint(state,j,2);
    const done=inspect(state.cells,plate);
    assert.deepEqual([done.complete,done.conflict,done.filled,done.empty,done.unknown,done.won],[12,0,[22,16,18][i],[14,20,18][i],0,true]);
    assert.equal(state.moves,36);
    assert.equal(paint(state,0,0),state);
    state=undo(state);
    assert.equal(inspect(state.cells,plate).won,false);
    assert.equal(state.moves,35);
  });
});

test('line completion, marked empty and genuine conflicts',()=>{
  assert.equal(lineStatus([1,1,0,0,0,0],[2]),'open');
  assert.equal(lineStatus([1,1,2,2,2,2],[2]),'complete');
  assert.equal(lineStatus([1,2,1,0,0,0],[2]),'conflict');
  assert.equal(lineStatus([2,2,2,2,2,0],[]),'open');
  assert.equal(lineStatus([2,2,2,2,2,2],[]),'complete');
  assert.equal(lineStatus([0,0,0,1,0,0],[]),'conflict');
  const s=inspect([1,...Array(35).fill(0)],levels[2]);
  assert.equal(s.conflict,1);
  assert.equal(s.rows[0],'conflict');
});

test('tri-state no-op, bounded history, erase and reset',()=>{
  let state=start(levels[0]);
  assert.equal(paint(state,0,0),state);
  state=paint(state,0,1);
  assert.equal(state.cells[0],1);
  assert.equal(paint(state,0,1),state);
  state=paint(state,0,2);
  state=paint(state,0,0);
  assert.equal(state.moves,3);
  state=undo(state);
  assert.equal(state.cells[0],2);
  for(let i=0;i<140;i++)state=paint(state,0,i%2?1:2);
  assert.equal(state.past.length,HISTORY_LIMIT);
  for(let i=0;i<HISTORY_LIMIT;i++)state=undo(state);
  assert.equal(state.past.length,0);
  assert.equal(undo(state),state);
  assert.deepEqual(start(levels[0]).cells,Array(36).fill(0));
});

test('all focus positions, invalid brush/line/plate and impossible equal-total clues',()=>{
  for(let i=0;i<36;i++) {
    const r=Math.floor(i/6),c=i%6;
    assert.equal(nextFocus(i,'ArrowUp'),r?i-6:i);
    assert.equal(nextFocus(i,'ArrowDown'),r<5?i+6:i);
    assert.equal(nextFocus(i,'ArrowLeft'),c?i-1:i);
    assert.equal(nextFocus(i,'ArrowRight'),c<5?i+1:i);
    assert.equal(nextFocus(i,'Home'),r*6);
    assert.equal(nextFocus(i,'End'),r*6+5);
    assert.equal(nextFocus(i,'Home',true),0);
    assert.equal(nextFocus(i,'End',true),35);
  }
  assert.throws(()=>paint(start(levels[0]),36,1));
  assert.throws(()=>paint(start(levels[0]),0,3));
  assert.throws(()=>lineStatus(Array(6),[1]));
  assert.throws(()=>lineStatus([0,0,0,0,0,0],[4,3]));
  assert.throws(()=>inspect(Array(36),levels[0]));
  assert.throws(()=>catalogue({kind:'invalid'}));
  const impossible={id:'bad',name:'Bad',rows:[[6],[],[],[],[],[]],columns:[[6],[],[],[],[],[]]};
  assert.throws(()=>validatePlate(impossible),/no complete mosaic/);
});

test('exact static canonical,CSP and asset content versions',()=>{
  const html=read('index.html').toString(),app=read('app.mjs').toString(),missing=read('404.html').toString();
  assert.deepEqual(Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]),['https://brajesh31-dev.github.io/mosaic-relay-puzzle-lab/']);
  assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'"));
  for(const [file,parent] of [['mosaic.svg',html],['style.css',html],['style.css',missing],['app.mjs',html],['model.mjs',app],['catalogue.json',app]]) {
    const hash=crypto.createHash('sha256').update(read(file)).digest('hex').slice(0,12);
    assert.ok(parent.includes(file+'?v='+hash),file);
  }
});
