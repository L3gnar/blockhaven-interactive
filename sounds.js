/* User-provided Minecraft audio, hosted locally for the demo.
   Audio is OFF by default: activation requires a deliberate button click.
   Drop more optional variants in assets/sounds/villager2.ogg and villager3.ogg.
   Browser playback is never required for the database or trading functionality. */
(() => {
  const $ = (selector) => document.querySelector(selector);
  const toggle = $('#toggleSfx');
  const status = $('#soundStatus');
  let enabled = false;
  let villagerCounter = 0;
  let activeVillagers = 0;
  let idleTimer = null;
  let lastIdle = 0;
  const extraVariants = [];
  const soundMap = {xp:'assets/sounds/xp.ogg', villager:'assets/sounds/villager.ogg'};
  // Extra villager variants can be activated simply by placing the files in
  // assets/sounds and adding their path to extraVariants below.
  // e.g. extraVariants.push('assets/sounds/villager2.ogg');
  const setStatus = text => { if(status) status.textContent = text; };

  function play(kind, volume=.26) {
    if (!enabled) { setStatus('Turn on sounds first, then click the villager.'); return false; }
    if (kind === 'villager' && activeVillagers >= 4) return false;
    let audio;
    try {
      const source = kind === 'villager' ? [soundMap.villager, ...extraVariants][villagerCounter++ % (1 + extraVariants.length)] : soundMap[kind];
      audio = new Audio(source);
      audio.volume = volume;
      audio.preload = 'auto';
      if (kind === 'villager') {
        activeVillagers++;
        // Only one supplied recording: slight pitch variation makes repeated clicks playful.
        const rates = [.92, 1, 1.07, .96, 1.03];
        audio.playbackRate = rates[villagerCounter % rates.length];
      }
      const done = () => { if (kind === 'villager') activeVillagers=Math.max(0, activeVillagers-1); };
      let finished = false;
      const cleanup = () => { if(!finished){finished=true;done();} audio.removeAttribute('src');audio.load(); };
      audio.addEventListener('ended', cleanup, {once:true});
      audio.addEventListener('error', cleanup, {once:true});
      audio.play().catch(() => { cleanup(); setStatus('Audio unavailable. Other features still work.'); });
      return true;
    } catch { return false; }
  }
  function burst(target) {
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r=target.getBoundingClientRect();
    for(let i=0;i<13;i++){
      const orb=document.createElement('span');orb.className='xp-orb';
      orb.style.setProperty('--top',`${r.top+r.height*.5}px`);
      orb.style.setProperty('--left',`${r.left+r.width*.5}px`);
      orb.style.setProperty('--dx',`${Math.sin(i*2.37)*(65+i%4*16)}px`);
      orb.style.setProperty('--dy',`${-52-(i%5)*26}px`);
      orb.style.animationDelay=`${i%4*30}ms`;
      document.body.appendChild(orb);
      setTimeout(()=>orb.remove(),1400);
    }
  }

  function stopIdle(){if(idleTimer){clearTimeout(idleTimer);idleTimer=null;}}
  function startIdle(){
    stopIdle();
    const box=$('#autoVillager');
    if (!enabled || !box?.checked) return;
    const tick=()=>{
      if(!enabled || !box.checked) return;
      if($('#queries') && isVisible($('#queries')) && $('#tabQ2')?.getAttribute('aria-pressed')==='true'){
        const now=Date.now();
        if(now-lastIdle>5500){ play('villager',.16); lastIdle=now; }
      }
      idleTimer=setTimeout(tick,8500+Math.random()*6500);
    };
    idleTimer=setTimeout(tick,6000+Math.random()*4500);
  }
  function isVisible(el){ const r=el.getBoundingClientRect(); return r.bottom>80 && r.top<window.innerHeight-50; }
  toggle?.addEventListener('click',()=>{
    enabled=!enabled;
    toggle.textContent=enabled?'♪ Sounds on':'♪ Sounds off';
    toggle.setAttribute('aria-pressed',String(enabled));
    setStatus(enabled?'XP and villager audio enabled. Click the villager to hear him!':'Audio off');
    if(enabled)play('xp',.17);
    startIdle();
  });
  $('#autoVillager')?.addEventListener('change',startIdle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopIdle();else startIdle();});
  $('#villagerSound')?.addEventListener('click',e=>{
    if(enabled) {
      play('villager',.32);
      e.currentTarget.classList.remove('hmm');void e.currentTarget.offsetWidth;e.currentTarget.classList.add('hmm');
      setStatus('Hrrmm! Keep tapping for more villager grumbles.');
    }else setStatus('Enable sounds at the top to hear the villager.');
  });
  $('#villagerTrade')?.addEventListener('click',()=>{
    if(enabled)play('villager',.32);
    else setStatus('Enable sounds at the top to hear the villager.');
  });
  $('#burstXP')?.addEventListener('click',e=>{play('xp',.26);burst(e.currentTarget)});
  $('#tradeButton')?.addEventListener('click',e=>{
    if($('#simError')?.textContent.trim())return;
    play('xp',.24);burst(e.currentTarget);
  });
  // No synthetic audio, no remote audio URLs, and no unexpected hover sounds.
})();
// Keep the character prompt where it makes sense: Query 2's trading activity.
(() => {
 const row=document.querySelector('.villager-play-area');
 const sync=()=>{if(row)row.hidden=document.querySelector('#tabQ4')?.getAttribute('aria-pressed')==='true';};
 document.querySelectorAll('#tabQ2,#tabQ4').forEach(b=>b.addEventListener('click',()=>setTimeout(sync,0)));
 sync();
})();
