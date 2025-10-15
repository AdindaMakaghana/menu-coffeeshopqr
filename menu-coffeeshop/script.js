/* Simple menu app by ChatGPT (starter) */

// === Data menu (ganti / tambah sesuai kebutuhan) ===
const MENU = [
  { id: 'm1', name: 'Espresso', category: 'Kopi Panas', price: 20000, desc: 'Espresso single shot, kuat dan pekat.', img: 'images/espresso.jpg' },
  { id: 'm2', name: 'Latte', category: 'Kopi Panas', price: 25000, desc: 'Espresso + susu panas dengan busa lembut.', img: 'images/latte.jpg' },
  { id: 'm3', name: 'Cappuccino', category: 'Kopi Panas', price: 27000, desc: 'Espresso, susu, dan busa dengan takaran pas.', img: 'images/cappuccino.jpg' },
  { id: 'm4', name: 'Iced Americano', category: 'Kopi Dingin', price: 22000, desc: 'Espresso dicampur air dingin dan es.', img: 'images/iced_americano.jpg' },
  { id: 'm5', name: 'Iced Latte', category: 'Kopi Dingin', price: 27000, desc: 'Latte dingin dengan es batu.', img: 'images/iced_latte.jpg' },
  { id: 'm6', name: 'Croissant', category: 'Makanan', price: 18000, desc: 'Croissant butter renyah.', img: 'images/croissant.jpg' },
  { id: 'm7', name: 'Chocolate Cake', category: 'Makanan', price: 32000, desc: 'Kue cokelat moist dengan ganache.', img: 'images/cake.jpg' }
];

// === Utilities ===
const formatRp = n => {
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// === App state ===
let state = {
  items: MENU.slice(),
  category: 'All',
  query: '',
  cart: JSON.parse(localStorage.getItem('cart') || '[]')
};

// === DOM refs ===
const menuGrid = document.getElementById('menuGrid');
const categoryList = document.getElementById('categoryList');
const searchInput = document.getElementById('search');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const closeCart = document.getElementById('closeCart');
const clearCart = document.getElementById('clearCart');
const checkoutLink = document.getElementById('checkoutLink');

// modal
const itemModal = document.getElementById('itemModal');
const closeModal = document.getElementById('closeModal');
const modalImg = document.getElementById('modalImg');
const modalName = document.getElementById('modalName');
const modalDesc = document.getElementById('modalDesc');
const modalPrice = document.getElementById('modalPrice');
const modalQty = document.getElementById('modalQty');
const addToCartBtn = document.getElementById('addToCart');

let currentItem = null;

// === Render functions ===
function getCategories(items){
  const cats = ['All', ...Array.from(new Set(items.map(i=>i.category)))];
  return cats;
}
function renderCategories(){
  const cats = getCategories(state.items);
  categoryList.innerHTML = '';
  cats.forEach(c=>{
    const btn = document.createElement('button');
    btn.className = 'cat' + (state.category === c ? ' active' : '');
    btn.innerText = c;
    btn.onclick = ()=>{ state.category = c; renderCategories(); renderItems(); };
    categoryList.appendChild(btn);
  });
}

function filteredItems(){
  return state.items.filter(i=>{
    const matchesCat = state.category === 'All' || i.category === state.category;
    const q = state.query.trim().toLowerCase();
    const matchesQ = !q || i.name.toLowerCase().includes(q) || (i.desc && i.desc.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });
}

function renderItems(){
  const items = filteredItems();
  menuGrid.innerHTML = items.map(i=>`
    <article class="card" data-id="${i.id}">
      <img src="${i.img || ''}" alt="${i.name}" />
      <div class="meta">
        <h3>${i.name}</h3>
        <p>${i.desc || ''}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">
          <div class="price">${formatRp(i.price)}</div>
          <div>
            <button onclick="openDetail('${i.id}')">Detail</button>
          </div>
        </div>
      </div>
    </article>
  `).join('');
}

// === Modal & cart functions ===
window.openDetail = function(id){
  const item = state.items.find(x=>x.id===id);
  if(!item) return;
  currentItem = item;
  modalImg.src = item.img || '';
  modalName.innerText = item.name;
  modalDesc.innerText = item.desc || '';
  modalPrice.innerText = formatRp(item.price);
  modalQty.value = 1;
  itemModal.classList.remove('hidden');
  itemModal.setAttribute('aria-hidden','false');
}

closeModal.addEventListener('click', ()=>{
  itemModal.classList.add('hidden');
  itemModal.setAttribute('aria-hidden','true');
});

addToCartBtn.addEventListener('click', ()=>{
  const qty = parseInt(modalQty.value) || 1;
  if(!currentItem) return;
  addToCart(currentItem, qty);
  closeModal.click();
});

function addToCart(item, qty=1){
  const existing = state.cart.find(c => c.id === item.id);
  if(existing) existing.qty += qty;
  else state.cart.push({ id: item.id, name: item.name, price: item.price, qty });
  saveCart();
  updateCartUI();
  alert(`${item.name} ditambahkan (${qty})`);
}

function saveCart(){ localStorage.setItem('cart', JSON.stringify(state.cart)); }

function updateCartUI(){
  cartCount.innerText = state.cart.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML = '';
  if(state.cart.length===0){
    cartItemsEl.innerHTML = '<div style="padding:12px;color:var(--muted)">Keranjang kosong</div>';
    cartTotalEl.innerText = formatRp(0);
    return;
  }
  state.cart.forEach(ci=>{
    const item = state.items.find(i=>i.id===ci.id) || {};
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>
        <strong>${ci.name}</strong><div style="font-size:0.9rem;color:var(--muted)">${ci.qty} × ${formatRp(ci.price)}</div>
      </div>
      <div style="text-align:right">
        <div>${formatRp(ci.qty * ci.price)}</div>
        <div style="margin-top:6px">
          <button onclick="changeQty('${ci.id}', -1)">-</button>
          <button onclick="changeQty('${ci.id}', 1)">+</button>
          <button onclick="removeItem('${ci.id}')">hapus</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });
  const total = state.cart.reduce((s,i)=>s + i.price * i.qty, 0);
  cartTotalEl.innerText = formatRp(total);
  // simple checkout link: mailto with order (you can replace)
  const text = state.cart.map(i=>`${i.qty}x ${i.name} = ${formatRp(i.qty*i.price)}`).join('%0A');
  checkoutLink.href = `mailto:orders@example.com?subject=Pesanan%20dari%20CoffeeShop&body=${encodeURIComponent(text + '%0A%0ATotal: ' + formatRp(total))}`;
}

window.changeQty = function(id, delta){
  const it = state.cart.find(c=>c.id===id);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0) state.cart = state.cart.filter(x=>x.id !== id);
  saveCart(); updateCartUI();
}
window.removeItem = function(id){
  state.cart = state.cart.filter(x=>x.id !== id);
  saveCart(); updateCartUI();
}

// cart open/close
cartBtn.addEventListener('click', ()=>{ cartDrawer.classList.toggle('hidden'); });
closeCart.addEventListener('click', ()=>{ cartDrawer.classList.add('hidden'); });
clearCart.addEventListener('click', ()=>{ if(confirm('Kosongkan keranjang?')){ state.cart = []; saveCart(); updateCartUI(); }});

// search
searchInput.addEventListener('input', e => {
  state.query = e.target.value; renderItems();
});

// init
function init(){
  renderCategories();
  renderItems();
  updateCartUI();
}
init();
