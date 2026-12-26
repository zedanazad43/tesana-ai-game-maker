/* Tesana AI game maker clone: page behavior and local game generator */
(function () {
  'use strict';

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  // ---------- data ----------
  const CHIPS = [
    { label: 'Isometric tactical RPG', c: '#8a7a5c' },
    { label: 'Sky pirates', c: '#4a90e2' },
    { label: '3D third-person action RPG', c: '#c76d3a' },
    { label: 'Cartoon FPS', c: '#e0a33a' },
    { label: '3D third-person open-world', c: '#3d5a4f' },
    { label: 'Train tycoon', c: '#b5651d' },
    { label: 'Isometric exploration RPG', c: '#5f8d4e' },
    { label: 'Monster tamer', c: '#7c5cff' }
  ];

  const GAMES = [
    { title: 'BODY-CAM', author: '@tesanastudios', genre: 'Shooter', online: 19, players: '71,178', prompt: 'Make a first-person body-cam shooter in a dark house with zombies', c1: '#4b5563', c2: '#111827' },
    { title: 'Commando: Alien Invasion', author: '@Sharky', genre: 'Shooter', online: 0, players: '285', prompt: 'Make a top-down shooter where commandos fight an alien invasion in the snow', c1: '#bfe3f5', c2: '#2b6cb0' },
    { title: 'FASTLANE: Open World Racing', author: '@jonesiller', genre: 'Racing', online: 5, players: '18,424', prompt: 'Make a racing game with a red sports car on a highway at sunset', c1: '#f59e0b', c2: '#7c2d12' },
    { title: 'Souls of Eternity', author: '@Sharky', genre: 'RPG', online: 0, players: '979', prompt: 'Make a dark fantasy RPG with a hero exploring a ruined world', c1: '#3b2f4a', c2: '#120c1a' },
    { title: 'Pitch Legends', author: '@aidan97', genre: 'Sports', online: 0, players: '5,613', prompt: 'Make a puzzle game with green football pitch colors', c1: '#4caf50', c2: '#1b5e20' },
    { title: 'Zero Summit', author: '@eversnow', genre: 'Sports', online: 0, players: '7,348', prompt: 'Make a survival game on a snowy mountain summit', c1: '#d7ebfa', c2: '#5b8fb9' },
    { title: 'Ride or Die', author: '@Sharky', genre: 'Racing', online: 9, players: '5,919', prompt: 'Make a neon racing game ride or die through a city', c1: '#f97316', c2: '#312e81' },
    { title: 'platy.io', author: '@da_pplaty_lord', genre: 'Survival', online: 0, players: '13,356', prompt: 'Make a survival arena game with a green blocky forest look', c1: '#34d399', c2: '#065f46' }
  ];

  const GENRES = {
    'Platformers': { c1: '#6d8a82', c2: '#2b3a36', prompt: 'Make a platformer game where you jump on platforms and collect coins' },
    'Shooters': { c1: '#7c3aed', c2: '#1e1b4b', prompt: 'Make a space shooter with enemies and lasers' },
    'Racing games': { c1: '#f59e0b', c2: '#7c2d12', prompt: 'Make a 3D racing game with a fast car' },
    'RPGs': { c1: '#5f8d4e', c2: '#1f3d2b', prompt: 'Make a fantasy RPG where a hero collects crystals and reaches a portal' },
    'Cozy sims': { c1: '#f6c6ad', c2: '#7c9a86', prompt: 'Make a cozy puzzle game with soft colors' },
    'Card battlers': { c1: '#4a90e2', c2: '#1e3a8a', prompt: 'Make a puzzle card battler game' }
  };

  const COLOR_WORDS = {
    red: '#e53935', blue: '#2f7cf6', green: '#34c759', purple: '#7c5cff', violet: '#7c5cff',
    gold: '#f5b301', yellow: '#f5b301', pink: '#ec4899', cyan: '#22d3ee', orange: '#f97316',
    white: '#f5f5f5', black: '#222222', teal: '#14b8a6'
  };

  // ---------- toast ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // ---------- page: ideas, chips ----------
  const typed = $('#typedPlaceholder');
  const heroInput = $('#heroInput');
  const IDEAS = [
    'Ask Tesana to make a racing game',
    'Ask Tesana to make a platformer',
    'Ask Tesana to make a space shooter',
    'Ask Tesana to make a fantasy RPG',
    'Ask Tesana to make a survival game'
  ];
  let ideaIdx = 0;
  function typePlaceholder() {
    const txt = IDEAS[ideaIdx % IDEAS.length];
    let i = 0;
    typed.textContent = '';
    clearInterval(typed._t);
    typed._t = setInterval(() => {
      if (heroInput.value.length > 0 || document.activeElement === heroInput) {
        typed.textContent = '';
        return;
      }
      typed.textContent = txt.slice(0, ++i);
      if (i >= txt.length) clearInterval(typed._t);
    }, 70);
  }
  typePlaceholder();
  heroInput.addEventListener('input', () => {
    typed.style.display = heroInput.value ? 'none' : 'block';
  });
  heroInput.addEventListener('focus', () => { typed.textContent = ''; });
  heroInput.addEventListener('blur', () => {
    if (!heroInput.value) { typed.style.display = 'block'; typePlaceholder(); }
  });
  $('#refreshIdeas').addEventListener('click', () => { ideaIdx++; typePlaceholder(); });

  function renderChips(list, target) {
    target.innerHTML = '';
    list.forEach((ch) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.innerHTML = '<i style="background:linear-gradient(135deg,' + ch.c + ',#fff3)"></i>' + ch.label;
      b.addEventListener('click', () => {
        if (target.id === 'heroChips') {
          heroInput.value = 'Make a ' + ch.label.toLowerCase() + ' game';
          heroInput.focus();
          typed.style.display = 'none';
        } else {
          $('#miniInput').value = ch.label;
        }
      });
      target.appendChild(b);
    });
  }
  renderChips(CHIPS, $('#heroChips'));

  // ---------- page: games grid ----------
  function thumbStyle(g) {
    return 'background:linear-gradient(135deg,' + g.c1 + ' 0%,' + g.c2 + ' 100%)';
  }
  function getBest(genre) {
    try { return +(localStorage.getItem('tesana-best-' + genre) || 0) || 0; } catch (e) { return 0; }
  }
  function refreshBestBadges() {
    $$('[data-best-genre]').forEach((el) => {
      const b = getBest(el.dataset.bestGenre);
      el.textContent = b > 0 ? 'Best score: ' + b : '';
      el.hidden = b <= 0;
    });
  }
  function buildTile(g) {
    const genre = parsePrompt(g.prompt);
    const b = document.createElement('button');
    b.className = 'game-tile';
    b.dataset.genre = g.genre;
    b.innerHTML =
      '<div class="game-thumb" style="' + thumbStyle(g) + ';background-image:radial-gradient(circle at 30% 30%,rgba(255,255,255,.35),transparent 45%),linear-gradient(135deg,' + g.c1 + ',' + g.c2 + ')"><span>' + g.genre + '</span></div>' +
      '<h4>' + g.title + '</h4>' +
      '<div class="game-meta">' + g.author + ' · ' + g.genre + '</div>' +
      '<div class="game-players">' + (g.online ? '<span class="live"><i class="dot"></i>' + g.online + ' online</span> · ' : '') + g.players + ' players</div>' +
      '<div class="game-best" data-best-genre="' + genre + '" hidden></div>';
    b.addEventListener('click', () => { openWorkspace(g.prompt, 'Build'); });
    return b;
  }
  const gameGrid = $('#gameGrid');
  GAMES.forEach((g) => gameGrid.appendChild(buildTile(g)));
  const playPageGrid = $('#playPageGrid');
  const playFilters = $('#playFilters');
  function renderPlayGrid(filter) {
    playPageGrid.innerHTML = '';
    GAMES.filter((g) => filter === 'All' || g.genre === filter).forEach((g) => playPageGrid.appendChild(buildTile(g)));
    refreshBestBadges();
  }
  ['All', 'Shooter', 'Racing', 'RPG', 'Sports', 'Survival'].forEach((name) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.className = name === 'All' ? 'on' : '';
    b.addEventListener('click', () => {
      $$('#playFilters button').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      renderPlayGrid(name);
    });
    playFilters.appendChild(b);
  });
  renderPlayGrid('All');
  refreshBestBadges();

  // ---------- page: genres ----------
  const genrePreview = $('#genrePreview');
  function selectGenre(name) {
    const g = GENRES[name] || GENRES['Platformers'];
    genrePreview.style.background = 'linear-gradient(135deg,' + g.c1 + ',' + g.c2 + ')';
    genrePreview.innerHTML = '<span>' + name + '</span>';
    $$('#genreList li').forEach((li) => li.classList.toggle('on', li.dataset.genre === name));
    genrePreview.dataset.prompt = g.prompt;
  }
  $$('#genreList li').forEach((li) => {
    li.addEventListener('click', () => selectGenre(li.dataset.genre));
    li.addEventListener('dblclick', () => openWorkspace(GENRES[li.dataset.genre].prompt, 'Build'));
  });
  genrePreview.addEventListener('click', () => {
    openWorkspace(genrePreview.dataset.prompt || 'Make a platformer game', 'Build');
  });
  selectGenre('Platformers');

  // ---------- page: FAQ + counters ----------
  $$('#faqList details').forEach((d) => {
    d.addEventListener('toggle', () => {
      if (d.open) $$('#faqList details').forEach((o) => { if (o !== d) o.open = false; });
    });
  });
  const counters = $$('.count');
  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const to = +el.dataset.to;
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / 1200);
      const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach((c) => io.observe(c));
  } else counters.forEach(runCounter);

  // ---------- page: top bar ----------
  $('#searchBtn').addEventListener('click', () => {
    const b = $('#searchBar');
    b.hidden = !b.hidden;
    if (!b.hidden) $('#searchInput').focus();
  });
  function doSearch() {
    const q = $('#searchInput').value.trim();
    if (!q) return;
    $('#searchBar').hidden = true;
    openWorkspace('Make a game about ' + q, 'Build');
  }
  $('#searchGo').addEventListener('click', doSearch);
  $('#searchInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
  $('#loginBtn').addEventListener('click', () => toast('Demo clone: sign-in is local only.'));
  $('#signupBtn').addEventListener('click', () => toast('Demo clone: sign-up is local only.'));
  $('#discordBtn').addEventListener('click', () => toast('Demo clone: the community link is not connected.'));
  $('#attachBtn').addEventListener('click', () => toast('Demo clone: image upload is not connected.'));

  // nav links (hash routes: #/ home, #/play play page, #/create create)
  $('#playMore').addEventListener('click', () => { location.hash = '#/play'; });

  // modes on hero
  let heroMode = 'Build';
  $$('#heroModes .mode').forEach((b) => b.addEventListener('click', () => {
    $$('#heroModes .mode').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    heroMode = b.dataset.mode;
  }));

  function sendHero() {
    const v = heroInput.value.trim();
    if (!v) { heroInput.focus(); toast('Describe the game you want to make.'); return; }
    openWorkspace(v, heroMode);
  }
  $('#heroSend').addEventListener('click', sendHero);
  heroInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendHero(); }
  });

  // mini prompt chips + send
  const miniChips = $('#miniChips');
  miniChips.innerHTML = '';
  ['Platformer', 'Shooter', 'Racing', 'RPG', 'Puzzle', 'Survival'].forEach((name) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.addEventListener('click', () => {
      const map = {
        Platformer: 'Make a platformer game where you jump on platforms and collect coins',
        Shooter: 'Make a space shooter with enemies and lasers',
        Racing: 'Make a 3D racing game with a fast car',
        RPG: 'Make a fantasy RPG where a hero collects crystals and reaches a portal',
        Puzzle: 'Make a cozy puzzle game with matching cards',
        Survival: 'Make a survival arena game where you dodge enemies'
      };
      openWorkspace(map[name], 'Build');
    });
    miniChips.appendChild(b);
  });
  function sendMini() {
    const v = $('#miniInput').value.trim();
    if (!v) { $('#miniInput').focus(); toast('Describe the game you want to make.'); return; }
    openWorkspace(v, 'Build');
  }
  $('#miniSend').addEventListener('click', sendMini);
  $('#miniInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMini(); }
  });

  // feature multiplayer art
  const featMulti = $('#featMulti');
  if (featMulti) featMulti.innerHTML = '<div class="featMulti-play"><i class="dot"></i>350 playing now</div>';

  // ---------- game generator ----------
  function parsePrompt(text) {
    const t = text.toLowerCase();
    let genre = 'runner';
    if (/platform|jump|mario|side[- ]scroll/.test(t)) genre = 'platformer';
    if (/shoot|fps|alien|laser|gun|battle royale|invader/.test(t)) genre = 'shooter';
    if (/rac|car|drive|driv|kart|speedway|highway|track/.test(t)) genre = 'racing';
    if (/rpg|quest|fantasy|dungeon|hero|adventure|explore|isometric|tactical/.test(t)) genre = 'rpg';
    if (/puzzle|match|card|memory|cozy|logic|quiz/.test(t)) genre = 'puzzle';
    if (/surviv|zombie|arena|dodge|horror|open[- ]world|monster/.test(t)) {
      const explicit = /platform|jump|shoot|fps|alien|laser|gun|invader|rac|car|drive|driv|kart|rpg|quest|fantasy|dungeon|puzzle|match|card/.test(t);
      if (!explicit) genre = 'survival';
    }
    if (/run|runner|endless|parkour/.test(t)) genre = 'runner';
    return genre;
  }
  function parseColor(text) {
    const t = text.toLowerCase();
    for (const w in COLOR_WORDS) if (new RegExp('\\b' + w + '\\b').test(t)) return COLOR_WORDS[w];
    return null;
  }
  const GENRE_LABEL = { platformer: 'Platformer', shooter: 'Shooter', racing: 'Racing game', rpg: 'RPG', puzzle: 'Puzzle game', survival: 'Survival game', runner: 'Runner' };
  const TITLE_WORD = { platformer: 'Coin Quest', shooter: 'Star Patrol', racing: 'Dustline', rpg: 'Crystal Realm', puzzle: 'Cozy Match', survival: 'Last Light', runner: 'Sky Dash' };

  function makeTitle(prompt, genre) {
    const t = prompt.toLowerCase();
    const THEME = [['space', 'Space'], ['star', 'Star'], ['robot', 'Robot'], ['pirate', 'Pirate'], ['ninja', 'Ninja'], ['zombie', 'Zombie'], ['dragon', 'Dragon'], ['knight', 'Knight'], ['castle', 'Castle'], ['island', 'Island'], ['city', 'City'], ['forest', 'Forest'], ['snow', 'Snow'], ['desert', 'Desert'], ['ocean', 'Ocean'], ['train', 'Train'], ['monster', 'Monster'], ['football', 'Pitch'], ['neon', 'Neon'], ['tank', 'Tank'], ['wizard', 'Wizard'], ['alien', 'Alien'], ['cowboy', 'Cowboy'], ['samurai', 'Samurai']];
    const hit = THEME.find((p) => new RegExp('\\b' + p[0]).test(t));
    return (hit ? hit[1] + ' ' : '') + TITLE_WORD[genre];
  }

  function buildGameScript(genre, cfg) {
    const C = JSON.stringify({ speed: +cfg.speed.toFixed(2), enemies: cfg.enemies, color: cfg.color, jump: cfg.jump ? +cfg.jump.toFixed(2) : 1 });
    const pre = 'const cfg=' + C + ';\n';
    if (genre === 'platformer') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.code==='KeyR')location.reload();});addEventListener('keyup',e=>keys[e.code]=0);
const plats=[{x:0,y:460,w:800,h:40},{x:120,y:380,w:130,h:16},{x:320,y:320,w:130,h:16},{x:520,y:260,w:130,h:16},{x:690,y:190,w:110,h:16},{x:540,y:170,w:120,h:16}];
const coins=plats.slice(1).map(p=>({x:p.x+p.w/2,y:p.y-24,got:0}));
const goal={x:740,y:130,w:34,h:60};
let p={x:40,y:400,w:26,h:32,vy:0,ground:0},score=0,won=0,t=0;
function step(){const sp=3.2*cfg.speed;
 if(keys.ArrowLeft||keys.KeyA)p.x-=sp;if(keys.ArrowRight||keys.KeyD)p.x+=sp;
 if((keys.Space||keys.ArrowUp||keys.KeyW)&&p.ground){p.vy=-13.2*(cfg.jump||1);p.ground=0;}
 p.vy+=0.6;p.y+=p.vy;p.ground=0;
 for(const q of plats){if(p.vy>=0&&p.x+p.w>q.x&&p.x<q.x+q.w&&p.y+p.h>=q.y&&p.y+p.h-p.vy<=q.y+2){p.y=q.y-p.h;p.vy=0;p.ground=1;}}
 if(p.x<0)p.x=0;if(p.x>774)p.x=774;
 for(const co of coins){if(!co.got&&Math.abs(p.x+p.w/2-co.x)<24&&Math.abs(p.y+p.h/2-co.y)<26){co.got=1;score++;}}
 if(!won&&score>=coins.length&&p.x+p.w>goal.x&&p.x<goal.x+goal.w&&p.y+p.h>goal.y)won=1;
 if(p.y>520){p.x=40;p.y=400;p.vy=0;}}
function draw(){t++;const sky=g.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#bfe0f2');sky.addColorStop(1,'#f6efe2');g.fillStyle=sky;g.fillRect(0,0,800,500);
 g.fillStyle='#ffe9a8';g.beginPath();g.arc(690,80,42,0,7);g.fill();
 g.fillStyle='#c7dcc7';g.beginPath();g.moveTo(0,460);g.lineTo(180,300);g.lineTo(360,460);g.fill();
 g.fillStyle='#a9c7b0';g.beginPath();g.moveTo(260,460);g.lineTo(520,260);g.lineTo(800,460);g.fill();
 g.fillStyle='#6d4c41';for(const q of plats)g.fillRect(q.x,q.y,q.w,q.h);
 g.fillStyle='#8bc34a';for(const q of plats)g.fillRect(q.x,q.y,q.w,5);
 for(const co of coins){if(!co.got){g.fillStyle='#ffc107';g.beginPath();g.arc(co.x,co.y+Math.sin(t/9+co.x)*3,8,0,7);g.fill();g.strokeStyle='#c79100';g.beginPath();g.arc(co.x,co.y+Math.sin(t/9+co.x)*3,8,0,7);g.stroke();}}
 g.fillStyle='#333';g.fillRect(goal.x+4,goal.y,4,goal.h);
 g.fillStyle='#e53935';g.beginPath();g.moveTo(goal.x+8,goal.y);g.lineTo(goal.x+38,goal.y+16);g.lineTo(goal.x+8,goal.y+32);g.fill();
 g.fillStyle=cfg.color;g.fillRect(p.x,p.y,p.w,p.h);
 g.fillStyle='#fff';g.fillRect(p.x+5,p.y+7,6,6);g.fillRect(p.x+15,p.y+7,6,6);
 g.fillStyle='#111';g.font='bold 16px sans-serif';g.fillText('Coins '+score+' / '+coins.length,16,28);
 g.font='13px sans-serif';g.fillText('Arrows / A D move  Space jump  R restart',16,50);
 if(won)endGame(score,'You reached the flag!',true);}
function loop(){step();draw();requestAnimationFrame(loop);}loop();`;

    if (genre === 'shooter') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.code==='KeyR')location.reload();});addEventListener('keyup',e=>keys[e.code]=0);
const cols=Math.max(5,Math.min(10,cfg.enemies+3)),rows=2;let enemies=[];
for(let r=0;r<rows;r++)for(let q=0;q<cols;q++)enemies.push({x:70+q*66,y:60+r*44,w:30,h:24,alive:1});
let px=400,bullets=[],dir=1,shootCd=0,score=0,over=0,win=0,drop=0;
function step(){if(over)return;
 const sp=5*cfg.speed;if(keys.ArrowLeft||keys.KeyA)px-=sp;if(keys.ArrowRight||keys.KeyD)px+=sp;px=Math.max(20,Math.min(780,px));
 if(shootCd>0)shootCd--;if((keys.Space||keys.ArrowUp)&&shootCd<=0){bullets.push({x:px,y:440});shootCd=12;}
 bullets.forEach(b=>b.y-=9);bullets=bullets.filter(b=>b.y>0);
 const alive=enemies.filter(e=>e.alive);if(!alive.length){win=1;over=1;return;}
 let minX=999,maxX=-999;alive.forEach(e=>{minX=Math.min(minX,e.x);maxX=Math.max(maxX,e.x+e.w);});
 const stepx=0.55*cfg.speed*dir;if(minX+stepx<20||maxX+stepx>780)dir*=-1;
 drop+=0.12*cfg.speed;const dy=Math.floor(drop);drop-=dy;
 alive.forEach(e=>{e.x+=stepx;e.y+=dy;if(e.y+e.h>430){over=1;}});
 for(const b of bullets){for(const e of alive){if(e.alive&&b.x>e.x&&b.x<e.x+e.w&&b.y>e.y&&b.y<e.y+e.h){e.alive=0;score++;b.y=-99;}}}
}
function draw(){const sky=g.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#0b1026');sky.addColorStop(1,'#1b2450');g.fillStyle=sky;g.fillRect(0,0,800,500);
 for(let i=0;i<60;i++){g.fillStyle='rgba(255,255,255,'+(0.2+((i*37)%50)/100)+')';g.fillRect((i*131)%800,(i*79)%400,2,2);}
 g.fillStyle=cfg.color;for(const e of enemies){if(!e.alive)continue;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+e.w,e.y);g.lineTo(e.x+e.w/2,e.y+e.h);g.closePath();g.fill();}
 g.fillStyle='#ffd54f';bullets.forEach(b=>g.fillRect(b.x-2,b.y,4,12));
 g.fillStyle='#e8f5ff';g.beginPath();g.moveTo(px,420);g.lineTo(px-18,455);g.lineTo(px+18,455);g.closePath();g.fill();
 g.fillStyle='#111';g.font='bold 16px sans-serif';g.fillText('Score '+score,16,28);
 g.font='13px sans-serif';g.fillStyle='#dbe3ff';g.fillText('Arrows move  Space shoot  R restart',16,50);
 if(over)endGame(score,win?'You cleared the wave!':'Game over',win);}
function loop(){step();draw();requestAnimationFrame(loop);}loop();`;

    if (genre === 'racing') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.code==='KeyR')location.reload();});addEventListener('keyup',e=>keys[e.code]=0);
let steer=0,dist=0,speed=0,obs=[],spawn=0,over=0,best=0,t=0;
function reset(){steer=0;dist=0;speed=60;obs=[];spawn=0;over=0;}
reset();
function proj(z){const k=1-z;return{y:140+k*360,w:34+k*540}}
function step(){t++;if(over)return;
 if(keys.ArrowLeft||keys.KeyA)steer-=0.045;if(keys.ArrowRight||keys.KeyD)steer+=0.045;steer=Math.max(-1,Math.min(1,steer));
 speed=Math.min(260,60+dist*0.22);const spd=cfg.speed;dist+=speed*0.003*spd;
 spawn-=spd;if(spawn<=0){spawn=84/Math.max(0.6,cfg.enemies*0.35);obs.push({z:1,ox:(Math.random()*1.7-0.85),hit:0});}
 for(const o of obs)o.z-=0.0045*(0.6+speed/90)*spd;
 for(const o of obs){if(!o.hit&&o.z<0.12){const p=proj(Math.max(0.02,o.z));const ox=400+o.ox*(p.w/2-30);const px=400+steer*300;if(Math.abs(ox-px)<48&&Math.abs(o.z-0.02)<0.14){o.hit=1;over=1;}}}
 obs=obs.filter(o=>o.z>0.02);best=Math.max(best,dist);
}
function draw(){const sky=g.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#ffb703');sky.addColorStop(0.45,'#fb8500');sky.addColorStop(1,'#3d2b1f');g.fillStyle=sky;g.fillRect(0,0,800,500);
 g.fillStyle='#ffe08a';g.beginPath();g.arc(400,126,34,0,7);g.fill();
 g.fillStyle='#5b4a3a';g.beginPath();g.moveTo(0,500);g.lineTo(360,140);g.lineTo(440,140);g.lineTo(800,500);g.fill();
 g.fillStyle='#2e2a27';g.beginPath();g.moveTo(70,500);g.lineTo(378,140);g.lineTo(422,140);g.lineTo(730,500);g.fill();
 g.strokeStyle='#fff7d6';g.lineWidth=4;g.setLineDash([28,26]);g.lineDashOffset=-t*14;
 g.beginPath();g.moveTo(400,140);g.lineTo(400,500);g.stroke();g.setLineDash([]);
 for(const o of obs){const p=proj(o.z);const k=1-o.z;const ox=400+o.ox*(p.w/2-30);const s=10+k*64;
  g.fillStyle=o.hit?'#555':'#e63946';g.fillRect(ox-s/2,p.y-s*0.9,s,s*1.1);
  g.fillStyle='#1d3557';g.fillRect(ox-s/2+3,p.y-s*0.9+4,s-6,s*0.32);}
 const py=428,pxc=400+steer*300;
 g.fillStyle=cfg.color;g.fillRect(pxc-26,py-34,52,34);g.fillStyle='#111';g.fillRect(pxc-34,py-12,10,16);g.fillRect(pxc+24,py-12,10,16);
 g.fillStyle='#bfe9ff';g.fillRect(pxc-16,py-30,32,12);
 g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText('Speed '+Math.round(speed*cfg.speed)+' km/h  Distance '+Math.round(dist)+' m',16,28);
 g.font='13px sans-serif';g.fillText('Arrows steer  R restart',16,50);
 if(over)endGame(Math.round(dist),'Crashed!',false);}
for(let i=0;i<3;i++)obs.push({z:0.5+i*0.18,ox:i===1?0.3:-0.4,hit:0});
function loop(){step();draw();requestAnimationFrame(loop);}loop();`;

    if (genre === 'rpg') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const map=["################","#..............#","#..##....##....#","#..##....##....#","#......C.......#","#..C........C..#","#.....##.......#","#.....##...C...#","#.P..........G.#","################"];
let px=1,py=8,got=0,total=0;
for(const r of map)for(const ch of r)if(ch==='C')total++;
let won=0;
addEventListener('keydown',e=>{if(e.code==='KeyR')location.reload();if(won)return;
 let dx=0,dy=0;if(e.code==='ArrowLeft'||e.code==='KeyA')dx=-1;if(e.code==='ArrowRight'||e.code==='KeyD')dx=1;if(e.code==='ArrowUp'||e.code==='KeyW')dy=-1;if(e.code==='ArrowDown'||e.code==='KeyS')dy=1;
 if(!dx&&!dy)return;e.preventDefault();
 const nx=px+dx,ny=py+dy;const row=(map[ny]||'').split('');
 if((map[ny]||'')[nx]==='#')return;px=nx;py=ny;
 if(map[py][px]==='C'){map[py]=map[py].slice(0,px)+'.'+map[py].slice(px+1);got++;}
 if(map[py][px]==='G'&&got>=total)won=1;});
let t=0;
function draw(){t++;g.fillStyle='#78a860';g.fillRect(0,0,800,500);
 for(let y=0;y<10;y++)for(let x=0;x<16;x++){const ch=map[y][x];const X=x*50,Y=y*50;
  if(ch==='#'){g.fillStyle='#3c2a1e';g.fillRect(X,Y,50,50);g.fillStyle='#2f6b3a';g.beginPath();g.arc(X+25,Y+20,19,0,7);g.fill();g.fillStyle='#3f8a4c';g.beginPath();g.arc(X+18,Y+14,9,0,7);g.fill();}
  else{g.fillStyle=((x+y)%2)?'#7fb469':'#74a95f';g.fillRect(X,Y,50,50);}
  if(ch==='C'){g.fillStyle=cfg.color;g.beginPath();g.moveTo(X+25,Y+10);g.lineTo(X+38,Y+25);g.lineTo(X+25,Y+40);g.lineTo(X+12,Y+25);g.closePath();g.fill();g.strokeStyle='#fff';g.stroke();}
  if(ch==='G'){g.fillStyle=won?'#34c759':'#8b5cf6';g.beginPath();g.arc(X+25,Y+25,18,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X+25,Y+25,8,0,7);g.fill();}
 }
 const hx=px*50+12,hy=py*50+10;g.fillStyle=cfg.color;g.fillRect(hx,hy,26,30);g.fillStyle='#fff';g.fillRect(hx+5,hy+7,6,6);g.fillRect(hx+15,hy+7,6,6);
 g.fillStyle='#fff';g.font='bold 15px sans-serif';g.fillText('Crystals '+got+' / '+total,14,26);g.fillStyle='#123';g.font='13px sans-serif';g.fillText('WASD / Arrows to move  R restart',640,26);
 if(won)endGame(got,'You opened the portal!',true);}
function loop(){draw();requestAnimationFrame(loop);}loop();`;

    if (genre === 'puzzle') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const SY=['★','●','▲','◆','♥','♣','✦','✚'];const CO=['#e53935','#2f7cf6','#34c759','#f5b301','#ec4899','#7c5cff','#22d3ee','#f97316'];
let deck=[];for(let i=0;i<8;i++){deck.push(i);deck.push(i);}deck.sort(()=>Math.random()-0.5);
let cards=deck.map(v=>({v,open:0,done:0}));let open=[],time=80,over=0,won=0,t=0;
const X0=148,Y0=70,S=88,G=14;
function at(mx,my){for(let i=0;i<16;i++){const x=X0+(i%4)*(S+G),y=Y0+Math.floor(i/4)*(S+G);if(mx>=x&&mx<=x+S&&my>=y&&my<=y+S)return i;}return -1;}
c.addEventListener('click',e=>{if(open.length>=2)return;const r=c.getBoundingClientRect();const i=at((e.clientX-r.left)*800/r.width,(e.clientY-r.top)*500/r.height);if(i<0||cards[i].open||cards[i].done)return;cards[i].open=1;open.push(i);
 if(open.length===2){const a=cards[open[0]],b=cards[open[1]];if(a.v===b.v){a.done=b.done=1;open=[];}else{setTimeout(()=>{cards.forEach((cc,j)=>{if(open.includes(j)&&!cc.done)cc.open=0;});open=[];},520);}}});
addEventListener('keydown',e=>{if(e.code==='KeyR')location.reload();});
function draw(){t++;if(!over){time-=1/60;if(time<=0){time=0;over=1;}if(cards.every(cc=>cc.done)){won=1;over=1;}}
 g.fillStyle='#120f1f';g.fillRect(0,0,800,500);
 g.fillStyle='#1e1936';g.fillRect(0,0,800,56);
 g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText('Pairs '+cards.filter(cc=>cc.done).length/2+' / 8',20,34);
 g.fillStyle='#ffb703';g.fillRect(220,22,360*time/80,12);g.fillStyle='#fff';g.fillText(Math.ceil(time)+'s',600,34);
 g.font='12px sans-serif';g.fillStyle='#b9b3d6';g.fillText('Click two cards with the same symbol',620,34);
 for(let i=0;i<16;i++){const cc=cards[i],x=X0+(i%4)*(S+G),y=Y0+Math.floor(i/4)*(S+G);
  g.fillStyle=cc.done?'#2b2545':'#2a2442';g.fillRect(x,y,S,S);
  g.strokeStyle=cc.done?'#4a4370':cfg.color;g.lineWidth=2;g.strokeRect(x+1,y+1,S-2,S-2);
  if(cc.open||cc.done){g.fillStyle=cc.done?CO[cc.v]:CO[cc.v];g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(SY[cc.v],x+S/2,y+S/2+2);}
  else{g.fillStyle='rgba(255,255,255,.14)';g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',x+S/2,y+S/2+2);}
  g.textAlign='left';g.textBaseline='alphabetic';}
 if(over)endGame(won?8:Math.floor(cards.filter(cc=>cc.done).length/2),won?'All pairs matched!':'Time is up!',won);}
function loop(){draw();requestAnimationFrame(loop);}loop();`;

    if (genre === 'survival') return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
const keys={};addEventListener('keydown',e=>{keys[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();if(e.code==='KeyR')location.reload();});addEventListener('keyup',e=>keys[e.code]=0);
let px=400,py=250,hp=3,time=25,over=0,won=0,score=0,spawn=0,bullets=[],cd=0;
const enemies=[];
addEventListener('click',e=>{});
function step(){if(over)return;time-=1/60;if(time<=0){won=1;over=1;}
 const sp=3.3*cfg.speed;if(keys.ArrowLeft||keys.KeyA)px-=sp;if(keys.ArrowRight||keys.KeyD)px+=sp;if(keys.ArrowUp||keys.KeyW)py-=sp;if(keys.ArrowDown||keys.KeyS)py+=sp;
 px=Math.max(16,Math.min(784,px));py=Math.max(16,Math.min(484,py));
 spawn-=1/60;if(spawn<=0){spawn=Math.max(0.5,1.8/cfg.speed);const side=Math.floor(Math.random()*4);enemies.push({x:side===0?0:side===1?800:Math.random()*800,y:side===2?0:side===3?500:Math.random()*500});}
 if(cd>0)cd--;if(keys.Space&&cd<=0){let best=null,bd=1e9;for(const e of enemies){const d=(e.x-px)*(e.x-px)+(e.y-py)*(e.y-py);if(d<bd){bd=d;best=e;}}if(best){const a=Math.atan2(best.y-py,best.x-px);bullets.push({x:px,y:py,vx:Math.cos(a)*10,vy:Math.sin(a)*10});cd=14;}}
 bullets.forEach(b=>{b.x+=b.vx;b.y+=b.vy;});bullets=bullets.filter(b=>b.x>-20&&b.x<820&&b.y>-20&&b.y<520);
 for(const e of enemies){const a=Math.atan2(py-e.y,px-e.x);const es=0.85*cfg.speed;e.x+=Math.cos(a)*es;e.y+=Math.sin(a)*es;
  if(Math.hypot(e.x-px,e.y-py)<26){e.dead=1;hp--;if(hp<=0)over=1;}}
 for(const b of bullets){for(const e of enemies){if(!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<18){e.dead=1;score++;b.dead=1;}}}
 for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,1);
 for(let i=bullets.length-1;i>=0;i--)if(bullets[i].dead)bullets.splice(i,1);}
function draw(){g.fillStyle='#0c1410';g.fillRect(0,0,800,500);
 g.strokeStyle='#1d3326';g.lineWidth=1;for(let i=0;i<800;i+=40){g.beginPath();g.moveTo(i,0);g.lineTo(i,500);g.stroke();}for(let i=0;i<500;i+=40){g.beginPath();g.moveTo(0,i);g.lineTo(800,i);g.stroke();}
 g.fillStyle='#ff4d5e';for(const e of enemies){g.beginPath();g.arc(e.x,e.y,12,0,7);g.fill();}
 g.fillStyle='#ffe066';for(const b of bullets){g.beginPath();g.arc(b.x,b.y,4,0,7);g.fill();}
 g.fillStyle=cfg.color;g.beginPath();g.arc(px,py,14,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
 g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText('Survive '+Math.max(0,Math.ceil(time))+'s   Kills '+score+'   HP '+hp,16,28);
 g.font='13px sans-serif';g.fillText('WASD / Arrows move  Space shoot  R restart',16,50);
 if(over)endGame(score,won?'You survived!':'You were caught!',won);}
function loop(){step();draw();requestAnimationFrame(loop);}loop();`;

    // default: runner
    return pre + `
const c=document.getElementById('c');c.width=800;c.height=500;const g=c.getContext('2d');
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW'){e.preventDefault();if(p.g){p.vy=-13*(cfg.jump||1);p.g=0;}}if(e.code==='KeyR')location.reload();});
let p={x:140,y:380,w:28,h:34,vy:0,g:1},obs=[],spawn=0,score=0,over=0,t=0,ground=414;
function step(){if(over)return;t++;
 p.vy+=0.72;p.y+=p.vy;if(p.y+p.h>=ground){p.y=ground-p.h;p.vy=0;p.g=1;}
 spawn-=cfg.speed;if(spawn<=0){spawn=44/Math.max(0.6,cfg.speed);const h=24+Math.floor(Math.random()*44);obs.push({x:840,w:26+Math.random()*18,h});}
 const sp=5.2*cfg.speed;for(const o of obs)o.x-=sp;score++;obs=obs.filter(o=>o.x>-60);
 for(const o of obs){if(p.x+p.w>o.x&&p.x<o.x+o.w&&p.y+p.h>ground-o.h){over=1;}}}
function draw(){const sky=g.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#ffe7b8');sky.addColorStop(1,'#ffd0a6');g.fillStyle=sky;g.fillRect(0,0,800,500);
 g.fillStyle='#ffe0a3';g.beginPath();g.arc(640,110,52,0,7);g.fill();
 g.fillStyle='#f3a183';g.beginPath();g.moveTo(0,414);g.lineTo(160,250);g.lineTo(330,414);g.fill();
 g.fillStyle='#e98a6d';g.beginPath();g.moveTo(260,414);g.lineTo(500,220);g.lineTo(800,414);g.fill();
 g.fillStyle='#6b4c3b';g.fillRect(0,ground,800,86);g.fillStyle='#8d6a52';g.fillRect(0,ground,800,8);
 g.fillStyle='#2f2a28';for(const o of obs){g.fillRect(o.x,ground-o.h,o.w,o.h);}
 g.fillStyle=cfg.color;g.fillRect(p.x,p.y,p.w,p.h);g.fillStyle='#fff';g.fillRect(p.x+5,p.y+7,6,6);g.fillRect(p.x+16,p.y+7,6,6);
 g.fillStyle='#2b2b2b';g.font='bold 16px sans-serif';g.fillText('Score '+Math.floor(score/6),16,28);g.font='13px sans-serif';g.fillText('Space / Up jump  R restart',16,50);
 if(over)endGame(Math.floor(score/6),'Game over',false);}
function loop(){step();draw();requestAnimationFrame(loop);}loop();`;
  }

  function gameOverHelper(genre) {
    return [
      '(function(){',
      'var GENRE=' + JSON.stringify(genre) + ';',
      'var KEY="tesana-best-"+GENRE;',
      'function readBest(){try{return +(localStorage.getItem(KEY)||0)||0}catch(e){return 0}}',
      'function writeBest(v){try{localStorage.setItem(KEY,String(v))}catch(e){}}',
      'window.endGame=function(score,title,won){',
      'if(window.__ended)return;window.__ended=true;',
      'score=Math.max(0,Math.round(+score||0));',
      'var prev=readBest(),isNew=score>prev&&score>0;',
      'if(isNew)writeBest(score);',
      'var best=Math.max(prev,score);',
      'try{parent.postMessage({type:"tesana:gameover",genre:GENRE,score:score,best:best,newBest:isNew,won:!!won},"*")}catch(e){}',
      'document.getElementById("goTag").textContent=won?"YOU WIN":"GAME OVER";',
      'document.getElementById("goTitle").textContent=title||"Game over";',
      'document.getElementById("goScore").textContent=score;',
      'document.getElementById("goBest").textContent=best+(isNew?" (new best!)":"");',
      'document.getElementById("go").hidden=false;',
      '};',
      'document.getElementById("goAgain").onclick=function(){location.reload()};',
      'document.getElementById("goClose").onclick=function(){document.getElementById("go").hidden=true};',
      '})();'
    ].join('\n');
  }
  function buildGameDoc(genre, cfg) {
    const script = buildGameScript(genre, cfg);
    const helper = gameOverHelper(genre);
    const css = 'html,body{margin:0;height:100%;background:#0b0d12;overflow:hidden;display:flex;align-items:center;justify-content:center}canvas{max-width:100%;max-height:100%;display:block;background:#000}' +
      '#go{position:fixed;inset:0;background:rgba(8,10,16,.8);display:flex;align-items:center;justify-content:center;font-family:system-ui,Segoe UI,sans-serif;z-index:10}' +
      '#go[hidden]{display:none}.go-card{background:#fff;color:#111;border-radius:20px;padding:26px 30px 24px;min-width:340px;max-width:92%;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.5)}' +
      '.go-tag{font-size:11px;font-weight:700;letter-spacing:.14em;color:#8a6a2a}.go-card h2{font-size:26px;margin:8px 0 16px;letter-spacing:-.02em}' +
      '.go-rows{display:flex;gap:12px;justify-content:center;margin-bottom:18px}.go-rows div{flex:1;background:#f5f4f1;border-radius:14px;padding:10px 12px}.go-rows span{display:block;font-size:10px;letter-spacing:.08em;color:#777;font-weight:600;text-transform:uppercase}.go-rows b{font-size:21px;white-space:nowrap}' +
      '.go-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.go-btns button{border:0;border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer}' +
      '#goAgain{background:#111;color:#fff}#goClose{background:#e9e7e2;color:#222}';
    const body = '<canvas id="c"></canvas><div id="go" hidden><div class="go-card"><div class="go-tag" id="goTag">GAME OVER</div><h2 id="goTitle">Game over</h2><div class="go-rows"><div><span>Score</span><b id="goScore">0</b></div><div><span>Best</span><b id="goBest">0</b></div></div><div class="go-btns"><button id="goAgain" type="button">Play again</button><button id="goClose" type="button">Close</button></div></div></div>';
    return '<!doctype html><html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' + body + '<script>' + helper + '<\/script><script>' + script + '<\/script></body></html>';
  }

  function planLines(prompt, genre, cfg) {
    return [
      'Plan for "' + prompt.trim() + '"',
      '• Genre: ' + GENRE_LABEL[genre] + ' (2D HTML5 canvas game)',
      '• Player: move with arrows or WASD, Space for the main action.',
      '• Goal: ' + ({
        platformer: 'jump across platforms, collect every coin and reach the flag.',
        shooter: 'shoot the descending wave before it reaches you.',
        racing: 'steer between obstacles and drive as far as you can.',
        rpg: 'collect all crystals, then enter the portal.',
        puzzle: 'find all 8 matching pairs before the timer ends.',
        survival: 'stay alive and shoot enemies until the timer runs out.',
        runner: 'jump over obstacles and keep running.'
      }[genre]),
      '• Visual style: color ' + cfg.color + ', speed ' + cfg.speed.toFixed(2) + '×, ' + cfg.enemies + ' enemies.',
      'Press Approve & Build to make it playable.'
    ].join('\n');
  }

  // ---------- workspace ----------
  const ws = $('#workspace');
  const chatLog = $('#chatLog');
  const chatInput = $('#chatInput');
  const frame = $('#gameFrame');
  const wsTitle = $('#wsTitle');
  let state = null;

  function addMsg(text, cls, approve) {
    const d = document.createElement('div');
    d.className = 'msg ' + cls;
    d.textContent = text;
    if (approve) {
      const b = document.createElement('button');
      b.className = 'btn dark small approve';
      b.textContent = 'Approve & Build';
      b.addEventListener('click', () => {
        b.disabled = true;
        state.mode = 'Build';
        setWsMode('Build');
        addMsg('Approved. Building your game...', 'ai');
        loadGame();
      });
      d.appendChild(document.createElement('br'));
      d.appendChild(b);
    }
    chatLog.appendChild(d);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function setWsMode(mode) {
    if (!state) return;
    state.mode = mode;
    $$('#workspace .ws-modes .mode').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  }

  function updateWsBest() {
    const el = $('#wsBest');
    if (!el) return;
    el.textContent = state && state.built ? 'Best: ' + getBest(state.genre) : 'Best: –';
  }
  function loadGame() {
    if (!state) return;
    frame.srcdoc = buildGameDoc(state.genre, state.cfg);
    updateWsBest();
  }

  function openWorkspace(prompt, mode) {
    state = {
      prompt: prompt.trim(),
      genre: parsePrompt(prompt),
      cfg: { speed: 1, enemies: 5, color: '#7c5cff' },
      mode: mode || 'Build',
      built: false
    };
    const col = parseColor(prompt);
    if (col) state.cfg.color = col;
    wsTitle.textContent = makeTitle(prompt, state.genre);
    chatLog.innerHTML = '';
    ws.hidden = false;
    frame.removeAttribute('srcdoc');
    document.body.style.overflow = 'hidden';
    setWsMode(state.mode);
    addMsg(state.prompt, 'user');
    if (state.mode === 'Plan') {
      addMsg(planLines(state.prompt, state.genre, state.cfg), 'ai plan', true);
    } else {
      addMsg('I will build a ' + GENRE_LABEL[state.genre].toLowerCase() + ' from that. Writing the game code now...', 'ai');
      state.built = true;
      loadGame();
    }
    chatInput.value = '';
    updateWsBest();
  }

  function closeWorkspace() {
    ws.hidden = true;
    frame.removeAttribute('srcdoc');
    document.body.style.overflow = '';
    state = null;
  }

  $$('#workspace .ws-modes .mode').forEach((b) => b.addEventListener('click', () => {
    if (!state) return;
    setWsMode(b.dataset.mode);
    if (b.dataset.mode === 'Plan' && !state.built) {
      addMsg(planLines(state.prompt, state.genre, state.cfg), 'ai plan', true);
    }
  }));
  $('#wsClose').addEventListener('click', closeWorkspace);
  ws.addEventListener('click', (e) => { if (e.target === ws) closeWorkspace(); });
  $('#wsRestart').addEventListener('click', () => {
    if (!state) return;
    if (!state.built) {
      addMsg('Approve the plan first, then the game will start.', 'ai');
      return;
    }
    loadGame();
  });
  $('#wsFull').addEventListener('click', () => {
    const p = $('.preview');
    if (p.requestFullscreen) p.requestFullscreen().catch(() => {});
    else toast('Fullscreen is not available here.');
  });

  function applyFollowUp(text) {
    const t = text.toLowerCase();
    const oldGenre = state.genre;
    // switch genre only when the text clearly names a genre or asks for a new game type
    const asksGenre = /\b(platformer|shooter|racing|rpg|puzzle|survival|runner)\b/.test(t) || /\b(make it a|change (it )?to|turn it into|switch to|new genre|game type)\b/.test(t);
    if (asksGenre) {
      const ownGenre = parsePrompt(text);
      if (ownGenre !== 'runner' || /runner|endless|parkour/.test(t)) state.genre = ownGenre;
    }
    const cfg = state.cfg;
    const notes = [];
    if (/faster|speed up|quick|rapid/.test(t)) { cfg.speed = Math.min(2.4, cfg.speed + 0.35); notes.push('sped it up to ' + cfg.speed.toFixed(2) + '×'); }
    if (/slower|slow down|easier to control|calm/.test(t)) { cfg.speed = Math.max(0.5, cfg.speed - 0.3); notes.push('slowed it down to ' + cfg.speed.toFixed(2) + '×'); }
    if (/more enem|harder|more monster|more alien|tougher/.test(t)) { cfg.enemies = Math.min(14, cfg.enemies + 3); notes.push('added more enemies (' + cfg.enemies + ')'); }
    if (/fewer enem|less enem|easier|calmer|less hard/.test(t)) { cfg.enemies = Math.max(1, cfg.enemies - 3); notes.push('removed some enemies (' + cfg.enemies + ')'); }
    if (/jump higher|bigger jump|high jump/.test(t)) { cfg.jump = 1.35; notes.push('added a higher jump'); }
    const col = parseColor(text);
    if (col) { cfg.color = col; notes.push('changed the color to ' + col); }
    const genreChanged = state.genre !== oldGenre;
    if (genreChanged) notes.unshift('switched to a ' + GENRE_LABEL[state.genre].toLowerCase());
    if (!notes.length) notes.push('applied your change to the game');
    state.prompt = state.prompt + '. ' + text;
    return notes;
  }

  function sendChat() {
    if (!state) return;
    const v = chatInput.value.trim();
    if (!v) return;
    chatInput.value = '';
    addMsg(v, 'user');
    if (+/\b(approve|yes|go ahead|build it|start)\b/i.test(v) && state.mode === 'Plan' && !state.built) {
      state.mode = 'Build';
      setWsMode('Build');
      addMsg('Building your game now...', 'ai');
      state.built = true;
      loadGame();
      return;
    }
    const notes = applyFollowUp(v);
    wsTitle.textContent = makeTitle(state.prompt, state.genre);
    state.built = true;
    addMsg('Done. I ' + notes.join(', ') + '. Here is the updated build in the preview.', 'ai');
    loadGame();
  }
  $('#chatSend').addEventListener('click', sendChat);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
  });

  // ---------- routes: #/ home, #/play play page, #/create home hero ----------
  const mainTop = $('#top');
  const playPage = $('#playPage');
  let lastIsPlay = null;
  function route() {
    const h = location.hash || '#/';
    const isPlay = h === '#/play' || h === '#play';
    mainTop.hidden = isPlay;
    playPage.hidden = !isPlay;
    if (isPlay && !ws.hidden) closeWorkspace();
    let active = 'home';
    if (isPlay) active = 'play';
    else if (h === '#/create') active = 'create';
    $$('.pillnav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === active));
    document.title = isPlay ? 'Play free AI games · Tesana clone' : 'Tesana: Make Games With AI and Play Free Games Online';
    if (isPlay) { refreshBestBadges(); window.scrollTo(0, 0); }
    else if (h === '#/' || h === '#/create') window.scrollTo(0, 0);
    lastIsPlay = isPlay;
  }
  window.addEventListener('hashchange', route);
  route();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !ws.hidden) closeWorkspace();
  });

  // game over messages from the preview iframe (the iframe saves the best score)
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || typeof d !== 'object' || d.type !== 'tesana:gameover') return;
    refreshBestBadges();
    updateWsBest();
    if (d.newBest && d.score > 0) toast('New best score: ' + d.score + ' (' + GENRE_LABEL[d.genre] + ')');
    else toast('Game over. Score: ' + d.score);
  });

  // live counter on today strip (subtle)
  let promptsCount = 8612;
  setInterval(() => {
    promptsCount += Math.floor(Math.random() * 3);
    const el = $('#statPrompts');
    if (el) el.textContent = promptsCount.toLocaleString('en-US');
  }, 4000);
})();
