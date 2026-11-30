/* Interactive, optional database chest and reversible TNT Easter egg.
   This demo does not delete files, navigate to a real 404, or mutate report data. */
(() => {
 'use strict';
 const records = [
  {key:'Player',icon:'🧑',tag:'Players & coins',fields:'PlayerID (PK), Username, CoinBalance, JoinDate',detail:'One row per player. Query 4 reads the CoinBalance column here to rank current balances.',link:'q4'},
  {key:'Trade',icon:'⇄',tag:'Purchases & sellers',fields:'TradeID (PK), TradeDate, Status, BuyerID (FK), SellerID (FK), SalePrice',detail:'Records who traded and when. Query 2 counts completed buyer and seller participation using this table.',link:'q2'},
  {key:'TradeItem',icon:'📦',tag:'What was exchanged',fields:'TradeItemID (PK), TradeID (FK), ItemID (FK), Quantity, UnitPrice',detail:'Connects a trade to the item types and their quantities and unit prices.',link:'q2'},
  {key:'Item',icon:'💎',tag:'Item catalog',fields:'ItemID (PK), ItemName, ItemCategory',detail:'Stores item names and categories, rather than repeating each description for every inventory record.',link:'lab'},
  {key:'Inventory',icon:'🎒',tag:'Items players own',fields:'InventoryID (PK), PlayerID (FK), ItemID (FK), Quantity, LastUpdated',detail:'Records quantities of items belonging to each player. It links players and items.',link:'lab'},
  {key:'Plot',icon:'🌿',tag:'Land ownership',fields:'PlotID (PK), Location, PurchaseDate, PurchasePrice, Status, PlayerID (FK)',detail:'Tracks ownership and status of plots. BlockHaven allows at most five owned plots per player.',link:'lab'}
 ];
 const $=s=>document.querySelector(s);
 const active = {timer:null,armed:false,armedTimer:null,finaleTimer:null,crashing:false,oldFocus:null};
 const dialog=document.createElement('div');
 dialog.innerHTML=`<div id="chestOverlay" class="chest-overlay" hidden role="dialog" aria-modal="true" aria-label="BlockHaven database chest">
   <div class="chest-window" id="chestWindow">
      <div class="chest-head"><div><div class="chest-eyebrow">BlockHaven SMP · Data storage</div><h2>Open the database chest</h2></div><button class="chest-close" type="button" id="closeChest" aria-label="Close chest">×</button></div>
      <p class="chest-help">A chest of six connected tables. Select a table to learn what it stores and how it helps our business questions.</p>
      <div class="chest-stage"><span class="chest-glow" aria-hidden="true"></span><img id="chestArt" alt="Pixel-art chest" src="assets/chest_closed.png" width="185" height="185"/></div>
      <div id="chestContents" hidden><div class="chest-grid" id="chestGrid"></div><div class="chest-info" id="chestInfo" aria-live="polite"></div>
      <div class="chest-footer"><span class="muted">PK = Primary Key · FK = Foreign Key · Report schema, not a live DB</span><button class="chest-tnt" id="tntBtn" type="button" aria-pressed="false" title="Optional hidden joke — fake 404 only">🧨 TNT Easter egg</button></div><p id="chestMessage" class="chest-message" aria-live="polite"></p></div>
   </div>
 </div>
 <div id="crashOverlay" class="crash-overlay" hidden role="dialog" aria-modal="true" aria-labelledby="crashTitle">
  <div class="crash-burst" aria-hidden="true"><span class="blast-tnt">🧨</span><strong>BOOM!</strong><small>BLOCKHAVEN SMP</small></div>
  <div class="crash-panel" tabindex="-1">
    <div class="crash-kicker">BLOCKHAVEN SMP · SESSION COMPLETE</div>
    <h2 id="crashTitle">404</h2>
    <p class="crash-world">WORLD NOT FOUND</p>
    <p class="crash-end">THE END<span class="crash-fin">— FIN —</span></p>
    <p class="crash-caption">A creeper got into our database.<br/><small>(Just kidding. All records and project files are safe.)</small></p>
    <button id="respawnBtn" type="button" class="chest-reset">↺ Respawn World</button>
  </div>
 </div>`;
 document.body.append(...Array.from(dialog.children));
 const overlay=$('#chestOverlay'), windowEl=$('#chestWindow'), grid=$('#chestGrid'), art=$('#chestArt');
 const sounds=()=>window.BlockHavenSounds;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function fillTable(idx){
   const r=records[idx];
   grid.querySelectorAll('.chest-slot').forEach((el,i)=>el.setAttribute('aria-pressed',String(idx===i)));
   const info=$('#chestInfo');info.innerHTML='';
   const h=document.createElement('h3');h.textContent=r.icon+' '+r.key;
   const p=document.createElement('p');p.textContent=r.detail;
   const fields=document.createElement('code');fields.textContent=r.fields;
   info.append(h,p,fields);
 }
 grid.innerHTML=records.map((r,i)=>`<button class="chest-slot" data-index="${i}" type="button" aria-pressed="false"><span class="chest-slot-icon" aria-hidden="true">${r.icon}</span><span><b>${r.key}</b><small>${r.tag}</small></span></button>`).join('');
 grid.addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b){fillTable(Number(b.dataset.index));}});
 function clearArmed(){active.armed=false;clearTimeout(active.armedTimer);$('#tntBtn').setAttribute('aria-pressed','false');$('#tntBtn').textContent='🧨 TNT Easter egg';$('#chestMessage').textContent='';}
 function closeChest(){clearTimeout(active.timer);overlay.hidden=true;windowEl.classList.remove('chest-opening','chest-open');$('#chestContents').hidden=true;art.src='assets/chest_closed.png';clearArmed();active.oldFocus?.focus?.();}
 function openChest(){
   active.oldFocus=document.activeElement;
   overlay.hidden=false; windowEl.classList.remove('chest-opening','chest-open');$('#chestContents').hidden=true;art.src='assets/chest_closed.png';
   clearTimeout(active.timer);clearArmed();
   sounds()?.play('chest',.32);
   // Reliable mode opens directly; Fun mode gets a short animated reveal.
   if(document.body.classList.contains('fun-mode')&&!reduced){windowEl.classList.add('chest-opening');}
   const reveal=()=>{art.src='assets/chest_open.png';windowEl.classList.remove('chest-opening');windowEl.classList.add('chest-open');$('#chestContents').hidden=false;fillTable(0);$('#closeChest').focus();};
   if(document.body.classList.contains('fun-mode')&&!reduced){active.timer=setTimeout(reveal,400);}else reveal();
 }
 function startCrisis(){
   if(active.crashing)return;
   active.crashing=true;
   clearTimeout(active.timer);clearTimeout(active.finaleTimer);
   overlay.hidden=true;
   $('#notesPanel') && ($('#notesPanel').hidden=true);
   const crash=$('#crashOverlay');
   crash.hidden=false;crash.classList.remove('is-ended');crash.classList.add('is-exploding');
   document.body.classList.add('boom-shake');
   window.BlockHavenMusic?.pauseForFinale?.();
   sounds()?.stopIdle?.();sounds()?.stopAll?.();
   // One combined OGG file: old explosion, pause, Steve's old hurt sound.
   // Browser audio is initiated inside the button click (works more reliably on phones).
   sounds()?.playFinale?.();
   active.finaleTimer=setTimeout(()=>{
     if(!active.crashing)return;
     crash.classList.remove('is-exploding');crash.classList.add('is-ended');
     document.body.classList.remove('boom-shake');
     $('#respawnBtn').focus();
   },reduced?200:2020);
 }
 function respawn(){
   clearTimeout(active.finaleTimer);active.crashing=false;
   sounds()?.stopAll?.();
   const crash=$('#crashOverlay');crash.hidden=true;crash.classList.remove('is-exploding','is-ended');
   document.body.classList.remove('boom-shake');
   closeChest();window.scrollTo({top:0,behavior:'smooth'});
 }
 document.querySelectorAll('#chestBtn').forEach(b=>b.addEventListener('click',openChest));
 $('#closeChest').addEventListener('click',closeChest);
 overlay.addEventListener('click',e=>{if(e.target===overlay)closeChest();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#crashOverlay').hidden)respawn();else if(!overlay.hidden)closeChest();}});
 $('#tntBtn').addEventListener('click',()=>{
   if(!active.armed){active.armed=true;$('#tntBtn').setAttribute('aria-pressed','true');$('#tntBtn').textContent='Press again: BOOM';$('#chestMessage').textContent='Optional joke! Click again to see a reversible fake 404. Nothing will be deleted.';active.armedTimer=setTimeout(clearArmed,5000);return;}
   clearArmed();startCrisis();
 });
 $('#respawnBtn').addEventListener('click',respawn);
 $('#endShowBtn')?.addEventListener('click',startCrisis);
 // Prevent tabbing out of the dialogue while it is open.
 overlay.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...overlay.querySelectorAll('button:not([hidden])')].filter(n=>n.offsetParent!==null);const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
 window.BlockHavenChest={open:openChest,close:closeChest};
})();
