(() => {
  const target=document.querySelector('#teamNotesText');
  if(!target)return;
  const notes={
    intro:`<h4>Client & business questions · about 1 minute</h4><ol><li>Client: Alex Morgan owns the survival multiplayer server BlockHaven SMP.</li><li>Players trade items, own land, complete quests, and hold coins.</li><li>The database organizes data so Alex can answer questions about trading activity and the economy.</li><li>The selected presentation questions are Q2 (active traders) and Q4 (coin balances).</li></ol>`,
    erd:`<h4>Database design & ERD · about 1½ minutes</h4><ol><li><b>Player</b> stores identity and current coin balance.</li><li><b>Trade</b> stores transaction dates, status, buyer and seller IDs.</li><li><b>TradeItem</b> connects a trade to Item and its quantity and unit price.</li><li><b>Inventory</b> stores each player's item quantities; <b>Plot</b> stores land ownership.</li><li>Primary keys identify rows. Foreign keys link related records.</li></ol>`,
    q2:`<h4>Q2 · 2 minutes</h4><ol><li>Question: Who participates in the most completed trades?</li><li>The CTE uses <b>UNION ALL</b> to combine buyer and seller participation.</li><li><b>LEFT JOIN</b> keeps players with no matching completed trades.</li><li><b>COUNT</b> totals participations; <b>RANK</b> assigns ranks.</li><li>Result: BlockBaron leads with <b>24</b>. The team checked the totals separately.</li><li>Meaning: Encouraging newer and less active traders could broaden participation.</li></ol>`,
    q4:`<h4>Q4 · 2 minutes</h4><ol><li>Question: Who holds the highest <em>current</em> coin balances?</li><li><b>FROM Player</b> retrieves balances already stored in the database.</li><li><b>ORDER BY CoinBalance DESC</b> sorts high to low; <b>RANK()</b> gives standings.</li><li>Top three: BlockBaron <b>34,211</b>, CaveCrafter <b>32,191</b>, EnchantedElla <b>31,808</b>.</li><li><b>MAX(CoinBalance)</b> independently returned <b>34,211</b>.</li><li>Meaning: Alex can monitor how currency and purchasing power are distributed.</li></ol><p>Important: Q4 does not reconstruct balances from Trade history.</p>`,
    recs:`<h4>Business recommendations · about 1½ minutes</h4><ol><li>Prioritize high-demand items (diamonds, enchanted books, iron ingots) in events or rewards.</li><li>Encourage newer players with entry-level trading activities.</li><li>Monitor plot ownership and availability as the server grows.</li><li>Track currency concentration and opportunities to earn or spend coins.</li></ol>`
  };
  const action=document.querySelector('#showQ4');
  const panel=document.querySelector('#notesPanel');
  const labels={intro:'View Client Overview',erd:'Open Database Chest',q2:'Open Query 2',q4:'Open Query 4',recs:'Close Notes'};
  let selectedNote='q4';
  function selectNote(note){
    selectedNote=Object.hasOwn(notes,note)?note:'q4';
    document.querySelectorAll('.note-tab').forEach(b=>{
      const chosen=b.dataset.note===selectedNote;
      b.classList.toggle('active',chosen);
      b.setAttribute('aria-pressed',String(chosen));
    });
    target.innerHTML=notes[selectedNote];
    if(action){action.textContent=labels[selectedNote];action.setAttribute('aria-label',labels[selectedNote]);}
  }
  document.querySelectorAll('.note-tab').forEach(button=>button.addEventListener('click',()=>selectNote(button.dataset.note)));
  if(action){action.addEventListener('click',()=>{
    if(panel)panel.hidden=true;
    // Restore focus to a visible control before opening another interface.
    document.querySelector('#presentBtn')?.focus();
    if(selectedNote==='intro'){
      document.querySelector('#home')?.scrollIntoView({behavior:'smooth'});
    }else if(selectedNote==='erd'){
      if(window.BlockHavenChest?.open)window.BlockHavenChest.open();
      else document.querySelector('#chestBtn')?.click();
    }else if(selectedNote==='q2'||selectedNote==='q4'){
      document.querySelector(selectedNote==='q2'?'#tabQ2':'#tabQ4')?.click();
      document.querySelector('#queries')?.scrollIntoView({behavior:'smooth'});
    }
    // Recommendations live in the speaker notes; this button simply closes them.
  });}
  selectNote(document.querySelector('.note-tab.active')?.dataset.note||'q4');
})();
