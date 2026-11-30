'use strict';
const DATA = window.BLOCKHAVEN_REPORT;
let activeQuery = 'q2';
let displayAll = false;
let currentStep = 0;
let sandbox;
const $ = s => document.querySelector(s);
const esc = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt = n => Number(n).toLocaleString('en-US');
function rankRows(records,field) {
  const copy = records.slice().sort((a,b)=>b[field]-a[field]||a.name.localeCompare(b.name));
  let previous=null,rank=0;
  return copy.map((r,index)=>{ if(r[field]!==previous){rank=index+1;previous=r[field];} return {...r,rank}; });
}
function renderQuery(){
 const q2 = activeQuery==='q2'; const key = q2?'trades':'coins';
 const rows = rankRows(DATA[activeQuery],key); const shown=displayAll?rows:rows.slice(0,7);
 $('#tabQ2').classList.toggle('selected',q2); $('#tabQ4').classList.toggle('selected',!q2);
 $('#tabQ2').setAttribute('aria-pressed',String(q2)); $('#tabQ4').setAttribute('aria-pressed',String(!q2));
 $('#queryTag').textContent=q2?'QUERY #2':'QUERY #4';
 $('#queryTitle').textContent=q2?'Who are the most active traders?':'Who has the highest coin balance?';
 $('#queryIntro').textContent=q2?'Count each player’s participation in completed trades—as buyer or seller.':'Rank the current CoinBalance stored for each player.';
 $('#queryBadge').textContent=q2?'#1: 24 trades':'#1: 34,211 coins';
 $('#boardTitle').textContent=q2?'Completed-trade leaderboard':'Coin-balance leaderboard';
 $('#boardHead').innerHTML=`<tr><th>Rank</th><th>Player</th><th>${q2?'Trades':'Coins'}</th></tr>`;
 $('#boardBody').innerHTML=shown.map(r=>`<tr><td class="rank-cell"><span class="rank-${r.rank===1?'top':'normal'}">#${r.rank}</span></td><td>${esc(r.name)}</td><td class="num-cell">${fmt(r[key])}</td></tr>`).join('');
 const max=rows[0][key];
 $('#chart').setAttribute('aria-label',q2?'Top five players by completed trade count':'Top five players by stored coin balance');
 $('#chart').innerHTML=rows.slice(0,5).map(r=>`<div class="bar-row"><span class="bar-name">${esc(r.name)}</span><div class="bar-track"><span class="bar-fill" style="width:${Math.round(100*r[key]/max)}%"></span></div><span class="bar-value">${fmt(r[key])}</span></div>`).join('');
 $('#boardFootnote').textContent=q2?`Showing ${shown.length} of 20 visible Q2 result rows (the report screenshot does not show all 29 players).`:`Showing ${shown.length} of all 29 reported Q4 result rows.`;
 $('#showAll').textContent=displayAll?'Show fewer rows ↑':'Show all available rows ↓';
 $('#sqlCode').textContent=DATA.sql[activeQuery];
 $('#conceptTabs').innerHTML=DATA.steps[activeQuery].map((step,i)=>`<button type="button" data-concept="${i}" class="concept-button${i===currentStep?' active':''}" aria-pressed="${i===currentStep}">${esc(step[0])}</button>`).join('');
 renderStep();
 $('#checkText').textContent=q2?'Team cross-checked completed buyer and seller participation against a separate completed-trade count. No independent total was provided in the report.':'MAX(CoinBalance) returned 34,211, matching BlockBaron at rank #1.';
 $('#meaningText').textContent=q2?'BlockBaron leads with 24 completed trade participations. Alex could encourage new and less-active traders through beginner events or quests.':'BlockBaron leads with 34,211 coins, followed by CaveCrafter and EnchantedElla. This can help Alex monitor purchasing power and whether coins are concentrated among a few players.';
 $('#speakerCue').textContent=q2?'“We combine completed buyer and seller records, count trades for each player, then rank them. BlockBaron leads with 24. We also counted trade participation separately to verify our approach.”':'“We read the current balance in Player, use RANK() to order players from highest to lowest, and verify the maximum with MAX(). BlockBaron leads with 34,211 coins.”';
}
function renderStep(){const step=DATA.steps[activeQuery][currentStep];$('#conceptExplanation').innerHTML=`<b>${esc(step[0])}</b><p>${esc(step[1])}</p>`;}
function openQuery(q){activeQuery=q; displayAll=false;currentStep=0;renderQuery();}
function initializeSandbox(){
 sandbox={coins:Object.fromEntries(DATA.q4.map(r=>[r.name,r.coins])),trades:Object.fromEntries(DATA.q2.map(r=>[r.name,r.trades])),entries:[]};
 renderSandbox();
}
function renderSandbox(){
 const keys=['BlockBaron','CaveCrafter','EnchantedElla','CraftKing','RedstoneRex','MineMaster'];
 const originalCoin=Object.fromEntries(DATA.q4.map(r=>[r.name,r.coins]));
 const originalTrades=Object.fromEntries(DATA.q2.map(r=>[r.name,r.trades]));
 const names=new Set(keys);
 const pick = (id,defaultName) => {
  const oldValue=$(id).value||defaultName;
  $(id).innerHTML=keys.map(name=>`<option value="${name}">${esc(name)}</option>`).join('');
  $(id).value=names.has(oldValue)?oldValue:defaultName;
 };
 pick('#buyer','CaveCrafter');pick('#seller','BlockBaron');
 const highlighted = Array.from(new Set([$('#buyer').value, $('#seller').value]));
 let tiles=highlighted.map(name=>{
  let current=sandbox.coins[name];let trades=sandbox.trades[name];let delta=current-originalCoin[name];
  return `<div class="balance-card"><small>${esc(name)}</small><strong>${fmt(current)} <span>coins</span></strong><div>Balance ${delta===0?'unchanged':delta>0?'+'+fmt(delta):fmt(delta)} · ${fmt(trades)} trade participations${trades>originalTrades[name]?' (+'+(trades-originalTrades[name])+')':''}</div></div>`;
 }).join('');
 const history=sandbox.entries.length?sandbox.entries.map((x,i)=>`<div class="history-row"><span>✓ Sample #${i+1}: ${esc(x.quantity||1)} × ${esc(x.item||'item')} · ${esc(x.buyer)} → ${esc(x.seller)}</span><b>${fmt(x.price)} coins</b></div>`).join(''):'<p class="no-history">No simulated transactions yet. Choose two players and complete a purchase.</p>';
 $('#simLedger').innerHTML=`<div class="balances">${tiles}</div><div class="history"><h4>Simulated transactions</h4>${history}</div><div class="sandbox-cue"><b>What just changed?</b> When a buyer purchases an item, the buyer loses coins and the seller gains the same amount. Both players gain one completed-trade participation. Real MySQL would also record the transaction.</div>`;
}
function completeTrade(){
 const buyer=$('#buyer').value,seller=$('#seller').value,price=Number($('#price').value);
 const error=$('#simError');error.textContent='';
 if(buyer===seller){error.textContent='Select different buyer and seller players.';return;}
 if(!Number.isSafeInteger(price)||price<1||price>10000){error.textContent='Select a valid item and quantity. Total price must be 1–10,000 coins.';return;}
 if(sandbox.coins[buyer]<price){error.textContent='The buyer does not have enough coins for this transaction.';return;}
 sandbox.coins[buyer]-=price;sandbox.coins[seller]+=price;
 sandbox.trades[buyer]+=1;sandbox.trades[seller]+=1;
 const selectedItem=document.querySelector('.item-option[aria-pressed="true"]');
 const item=selectedItem?.querySelector('strong')?.textContent||'item';
 const quantity=Number(document.querySelector('#itemQuantity')?.value||1);
 sandbox.entries.push({buyer,seller,price,item,quantity});renderSandbox();
 const status=$('#tradeFeedback');
 status.innerHTML=`<strong>✓ Trade #${sandbox.entries.length} completed in the sandbox</strong><br>${esc(quantity)} × ${esc(item)} for ${fmt(price)} coins<br>${esc(buyer)}: ${fmt(sandbox.coins[buyer])} coins (−${fmt(price)})<br>${esc(seller)}: ${fmt(sandbox.coins[seller])} coins (+${fmt(price)})<span class="small">These are simulated balances, not updates to the report or MySQL. Full details appear below.</span>`;
 status.classList.add('visible');
 // do not modify report source arrays
}
const faq = [
 ['What does RANK() do?', 'It assigns a rank based on the sort order. Equal trade totals or equal coin balances get the same rank, and the next rank can skip a number. For example, six players tied at 5,000 coins are rank 14, so the next player is rank 20.'],
 ['Why use UNION ALL in Question 2?', 'One completed trade involves both a buyer and a seller. UNION ALL combines both sets of participant rows without discarding either side. Each player gets credit for participating in the trade.'],
 ['Why use LEFT JOIN for Question 2?', 'It keeps players in the result even if they have no matching completed trades, so those players can have a count of zero.'],
 ['How do you know Question 2 is correct?', 'The team independently counted completed trade participation from both buyer and seller records and compared the totals to the ranking query. The report describes this check but does not include the separate verification output.'],
 ['How do you know Question 4 is correct?', 'The team ran MAX(CoinBalance), which returned 34,211. That is exactly the number displayed for the top-ranked player, BlockBaron.'],
 ['Does Question 4 recalculate every purchase and sale?', 'No. It ranks the current CoinBalance values already stored in Player. Updating those balances when transactions occur is a separate database operation.'],
 ['Are these website transactions in MySQL?', 'No. The original results are transcribed from the report. The what-if lab is a JavaScript simulation, not a database connection, and makes no persistent edits.'],
 ['What is one useful business recommendation?', 'Consider beginner-friendly trading events or quests to help new players participate. Also monitor coin concentration so one small group does not dominate purchasing power.']
];
function setupFaq(){
 $('#faq').innerHTML=faq.map(([q,a],i)=>`<details ${i===0?'open':''}><summary>${esc(q)}<span>+</span></summary><p>${esc(a)}</p></details>`).join('');
}
function setup(){
 renderQuery();initializeSandbox();setupFaq();
 $('[data-query="q2"]').addEventListener('click',()=>openQuery('q2'));
 $('[data-query="q4"]').addEventListener('click',()=>openQuery('q4'));
 $('#showAll').addEventListener('click',()=>{displayAll=!displayAll;renderQuery();});
 $('#conceptTabs').addEventListener('click',ev=>{const btn=ev.target.closest('[data-concept]');if(!btn)return;currentStep=Number(btn.dataset.concept);renderQuery();});
 $('#copySQL').addEventListener('click',async()=>{const b=$('#copySQL');try{await navigator.clipboard.writeText(DATA.sql[activeQuery]);b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy SQL',1600);}catch{b.textContent='Select code to copy';setTimeout(()=>b.textContent='Copy SQL',1800);}});
 $('#tradeButton').addEventListener('click',completeTrade);
 $('#buyer').addEventListener('change',renderSandbox);
 $('#seller').addEventListener('change',renderSandbox);
 $('#resetSim').addEventListener('click',()=>{$('#simError').textContent='';$('#tradeFeedback').textContent='';$('#tradeFeedback').classList.remove('visible');initializeSandbox();});
 $('#presentBtn').addEventListener('click',()=>{$('#notesPanel').hidden=false;});
 $('#closeNotes').addEventListener('click',()=>{$('#notesPanel').hidden=true;});
 $('#showQ4').addEventListener('click',()=>{openQuery('q4');$('#notesPanel').hidden=true;document.querySelector('#queries').scrollIntoView({behavior:'smooth'});});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape')$('#notesPanel').hidden=true;});
}
setup();
