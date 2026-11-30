(() => {
  const data = window.BLOCKHAVEN_DATA;
  const fmt = n => n.toLocaleString('en-US');
  let soundsOn = false;
  let funMode = false;
  let sandboxPlayers = [];
  let transactionCount = 0;

  const el = id => document.getElementById(id);

  function renderQ2() {
    el('q2Table').innerHTML = `
      <table>
        <thead><tr><th>Rank</th><th>Player</th><th>Total Trades</th></tr></thead>
        <tbody>
          ${data.q2.map(row => `<tr><td>${row.rank}</td><td>${row.username}</td><td>${row.totalTrades}</td></tr>`).join('')}
        </tbody>
      </table>`;
  }

  function renderQ4() {
    el('q4Table').innerHTML = `
      <table>
        <thead><tr><th>Rank</th><th>Player</th><th>Coin Balance</th></tr></thead>
        <tbody>
          ${data.q4.map((row, i) => {
            const rankClass = row.rank === 1 ? 'rank-1' : row.rank === 2 ? 'rank-2' : row.rank === 3 ? 'rank-3' : '';
            return `<tr>
              <td class="${rankClass}">${row.rank}</td>
              <td>${row.username}</td>
              <td>${fmt(row.coins)}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }

  function renderQA() {
    el('qaGrid').innerHTML = data.qa.map((item, i) => `
      <div class="pixel-panel qa-item">
        <button data-qa="${i}">${item.q}</button>
        <div class="qa-answer hidden" id="qa-${i}">${item.a}</div>
      </div>
    `).join('');

    el('qaGrid').querySelectorAll('button[data-qa]').forEach(btn => {
      btn.addEventListener('click', () => {
        const answer = el(`qa-${btn.dataset.qa}`);
        answer.classList.toggle('hidden');
      });
    });
  }

  function populateTradeSelectors() {
    sandboxPlayers = data.q4.slice(0, 8).map(p => ({ ...p }));
    const buyer = el('buyerSelect');
    const seller = el('sellerSelect');
    const options = sandboxPlayers.map(p => `<option value="${p.playerId}">${p.username}</option>`).join('');
    buyer.innerHTML = options;
    seller.innerHTML = options;
    buyer.value = 7; // CaveCrafter
    seller.value = 8; // BlockBaron
    renderSandboxResults();
  }

  function renderSandboxResults(message = '') {
    const listHtml = sandboxPlayers.slice(0, 8).map(p => `
      <tr><td>${p.rank}</td><td>${p.username}</td><td>${fmt(p.coins)}</td></tr>
    `).join('');
    const buyerId = Number(el('buyerSelect').value);
    const sellerId = Number(el('sellerSelect').value);
    const buyer = sandboxPlayers.find(p => p.playerId === buyerId);
    const seller = sandboxPlayers.find(p => p.playerId === sellerId);

    const logItems = Array.from({length: transactionCount}, (_, idx) => `<li>✓ Sample #${idx + 1}: ${buyer?.username || ''} → ${seller?.username || ''} · ${fmt(Number(el('priceInput').value || 0))} coins</li>`).join('');

    el('sandboxResults').innerHTML = `
      ${message ? `<div class="trade-flash">${message}</div>` : ''}
      <div class="results-top">
        <div class="result-card">
          <div class="player">${buyer ? buyer.username : 'Buyer'}</div>
          <div class="coins">${buyer ? fmt(buyer.coins) : '—'} <span style="font-size:1rem">coins</span></div>
          <div class="delta minus">Buyer loses coins in the hypothetical trade</div>
        </div>
        <div class="result-card">
          <div class="player">${seller ? seller.username : 'Seller'}</div>
          <div class="coins">${seller ? fmt(seller.coins) : '—'} <span style="font-size:1rem">coins</span></div>
          <div class="delta plus">Seller gains the same amount of coins</div>
        </div>
      </div>
      <div class="transaction-log">
        <strong>Simulated transactions</strong>
        <ul>${logItems || '<li>No hypothetical trades yet.</li>'}</ul>
        <p><strong>What changed?</strong> When a buyer purchases an item, the buyer loses coins and the seller gains the same amount. The official report snapshots above do not change.</p>
      </div>
      <div style="margin-top:1rem">
        <table>
          <thead><tr><th>Rank</th><th>Player</th><th>Coins</th></tr></thead>
          <tbody>${listHtml}</tbody>
        </table>
      </div>
    `;
  }

  function recalcRanks() {
    sandboxPlayers.sort((a,b) => b.coins - a.coins || a.username.localeCompare(b.username));
    let prevCoins = null, prevRank = 0;
    sandboxPlayers.forEach((p, idx) => {
      if (p.coins === prevCoins) {
        p.rank = prevRank;
      } else {
        p.rank = idx + 1;
        prevRank = p.rank;
        prevCoins = p.coins;
      }
    });
  }

  function doTrade() {
    const buyerId = Number(el('buyerSelect').value);
    const sellerId = Number(el('sellerSelect').value);
    const price = Number(el('priceInput').value);
    if (!price || price < 1) return;
    if (buyerId === sellerId) {
      showTradeFlash('Choose two different players for the hypothetical trade.');
      return;
    }
    const buyer = sandboxPlayers.find(p => p.playerId === buyerId);
    const seller = sandboxPlayers.find(p => p.playerId === sellerId);
    if (!buyer || !seller) return;
    if (buyer.coins < price) {
      showTradeFlash(`${buyer.username} does not have enough coins for this hypothetical purchase.`);
      return;
    }
    buyer.coins -= price;
    seller.coins += price;
    transactionCount += 1;
    recalcRanks();
    renderSandboxResults(`Hypothetical trade complete: ${buyer.username} spent ${fmt(price)} coins and ${seller.username} received ${fmt(price)} coins.`);
    showTradeFlash(`Trade complete! Scroll is not required now — the updated balances are shown right away.`);
    if (soundsOn) { playXpSound(); playWoodClunk(); }
    if (funMode) spawnXpOrbs();
  }

  function resetSandbox() {
    transactionCount = 0;
    populateTradeSelectors();
    showTradeFlash('Sandbox reset to the original report snapshot.');
  }

  function showTradeFlash(text) {
    const box = el('tradeFlash');
    box.textContent = text;
    box.classList.remove('hidden');
  }

  function setActivePage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active-page'));
    document.querySelectorAll('.nav-link').forEach(b => b.classList.toggle('active', b.dataset.target === id));
    el(id).classList.add('active-page');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function playTone(freq, time, type='sine', gain=.03, when=0) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!window.__ctx) window.__ctx = new AudioContext();
    const ctx = window.__ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g); g.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + time);
  }
  function playXpSound() {
    playTone(880, .08, 'triangle', .03, 0);
    playTone(1047, .08, 'triangle', .028, .08);
  }
  function playWoodClunk() {
    playTone(180, .06, 'square', .04, 0);
    playTone(120, .08, 'square', .035, .06);
  }
  function playVillagerHum() {
    playTone(240, .18, 'sawtooth', .03, 0);
    playTone(210, .14, 'sawtooth', .028, .18);
  }

  function spawnXpOrbs() {
    for (let i = 0; i < 14; i++) {
      const orb = document.createElement('div');
      orb.className = 'xp-orb';
      orb.style.left = `${20 + Math.random() * 60}%`;
      orb.style.top = `${35 + Math.random() * 18}%`;
      orb.style.animationDelay = `${Math.random() * .2}s`;
      document.body.appendChild(orb);
      setTimeout(() => orb.remove(), 1200);
    }
  }

  function setupLoadingScreen() {
    const fill = el('loadingBarFill');
    const chest = el('chest');
    let progress = 0;
    const timer = setInterval(() => {
      progress += 20;
      fill.style.width = `${progress}%`;
      if (progress === 40) chest.classList.add('open');
      if (progress >= 100) {
        clearInterval(timer);
        el('enterBtn').classList.remove('hidden');
        if (soundsOn) { playWoodClunk(); playXpSound(); }
      }
    }, 220);
    el('enterBtn').addEventListener('click', () => {
      el('loadingScreen').style.display = 'none';
      if (soundsOn) playXpSound();
    });
  }

  function setupEvents() {
    document.querySelectorAll('.nav-link').forEach(btn => btn.addEventListener('click', () => setActivePage(btn.dataset.target)));
    document.querySelectorAll('.goto').forEach(btn => btn.addEventListener('click', () => setActivePage(btn.dataset.target)));
    el('tradeBtn').addEventListener('click', doTrade);
    el('resetBtn').addEventListener('click', resetSandbox);
    el('xpBtn').addEventListener('click', () => { if (soundsOn) playXpSound(); spawnXpOrbs(); });
    el('villagerBtn').addEventListener('click', () => { if (soundsOn) playVillagerHum(); });
    el('soundToggle').addEventListener('click', () => {
      soundsOn = !soundsOn;
      el('soundToggle').textContent = soundsOn ? '🔊 Sounds: On' : '🔊 Sounds: Off';
      if (soundsOn) playXpSound();
    });
    el('modeToggle').addEventListener('click', () => {
      funMode = !funMode;
      document.body.classList.toggle('fun-mode', funMode);
      el('modeToggle').textContent = funMode ? 'Fun Mode' : 'Reliable Mode';
    });
  }

  renderQ2();
  renderQ4();
  renderQA();
  populateTradeSelectors();
  setupEvents();
  setupLoadingScreen();
})();
