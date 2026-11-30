/* Optional classroom sounds. Audio is OFF until the presenter opts in.
   Audio files belong to their respective copyright holders and are bundled here
   from user-provided files for local demonstration. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const toggle = $('#toggleSfx');
  const status = $('#soundStatus');
  const ROOT = 'assets/sounds/';
  const sounds = {
    xp: ROOT + 'xp.ogg',
    chest: ROOT + 'chest_open.ogg',
    explosion: ROOT + 'explosion.ogg', // user-provided old explosion
    steveHurt: ROOT + 'steve_hurt.ogg', // user-provided classic Steve hurt
    finale: ROOT + 'finale.ogg', // explosion -> brief pause -> Steve hurt, one-click playback
    villager: [
      ROOT + 'villager.ogg',
      ROOT + 'villager_accept.ogg',
      ROOT + 'villager_hurt1.mp3',
      ROOT + 'villager_hurt3.mp3'
    ],
    villagerIdle: [ROOT + 'villager.ogg', ROOT + 'villager_accept.ogg'],
    villagerDeath: ROOT + 'villager_death.ogg'
  };
  let enabled = false, villagerIndex = 0, idleIndex = 0, idleTimer = null;
  let lastClick = 0;
  const live = new Set();
  const setStatus = msg => { if (status) status.textContent = msg; };
  function playSrc(src,volume=.25,rate=1,group='other') {
    if (!enabled) return false;
    if (group === 'villager' && [...live].filter(x=>x.group==='villager').length >= 3) return false;
    try {
      const audio = new Audio(src);
      audio.volume = Math.max(0,Math.min(1,volume));
      audio.playbackRate = rate;
      audio.preload = 'auto';
      const entry = {audio,group};live.add(entry);
      const dispose = () => { live.delete(entry); };
      audio.addEventListener('ended',dispose,{once:true});
      audio.addEventListener('error',dispose,{once:true});
      audio.play().catch(dispose);
      return true;
    } catch { return false; }
  }
  function stopAll() {
    for (const {audio} of live) {try {audio.pause();audio.currentTime=0;} catch {}}
    live.clear();
  }
  function playVillager({idle=false}={}) {
    const now = Date.now();
    if(!idle && now-lastClick < 170) return false;
    if(!idle) lastClick=now;
    const list=idle?sounds.villagerIdle:sounds.villager;
    const pos=idle?idleIndex++:villagerIndex++;
    const variations = [1, .96, 1.045, .985, 1.015];
    return playSrc(list[pos % list.length],idle?.13:.29,variations[pos%variations.length],'villager');
  }
  function play(kind,volume=.25) {
    if(kind==='villager') return playVillager();
    return playSrc(sounds[kind]||ROOT+kind+'.ogg',volume,1,kind);
  }
  // Synthetic low-volume fallback for a file the user has not uploaded yet.
  function synthExplosion() {
    if(!enabled)return;
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return;
    try {
      const ctx = window.__blockhavenExplosionCtx || (window.__blockhavenExplosionCtx=new Ctx());
      const length=ctx.sampleRate*.8;
      const buffer=ctx.createBuffer(1,Math.floor(length),ctx.sampleRate);
      const a=buffer.getChannelData(0);
      for(let i=0;i<a.length;i++) { const decay=Math.pow(1-i/a.length,2.6);a[i]=(Math.random()*2-1)*decay; }
      const noise=ctx.createBufferSource();noise.buffer=buffer;
      const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(1400,ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(90,ctx.currentTime+.75);
      const gain=ctx.createGain();gain.gain.setValueAtTime(.14,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.8);
      noise.connect(filter).connect(gain).connect(ctx.destination);noise.start();noise.stop(ctx.currentTime+.8);
    } catch {}
  }
  async function playExplosion() {
    if (!enabled)return false;
    // Try a real uploaded explosion if present; synthesize otherwise.
    try {
      const response = await fetch(sounds.explosion,{method:'HEAD',cache:'no-store'});
      if(response.ok){return playSrc(sounds.explosion,.35,1,'explosion');}
    } catch {}
    synthExplosion();return true;
  }
  function xpBurst(button) {
    if (!button || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r=button.getBoundingClientRect();
    for(let i=0;i<12;i++){
      const orb=document.createElement('span');orb.className='xp-orb';
      orb.style.setProperty('--top',`${r.top+r.height*.5}px`);
      orb.style.setProperty('--left',`${r.left+r.width*.5}px`);
      orb.style.setProperty('--dx',`${Math.sin(i*2.37)*(65+i%4*16)}px`);
      orb.style.setProperty('--dy',`${-52-(i%5)*26}px`);
      orb.style.animationDelay=`${i%4*30}ms`;
      document.body.appendChild(orb);setTimeout(()=>orb.remove(),1400);
    }
  }
  const isOnScreen = node => {if(!node)return false;const r=node.getBoundingClientRect();return r.bottom>95&&r.top<innerHeight-40;};
  function stopIdle(){if(idleTimer){clearTimeout(idleTimer);idleTimer=null;}}
  function scheduleIdle(){
    stopIdle();
    if(!enabled || !$('#autoVillager')?.checked || document.hidden)return;
    idleTimer=setTimeout(function tick(){
      if(!enabled || !$('#autoVillager')?.checked || document.hidden){stopIdle();return;}
      if ($('#tabQ2')?.getAttribute('aria-pressed')==='true'&&isOnScreen($('#queries'))) playVillager({idle:true});
      idleTimer=setTimeout(tick,18500+Math.random()*13000);
    },18500+Math.random()*13000);
  }
  function playFinale() {
    // Combined audio is initiated directly on the click. This is more reliable on mobile
    // than scheduling another .play() call after the browser's user-gesture window.
    return playSrc(sounds.finale,.46,1,'finale');
  }
  const API={isEnabled:()=>enabled,play,playVillager,playExplosion,playFinale,playDeath:()=>playSrc(sounds.villagerDeath,.23,1,'other'),stopIdle,stopAll,burst:xpBurst};
  window.BlockHavenSounds=API;
  toggle?.addEventListener('click',()=>{
    enabled=!enabled;
    toggle.textContent=enabled?'♪ Sounds on':'♪ Sounds off';
    toggle.setAttribute('aria-pressed',String(enabled));
    setStatus(enabled?'Sounds on. Click the villager for a new grumble each time!':'Sounds off');
    if(enabled)play('xp',.15);else stopAll();
    scheduleIdle();
  });
  $('#autoVillager')?.addEventListener('change',scheduleIdle);
  document.addEventListener('visibilitychange',scheduleIdle);
  $('#villagerSound')?.addEventListener('click',e=>{
    if(!enabled){setStatus('Enable sounds at the top to hear the villager.');return;}
    playVillager();
    const b=e.currentTarget;b.classList.remove('hmm');void b.offsetWidth;b.classList.add('hmm');
    setStatus('Hrrmm! Each click cycles a different recording.');
  });
  $('#villagerTrade')?.addEventListener('click',()=>{
    if(enabled)playVillager();else setStatus('Enable sounds at the top to hear the villager.');
  });
  $('#burstXP')?.addEventListener('click',e=>{play('xp',.23);xpBurst(e.currentTarget);});
  $('#tradeButton')?.addEventListener('click',e=>{
    if ($('#simError')?.textContent.trim())return;
    play('xp',.20);xpBurst(e.currentTarget);
  });
  document.querySelectorAll('#tabQ2,#tabQ4').forEach(b=>b.addEventListener('click',()=>{if(b.id==='tabQ4')stopIdle();else scheduleIdle();}));
  const sync=()=>{const row=$('.villager-play-area');if(row)row.hidden=$('#tabQ4')?.getAttribute('aria-pressed')==='true';};
  document.querySelectorAll('#tabQ2,#tabQ4').forEach(b=>b.addEventListener('click',()=>setTimeout(sync,0)));
  sync();
})();
