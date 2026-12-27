const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const dialog=$('dialog'), content=$('#content'), goal=1000000;
const format=n=>n.toLocaleString('en-US');
const title=s=>s[0].toUpperCase()+s.slice(1);
const preview=location.protocol==='file:';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-aspect-ratio:4/5),(max-width:720px) and (orientation:portrait)');
let audio, sound=false, state, busy=false, panel='', timer, voter, online=false;
function effect(success=false){
  if(!sound)return;
  try{
    audio??=new AudioContext();
    audio.resume();
    const wave=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
    wave.type='sine';
    wave.frequency.setValueAtTime(success?150:580,t);
    wave.frequency.exponentialRampToValueAtTime(success?790:270,t+.12);
    gain.gain.setValueAtTime(.1,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);
    wave.connect(gain).connect(audio.destination);wave.start();wave.stop(t+.21);
  }catch{}
}
$('#audio').onclick=()=>{
  sound=!sound;
  $('#audio').setAttribute('aria-pressed',String(sound));
  $('#audio use').setAttribute('href',sound?'#sound':'#mute');
  effect();
};
function flash(text,duration=3000){
  clearTimeout(timer);$('#flash').textContent=text;$('#flash').hidden=false;
  if(duration)timer=setTimeout(()=>$('#flash').hidden=true,duration);
}
function pop(side){
  effect(true);
  if(reduced.matches)return;
  const art=$('.'+side+' .art');
  art.animate([{transform:'scale(1)'},{transform:'scale(.8)'},{transform:'scale(1.18) rotate(8deg)'},{transform:'scale(1)'}],{duration:620});
  for(let i=0;i<65;i++){
    const p=document.createElement('i');
    p.style.background=i%2?'black':'white';
    $('#confetti').append(p);
    const dx=(Math.random()-.5)*innerWidth*1.5;
    p.animate([{transform:'scale(.1)'},{transform:'translate('+dx*.6+'px,-'+Math.random()*50+'vh) rotate(300deg)',offset:.38},{transform:'translate('+dx+'px,65vh) rotate(780deg)'}],{duration:1000+Math.random()*850,easing:'ease-out'}).onfinish=()=>p.remove();
  }
}
function modal(name,heading,html){
  panel=name;$('#modal-title').textContent=heading;
  content.innerHTML=html;
  dialog.showModal();effect();
}
$('.dismiss').onclick=()=>dialog.close();
dialog.onclose=()=>{panel=''};
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
};
$('#help').onclick=()=>modal('help','How to play',`
  <p><b>Pick a side.</b> Choose Black or White, then confirm. You get one permanent vote in this browser.</p>
  <p><b>Watch the battle.</b> The split moves with the vote share. The first team to pull ahead takes more space.</p>
  <p><b>At 1,000,000 votes</b> voting closes. The side with more votes wins. An even split is a draw.</p>
  <small>${preview?'Offline preview. Votes stay on this device.':'The server stores a hashed browser ID and your choice. Country totals use approximate network location when available.'}</small>`);
function ranks(){
  content.replaceChildren();
  if(!state?.countries.length){
    content.textContent=!online?'Waiting for a connection.':'No country totals yet. The first three countries to vote will appear here.';
    return;
  }
  const names=new Intl.DisplayNames(['en'],{type:'region'});
  state.countries.forEach(({code,votes},i)=>{
    const row=document.createElement('div'),count=document.createElement('b');
    row.className='rank';
    row.textContent=(i+1)+'.  '+names.of(code);
    count.textContent=format(votes);
    row.append(count);content.append(row);
  });
  content.append('Ranked by total votes across both sides.');
}
$('#countries').onclick=()=>{modal('countries','Top countries','');ranks()};
$('.share').onclick=async()=>{
  const message=state?.mine?'I voted '+title(state.mine)+'! Which side are you on?':'Black vs White. Which side are you on?';
  const url=preview?'':location.origin+'/';
  if(navigator.share&&url){
    try{await navigator.share({title:'Color Vote',text:message,url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  modal('share','Share the battle','<p></p><input aria-label="Share text" readonly><button class="action">Copy link</button>');
  $('#content p').textContent=preview?'Preview only. Host the game to share a live voting link.':message;
  const input=$('input');
  input.value=url||message;
  if(!url)$('.action').textContent='Copy message';
  $('.action').onclick=async()=>{
    input.select();
    try{await navigator.clipboard.writeText(input.value);$('.action').textContent='Copied!'}
    catch{$('.action').textContent=document.execCommand('copy')?'Copied!':'Select and copy above'}
  };
};
function updateNumber(el,text){
  if(el.textContent===text)return;
  el.textContent=text;
  if(!reduced.matches)el.animate([{transform:'translateY(-5px)',opacity:.5},{transform:'none',opacity:1}],{duration:320});
}
function layout(){
  if(!state)return;
  const total=state.black+state.white;
  const pct=total?state.black/total*100:50;
  const maxShift=portrait.matches?6:12;
  const split=Math.min(50+maxShift,Math.max(50-maxShift,pct));
  $('#arena').style.setProperty('--split',split+'%');
}
portrait.addEventListener('change',layout);
function render(data){
  const total=data.black+data.white,done=total>=goal;
  const winner=data.white===data.black?'draw':data.white>data.black?'white':'black';
  const finish=done&&(!state||state.black+state.white<goal);
  state=data;
  $('#status').textContent=done?'FINAL':preview?'DEMO':'LIVE';
  updateNumber($('#total'),format(total));
  const pct=total?Math.round(data.black/total*1000)/10:0;
  layout();
  for(const team of all('.team')){
    const side=team.dataset.team,button=team.querySelector('button'), mine=data.mine===side;
    const share=side==='black'||!total?pct:(1000-Math.round(pct*10))/10;
    updateNumber(team.querySelector('strong'),share+'%');
    updateNumber(team.querySelector('.stats span'),format(data[side])+(data[side]===1?' vote':' votes'));
    button.disabled=!!data.mine||done||busy;
    button.classList.toggle('other',done?winner!==side&&winner!=='draw':data.mine&&!mine);
    button.querySelector('span').textContent=done?(winner==='draw'?'Draw':winner===side?title(side)+' wins!':'Final score'):mine?'Your vote':data.mine?'Vote locked':'Vote '+title(side);
    button.querySelector('use').setAttribute('href',done?(winner===side?'#trophy':'#lock'):mine?'#check':data.mine?'#lock':'#arrow');
  }
  if(panel==='countries')ranks();
  if(panel==='confirm'&&(done||data.mine))dialog.close();
  if(finish){
    if(winner!=='draw')pop(winner);
    flash(winner==='draw'?'1,000,000 votes — a perfect draw!':title(winner)+' wins with '+format(data[winner])+' votes!',5000);
  }
}
function demo(side){
  let mine=localStorage.getItem('cv.demo');
  const accepted=!!side&&!mine;
  if(accepted){mine=side;localStorage.setItem('cv.demo',side)}
  return {black:271469+Number(mine==='black'),white:236137+Number(mine==='white'),countries:[{code:'IN',votes:83214},{code:'US',votes:71540},{code:'BR',votes:59672}],mine,accepted};
}
async function refresh(side){
  if(busy){if(side)setTimeout(()=>refresh(side),200);return;}
  busy=true;
  if(side)for(const b of all('.vote'))b.disabled=true;
  try{
    let data;
    if(preview)data=demo(side);
    else{
      voter=localStorage.getItem('cv.id');
      if(!voter){
        voter=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
        localStorage.setItem('cv.id',voter);
      }
      const headers={'x-voter':voter};
      if(side)headers['x-side']=side;
      const res=await fetch('/api/vote',{method:side?'POST':'GET',headers,cache:'no-store',signal:AbortSignal.timeout(14000)});
      if(!res.ok)throw Error();
      data=await res.json();
    }
    busy=false;
    if(!online)$('#flash').hidden=true;
    online=true;
    render(data);
    if(side&&data.accepted&&data.black+data.white<goal){
      pop(side);flash('Vote counted • Team '+title(side)+'!',3200);
    }
  }catch{
    online=false;busy=false;$('#status').textContent='OFFLINE';
    all('.vote').forEach(b=>b.disabled=true);
    flash(preview?'Allow local storage to play the demo.':'Can’t sync votes. Retrying…',0);
  }
}
all('.vote').forEach(b=>b.onclick=()=>{
  const side=b.closest('.team').dataset.team;
  modal('confirm','Vote '+side+'?','<p>You get one vote. Once you confirm, you can’t switch sides.</p><button class="action">Confirm '+title(side)+'</button>');
  $('.action').onclick=()=>{dialog.close();refresh(side)};
});
if(preview)$('#status').textContent='DEMO';
refresh();
setInterval(()=>{if(!document.hidden&&!preview&&(!state||state.black+state.white<goal))refresh()},4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
window.addEventListener('storage',()=>refresh());
