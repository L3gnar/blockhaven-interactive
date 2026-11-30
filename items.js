/* Hypothetical marketplace: sample items and sample prices, not stored in the database report. */
(() => {
  const choices=[...document.querySelectorAll('.item-option')];
  const qty=document.querySelector('#itemQuantity');
  const price=document.querySelector('#price');
  if(!choices.length || !qty || !price) return;
  function chosen(){return choices.find(x=>x.getAttribute('aria-pressed')==='true')||choices[0]}
  function update(){
    const q=Number(qty.value);
    const good=Number.isSafeInteger(q) && q>=1 && q<=64;
    price.value=good?String(q*Number(chosen().dataset.price)):'';
    qty.setCustomValidity(good?'':'Choose 1 to 64 items.');
  }
  choices.forEach(b=>b.addEventListener('click',()=>{
    choices.forEach(x=>{let active=x===b;x.classList.toggle('selected',active);x.setAttribute('aria-pressed',String(active))});
    update();
    document.dispatchEvent(new CustomEvent('blockhaven:item-select'));
  }));
  qty.addEventListener('input',update);
  update();
})();
