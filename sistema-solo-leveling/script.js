// Sistema Solo Leveling — Junio. Dados salvos neste navegador (localStorage).
const KEY = 'sl-junio-v1';
const RANKS = [[1,'E','O Mais Fraco'],[5,'D','Caçador Iniciante'],[10,'C','Caçador'],[15,'B','Caçador de Elite'],[20,'A','Caçador Rank A'],[30,'S','Monarca das Sombras']];
const TITLES = RANKS;
const SURPRISES = [
  {text:'20 flexões AGORA', xp:20, stat:'for', secs:180},
  {text:'30 agachamentos AGORA', xp:20, stat:'for', secs:180},
  {text:'Prancha de 1 minuto AGORA', xp:20, stat:'res', secs:120},
  {text:'Pendurar na barra 20 segundos', xp:15, stat:'for', secs:120},
  {text:'10 flexões fechadas AGORA', xp:15, stat:'for', secs:120},
  {text:'Beber 500ml de água agora', xp:10, stat:'res', secs:300},
  {text:'20 abdominais AGORA', xp:15, stat:'for', secs:180},
  {text:'Caminhar 10 minutos sem celular', xp:15, stat:'dis', secs:600},
  {text:'20 polichinelos AGORA', xp:10, stat:'res', secs:120},
  {text:'Ficar 5 min sem feed / sem rolar tela', xp:15, stat:'foc', secs:300},
];
const DAILY = {
  0:[['Descanso ativo: alongar 10 min',15,'res'],['Dormir às 00:30, sem feed na cama',20,'dis'],['Planejar a semana (treinos + trabalho)',15,'foc']],
  1:[['Treino Toji — 4 rodadas',40,'for'],['Acordar às 7h',15,'dis'],['Oração de Sansão antes do treino',10,'foc'],['Dormir às 00:30, sem feed na cama',20,'dis']],
  2:[['Acordar às 7h',15,'dis'],['Trabalho 12:00–20:40 com presença',25,'foc'],['Dormir às 00:30, sem feed na cama',20,'dis']],
  3:[['Treino Vegeta/Baki — 4 rodadas',40,'for'],['Acordar às 7h',15,'dis'],['Oração de Sansão antes do treino',10,'foc'],['Dormir às 00:30, sem feed na cama',20,'dis']],
  4:[['Acordar às 7h',15,'dis'],['Trabalho 12:00–20:40 com presença',25,'foc'],['Dormir às 00:30, sem feed na cama',20,'dis']],
  5:[['Treino Saitama — 6 rodadas',40,'for'],['Acordar às 7h',15,'dis'],['Oração de Sansão antes do treino',10,'foc'],['Dormir às 00:30, sem feed na cama',20,'dis']],
  6:[['Treino Garou (extra leve, opcional)',25,'res'],['Acordar às 7h',15,'dis'],['Dormir às 00:30, sem feed na cama',20,'dis']],
};
const DAY_NAMES = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

let state = load();
function load(){
  try{ const s = JSON.parse(localStorage.getItem(KEY)); if(s && typeof s.xp==='number') return s; }catch(e){}
  return {xp:0, stats:{for:5,res:5,dis:5,foc:5}, done:0, streak:0, lastDay:'', daily:{}, tests:[], surprise:null};
}
function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }
function xpForLevel(l){ return 100 + (l-1)*50; }
function levelFromXp(xp){ let l=1, rest=xp; while(rest >= xpForLevel(l)){ rest -= xpForLevel(l); l++; } return {level:l, inLevel:rest, need:xpForLevel(l)}; }
function rankFor(level){ let r=RANKS[0]; for(const x of RANKS){ if(level>=x[0]) r=x; } return r; }

const $ = id => document.getElementById(id);
const todayKey = new Date().toISOString().slice(0,10);

function render(){
  const {level, inLevel, need} = levelFromXp(state.xp);
  const [,rank,title] = rankFor(level);
  $('level').textContent = level;
  $('rank').textContent = rank;
  $('title').textContent = title;
  $('xp-fill').style.width = Math.min(100, inLevel/need*100) + '%';
  $('xp-text').textContent = inLevel + ' / ' + need + ' XP';
  $('total-done').textContent = state.done;
  $('streak').textContent = state.streak;
  for(const k of ['for','res','dis','foc']){
    $('stat-'+k).textContent = state.stats[k];
    $('bar-'+k).style.width = Math.min(100, state.stats[k]*4) + '%';
  }
  // Missão diária
  const dow = new Date().getDay();
  $('today-date').textContent = DAY_NAMES[dow] + ' • ' + new Date().toLocaleDateString('pt-BR');
  $('day-label').textContent = dow===1 ? 'Hoje é dia de Toji — costas e barra.' : dow===3 ? 'Hoje é dia de Vegeta/Baki — peito e explosão.' : dow===5 ? 'Hoje é dia de Saitama — corpo inteiro.' : dow===6 ? 'Hoje é dia do extra Garou (opcional).' : dow===0 ? 'Domingo em casa — descanso ativo.' : 'Hoje é dia de trabalho 12:00–20:40.';
  const quests = DAILY[dow];
  const doneSet = state.daily[todayKey] || [];
  const list = $('daily-list'); list.innerHTML = '';
  quests.forEach((q,i)=>{
    const li = document.createElement('li');
    if(doneSet.includes(i)) li.className='done';
    li.innerHTML = '<input type="checkbox" '+(doneSet.includes(i)?'checked':'')+' /> <span></span> <span class="xp">+'+q[1]+' XP</span>';
    li.querySelector('span').textContent = q[0];
    li.querySelector('input').addEventListener('change', e=>{
      const set = state.daily[todayKey] || (state.daily[todayKey]=[]);
      if(e.target.checked){ if(!set.includes(i)) set.push(i); } else { state.daily[todayKey]=set.filter(x=>x!==i); }
      save(); render();
    });
    list.appendChild(li);
  });
  $('daily-progress-text').textContent = doneSet.length + '/' + quests.length + ' concluídas';
  $('daily-fill').style.width = (doneSet.length/quests.length*100) + '%';
  $('btn-complete-day').disabled = doneSet.length !== quests.length || state.lastDay === todayKey;
  // Testes
  const tl = $('test-list'); tl.innerHTML = '';
  state.tests.slice().sort((a,b)=>a.week-b.week).forEach(t=>{
    const li = document.createElement('li');
    li.textContent = 'Semana ' + t.week + ': barra ' + t.pull + ' • flexões ' + t.push + ' • pendurado ' + t.hang + 's • prancha ' + t.plank + 's';
    tl.appendChild(li);
  });
  drawChart();
  renderSurprise();
}

function gainXp(amount, stat){
  const before = levelFromXp(state.xp).level;
  state.xp += amount; state.done++;
  if(stat) state.stats[stat] = Math.min(99, state.stats[stat] + 1);
  save();
  const after = levelFromXp(state.xp).level;
  if(after > before) showModal('LEVEL UP! Agora você é nível ' + after + ' — Rank ' + rankFor(after)[1] + '.', '+' + amount + ' XP');
  render();
}
function showModal(text, reward){
  document.querySelector('.congrats').textContent = '“Parabéns, fechou?”';
  $('modal-reward').textContent = reward + (text.startsWith('LEVEL') ? ' • ' + text : '');
  if(!text.startsWith('LEVEL')) $('modal-reward').textContent = reward;
  $('shizuku-modal').hidden = false;
}
$('btn-close-modal').addEventListener('click', ()=>{ $('shizuku-modal').hidden = true; });

$('btn-complete-day').addEventListener('click', ()=>{
  const dow = new Date().getDay();
  const total = DAILY[dow].reduce((s,q)=>s+q[1],0) + 100;
  DAILY[dow].forEach(q=>{ state.stats[q[2]] = Math.min(99, state.stats[q[2]] + 1); });
  state.lastDay = todayKey;
  if(state.streakDate !== todayKey){ state.streak++; state.streakDate = todayKey; }
  gainXp(total, null);
  showModal('', '+' + total + ' XP — missão diária completa');
});

let surpriseTimer = null;

// --- Notificações do navegador (missão surpresa) ---
// Funciona enquanto o site estiver aberto em alguma aba: o Sistema avisa
// mesmo que o Junio esteja em outra aba. Sem servidor de push, não dá para
// avisar com o site totalmente fechado.
function notifyStatusText(){
  if(!('Notification' in window)) return 'Este navegador não suporta notificações.';
  if(Notification.permission === 'granted') return 'Notificações ativas — o Sistema avisa mesmo em outra aba (com o site aberto).';
  if(Notification.permission === 'denied') return 'Notificações bloqueadas. Para ativar: Chrome no celular → ⋮ → Configurações do site → Notificações → Permitir.';
  return 'Notificações desligadas — toque em "Ativar notificações" para o Sistema te avisar.';
}
function updateNotifyUI(){
  const el = $('notify-status'); if(!el) return;
  el.textContent = notifyStatusText();
  const btn = $('btn-notify'); if(btn) btn.textContent = Notification.permission === 'granted' ? '🔔 Notificações ativas' : '🔔 Ativar notificações';
}
function sendSystemNotification(title, body){
  if(!('Notification' in window) || Notification.permission !== 'granted') return false;
  try { new Notification(title, {body: body, tag: 'sl-surpresa'}); return true; } catch(e){ return false; }
}
function spawnSurprise(){
  const s = SURPRISES[Math.floor(Math.random()*SURPRISES.length)];
  state.surprise = {...s, deadline: Date.now() + s.secs*1000};
  save(); render();
  sendSystemNotification('⚠ SISTEMA — Missão extra', s.text + ' (+' + s.xp + ' XP)');
}
function scheduleAutoSurprise(){
  // A cada 45–90 min, chance de o Sistema chamar sozinho (só com a página aberta).
  const delay = (45 + Math.random()*45) * 60 * 1000;
  setTimeout(()=>{
    if(!state.surprise && Math.random() < 0.6) spawnSurprise();
    scheduleAutoSurprise();
  }, delay);
}
function renderSurprise(){
  const box = $('surprise-box');
  if(!state.surprise){ box.className='surprise-box empty'; box.innerHTML='<p class="surprise-none">Nenhuma missão surpresa ativa no momento.<br/>O Sistema está observando…</p>'; $('btn-cancel-surprise').hidden = true; return; }
  box.className='surprise-box active';
  box.innerHTML = '<p class="sys-tag">◈ SISTEMA ◈</p><h3>MISSÃO SECUNDÁRIA</h3><p style="font-size:18px;font-weight:700">'+state.surprise.text+'</p><p class="timer" id="surprise-timer"></p><p class="muted">Recompensa: +'+state.surprise.xp+' XP</p><button id="btn-done-surprise" class="btn primary" style="margin-top:10px">Missão cumprida</button>';
  $('btn-cancel-surprise').hidden = false;
  $('btn-done-surprise').addEventListener('click', ()=>{
    const s = state.surprise; state.surprise = null;
    clearInterval(surpriseTimer);
    gainXp(s.xp, s.stat);
    showModal('', '+' + s.xp + ' XP — missão secundária cumprida');
  });
  tickSurprise();
}
function tickSurprise(){
  clearInterval(surpriseTimer);
  if(!state.surprise) return;
  const update = ()=>{
    const left = Math.max(0, Math.round((state.surprise.deadline - Date.now())/1000));
    const el = $('surprise-timer'); if(el) el.textContent = Math.floor(left/60) + ':' + String(left%60).padStart(2,'0');
    if(left<=0){ clearInterval(surpriseTimer); state.surprise=null; save(); render(); }
  };
  update(); surpriseTimer = setInterval(update, 1000);
}
$('btn-surprise').addEventListener('click', ()=>{ spawnSurprise(); });
$('btn-cancel-surprise').addEventListener('click', ()=>{
  state.surprise = null; state.xp = Math.max(0, state.xp - 10);
  clearInterval(surpriseTimer); save(); render();
});

$('test-form').addEventListener('submit', e=>{
  e.preventDefault();
  const t = {week:+$('test-week').value, pull:+$('test-pull').value||0, push:+$('test-push').value||0, hang:+$('test-hang').value||0, plank:+$('test-plank').value||0};
  state.tests = state.tests.filter(x=>x.week!==t.week); state.tests.push(t);
  gainXp(50, 'res');
  showModal('', '+50 XP — teste da semana ' + t.week + ' registrado');
  e.target.reset();
});
function drawChart(){
  const c = $('chart'), ctx = c.getContext('2d');
  ctx.clearRect(0,0,c.width,c.height);
  const tests = state.tests.slice().sort((a,b)=>a.week-b.week);
  ctx.fillStyle = '#93a1c4'; ctx.font = '13px sans-serif';
  if(tests.length < 1){ ctx.fillText('Sem testes ainda — registra o teste da semana 4, 8 ou 12.', 16, 30); return; }
  const series = [['Flexões','push','#39c6ff'],['Barra','pull','#ffc233'],['Prancha (s)','plank','#37d67a']];
  const max = Math.max(10, ...tests.flatMap(t=>[t.push,t.pull,t.plank]));
  series.forEach((s,si)=>{
    ctx.strokeStyle = s[2]; ctx.lineWidth = 2; ctx.beginPath();
    tests.forEach((t,i)=>{ const x = 50 + i*(560/Math.max(1,tests.length-1||1)); const y = 210 - (t[s[1]]/max)*170; i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
    ctx.stroke();
    ctx.fillStyle = s[2]; ctx.fillText(s[0], 16, 24 + si*18);
  });
  tests.forEach((t,i)=>{ const x = 50 + i*(560/Math.max(1,tests.length-1||1)); ctx.fillStyle='#93a1c4'; ctx.fillText('Sem ' + t.week, x-14, 230); });
}
$('btn-reset').addEventListener('click', ()=>{
  if(confirm('Zerar todo o progresso do Sistema? XP, nível e testes serão apagados.')){
    localStorage.removeItem(KEY); state = load(); save(); render();
  }
});

// --- Ligar o botão de notificações ---
const btnNotify = $('btn-notify');
if(btnNotify){
  btnNotify.addEventListener('click', async ()=>{
    if(!('Notification' in window)){ alert('Este navegador não suporta notificações.'); return; }
    if(Notification.permission === 'granted'){ updateNotifyUI(); return; }
    let p;
    try { p = await Notification.requestPermission(); } catch(e){ p = Notification.permission; }
    if(p === 'granted') sendSystemNotification('◈ SISTEMA ◈', 'Notificações ativas. O Sistema vai te avisar quando surgir uma missão extra.');
    updateNotifyUI();
  });
}
updateNotifyUI();
scheduleAutoSurprise();
render();
