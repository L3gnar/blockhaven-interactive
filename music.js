/* BlockHaven music playlist: opt-in background audio, independent of SFX. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const audio = $('blockhavenMusic');
  const menu = $('musicMenuBtn');
  const popover = $('musicPopover');
  const playButton = $('musicPlayBtn');
  const nextButton = $('musicNextBtn');
  const select = $('musicTrack');
  const volume = $('musicVolume');
  const volumeText = $('musicVolumeText');
  const status = $('musicStatus');
  if (![audio,menu,popover,playButton,nextButton,select,volume,volumeText,status].every(Boolean)) return;
  const tracks = {
    minecraft:{name:'Minecraft',src:'assets/sounds/background_music.mp3'},
    sweden:{name:'Sweden',src:'assets/sounds/sweden.mp3'}
  };
  let requestId=0;
  let stoppedForFinale=false;

  const current=()=> tracks[select.value]||tracks.minecraft;
  const text=(message)=>{status.textContent=message};
  const setUI=()=>{
    const playing=!audio.paused;
    playButton.textContent=playing?'⏸ Pause':'▶ Play';
    playButton.setAttribute('aria-pressed',String(playing));
    menu.textContent=playing?'♫ Music on':'♫ Music';
  };
  function changeTrack(key){
    const safeKey = Object.hasOwn(tracks,key)?key:'minecraft';
    select.value=safeKey;
    audio.src=tracks[safeKey].src;
    audio.load();
    text('Selected '+tracks[safeKey].name+'. Press Play when ready.');
    setUI();
  }
  async function start(){
    stoppedForFinale=false;
    const id=++requestId;
    try{
      text('Loading '+current().name+'…');
      await audio.play();
      if(id===requestId){setUI();text('Playing '+current().name+'. Game sounds still work.');}
    } catch(err){
      if(id!==requestId)return;
      setUI();
      if(err?.name==='NotAllowedError') text('Please tap Play to allow music.');
      else text('Could not load '+current().name+'. Check the MP3 in assets/sounds/.');
    }
  }
  function pause(message='Music paused. Press Play to resume.'){
    ++requestId;
    audio.pause();
    setUI();
    text(message);
  }
  function pauseForFinale(){
    stoppedForFinale=true;
    pause('Paused for THE END. Press Play after respawning.');
  }
  function openMenu(open){
    popover.hidden=!open;
    menu.setAttribute('aria-expanded',String(open));
  }
  function nextKey(){return select.value==='minecraft'?'sweden':'minecraft'}
  async function switchTrack(key,autoPlay=false){
    ++requestId;
    audio.pause();
    changeTrack(key);
    if(autoPlay && !stoppedForFinale) await start();
  }
  function volumeChanged(){
    audio.volume=Math.max(0,Math.min(1,Number(volume.value)/100));
    volumeText.textContent=volume.value+'%';
  }
  menu.addEventListener('click',()=>openMenu(popover.hidden));
  playButton.addEventListener('click',()=>audio.paused?start():pause());
  nextButton.addEventListener('click',()=>switchTrack(nextKey(),!audio.paused));
  select.addEventListener('change',()=>switchTrack(select.value,!audio.paused));
  volume.addEventListener('input',volumeChanged);
  audio.addEventListener('play',setUI);
  audio.addEventListener('pause',setUI);
  audio.addEventListener('ended',()=>{
    if(stoppedForFinale)return;
    switchTrack(nextKey(),true); // repeat both tracks, in sequence
  });
  audio.addEventListener('error',()=>{
    if(audio.error && audio.networkState!==HTMLMediaElement.NETWORK_EMPTY){
      text('Track failed to load. Confirm '+current().src+' was uploaded.');
    }
  });
  document.addEventListener('pointerdown',e=>{
    if(!popover.hidden&&!popover.contains(e.target)&&e.target!==menu)openMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!popover.hidden){openMenu(false);menu.focus();}
  });
  volumeChanged();
  changeTrack('minecraft');
  window.BlockHavenMusic={pauseForFinale,pause,isPlaying:()=>!audio.paused};
})();
