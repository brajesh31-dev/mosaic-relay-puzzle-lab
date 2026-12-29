import {catalogue,start,paint,undo,inspect,nextFocus,UNKNOWN,INK,EMPTY} from './model.mjs?v=88f9385d1c3c';
const $=id=>document.getElementById(id);
let levels=[],state,brush=INK,focused=0,tiles=[],rowClues=[],columnClues=[],busy=false;
const labels=['unknown','ink filled','marked empty'];

function node(tag,content,parent) {
  const el=document.createElement(tag);
  el.textContent=content;
  parent.append(el);
  return el;
}

function clue(c,kind,index,parent) {
  const el=node('div','',parent);
  el.className='clue '+kind;
  el.setAttribute('role','img');
  el.dataset.index=String(index);
  for(const run of c.length?c:[0])node('span',String(run),el);
  const mark=node('span','○',el);
  mark.className='clue-mark';
  return el;
}

function clueUpdate(el,clue,status,kind,index) {
  el.className='clue '+kind+' '+status;
  el.querySelector('.clue-mark').textContent=status==='complete'?'✓':status==='conflict'?'!':'○';
  el.dataset.status=status;
  el.setAttribute('aria-label',kind+' '+(index+1)+' clue '+(clue.join(' ')||'0')+', '+status);
}

function render(message) {
  const result=inspect(state.cells,state.plate);
  $('title').textContent=state.plate.name;
  $('complete').textContent=result.complete+'/12';
  for(const k of ['filled','empty','unknown','conflict'])$(k).textContent=String(result[k]);
  $('moves').textContent=String(state.moves);
  $('win').hidden=!result.won;
  $('undo').disabled=!state.past.length;
  $('status').textContent=message||(result.won?'All cells explicitly resolved.':result.conflict?'One or more lines cannot match the clues with these marks.':'Keep resolving the ink and empty tiles.');
  rowClues.forEach((el,i)=>clueUpdate(el,state.plate.rows[i],result.rows[i],'row',i));
  columnClues.forEach((el,i)=>clueUpdate(el,state.plate.columns[i],result.columns[i],'column',i));
  tiles.forEach((el,i)=>{
    const v=state.cells[i],r=Math.floor(i/6),c=i%6;
    el.className='tile '+(v===INK?'ink':v===EMPTY?'empty':'unknown');
    el.textContent=v===EMPTY?'×':v===INK?'▪':'';
    el.dataset.value=String(v);
    el.setAttribute('aria-label',`Row ${r+1} column ${c+1}, ${labels[v]}; row clue ${state.plate.rows[r].join(' ')||'0'}, ${result.rows[r]}; column clue ${state.plate.columns[c].join(' ')||'0'}, ${result.columns[c]}`);
    el.disabled=result.won;
    el.tabIndex=!result.won&&i===focused?0:-1;
  });
}

function activate(i) {
  focused=i;
  const old=state;
  state=paint(state,i,brush);
  const won=inspect(state.cells,state.plate).won;
  render(old===state?'This tile already has the selected mark; no edit counted.':undefined);
  if(won)$('undo').focus();
}

function makeBoard() {
  const board=$('board');
  board.replaceChildren();
  tiles=[];rowClues=[];columnClues=[];
  const corner=node('div','R/C',board);
  corner.className='corner';
  for(let c=0;c<6;c++)columnClues.push(clue(state.plate.columns[c],'column',c,board));
  for(let r=0;r<6;r++) {
    rowClues.push(clue(state.plate.rows[r],'row',r,board));
    for(let c=0;c<6;c++) {
      const i=r*6+c,el=node('button','',board);
      el.type='button';el.dataset.index=String(i);
      el.addEventListener('click',()=>activate(i));
      el.addEventListener('focus',()=>{
        focused=i;
        tiles.forEach((tile,j)=>{if(!tile.disabled)tile.tabIndex=j===i?0:-1});
      });
      el.addEventListener('keydown',event=>{
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        tiles[nextFocus(i,event.key,event.ctrlKey)].focus();
      });
      tiles.push(el);
    }
  }
  focused=0;
  render();
}

function select(level) {
  state=start(level);
  $('level').value=level.id;
  brush=INK;
  document.querySelector('input[name="brush"][value="1"]').checked=true;
  makeBoard();
}

async function load() {
  if(busy)return;
  busy=true;
  $('workspace').hidden=true;
  $('level').disabled=true;
  $('retry').hidden=true;
  $('load').textContent='Opening the clue register…';
  try {
    const response=await fetch('./catalogue.json?v=9bdc8e6c8236');
    if(!response.ok)throw new Error('Catalogue unavailable.');
    levels=catalogue(await response.json());
    $('level').replaceChildren();
    for(const level of levels) {
      const o=node('option',level.name,$('level'));
      o.value=level.id;
    }
    select(levels[0]);
    $('level').disabled=false;
    $('workspace').hidden=false;
    $('load').textContent='Three original six-by-six clues loaded.';
  } catch {
    $('load').textContent='The local clue register could not be opened. Retry to play.';
    $('retry').hidden=false;
  } finally {busy=false}
}

for(const el of document.querySelectorAll('input[name="brush"]'))el.addEventListener('change',()=>{
  if(el.checked) {
    brush=Number(el.value);
    $('status').textContent='Brush: '+labels[brush]+'. Tile state unchanged.';
  }
});
$('level').addEventListener('change',()=>select(levels.find(s=>s.id===$('level').value)));
$('undo').addEventListener('click',()=>{state=undo(state);render('Previous edit restored.');});
$('reset').addEventListener('click',()=>{select(state.plate);$('status').textContent='Original blank mosaic restored.';});
$('retry').addEventListener('click',load);
load();
