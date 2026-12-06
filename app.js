const initialProducts=[
  {id:1,name:'Ceramic Mug',sku:'CM-101',stock:32,min:12,price:89.90},
  {id:2,name:'Canvas Tote Bag',sku:'CT-205',stock:7,min:10,price:149.00},
  {id:3,name:'Notebook Set',sku:'NS-310',stock:18,min:15,price:74.50},
  {id:4,name:'Water Bottle',sku:'WB-410',stock:4,min:8,price:219.00}
];
let products=JSON.parse(localStorage.getItem('stocktrack-products')||'null')||initialProducts;
const money=n=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(n);
function save(){localStorage.setItem('stocktrack-products',JSON.stringify(products))}
function render(){
  const units=products.reduce((s,p)=>s+p.stock,0), value=products.reduce((s,p)=>s+p.stock*p.price,0), low=products.filter(p=>p.stock<=p.min);
  document.querySelector('#productCount').textContent=products.length;document.querySelector('#unitCount').textContent=units;document.querySelector('#lowCount').textContent=low.length;document.querySelector('#valueCount').textContent=money(value);
  document.querySelector('#inventoryRows').innerHTML=products.map(p=>`<tr><td><b>${p.name}</b></td><td>${p.sku}</td><td>${p.stock}</td><td>${p.min}</td><td>${money(p.price)}</td><td><span class="status ${p.stock<=p.min?'low':'good'}">${p.stock<=p.min?'Reorder':'In stock'}</span></td><td><button class="icon" data-id="${p.id}" title="Delete product">×</button></td></tr>`).join('');
  document.querySelector('#saleProduct').innerHTML=products.map(p=>`<option value="${p.id}">${p.name} (${p.stock} left)</option>`).join('');
  document.querySelector('#orderList').innerHTML=low.length?low.map(p=>`<div class="order"><div><b>${p.name}</b><small>${p.sku} • Current ${p.stock}, minimum ${p.min}</small></div><strong>Order ${Math.max(p.min*2-p.stock,1)} units</strong></div>`).join(''):'<p class="muted">No reorder suggestions. Inventory levels are healthy.</p>';
  document.querySelectorAll('.icon').forEach(b=>b.onclick=()=>{products=products.filter(p=>p.id!==Number(b.dataset.id));save();render()});
}
document.querySelector('#showProductForm').onclick=()=>document.querySelector('#productForm').classList.toggle('hidden');
document.querySelector('#productForm').onsubmit=e=>{e.preventDefault();const g=id=>document.querySelector(id).value;products.push({id:Date.now(),name:g('#newName'),sku:g('#newSku'),stock:Number(g('#newStock')),min:Number(g('#newMin')),price:Number(g('#newPrice'))});save();e.target.reset();e.target.classList.add('hidden');render()};
document.querySelector('#saleForm').onsubmit=e=>{e.preventDefault();const p=products.find(x=>x.id===Number(document.querySelector('#saleProduct').value)),q=Number(document.querySelector('#saleQuantity').value),msg=document.querySelector('#saleMessage');if(!p||q>p.stock){msg.textContent='Sale could not be recorded: insufficient stock.';msg.style.color='#b12626';return}p.stock-=q;save();msg.textContent=`Sale recorded: ${q} × ${p.name}.`;msg.style.color='#19724a';render()};
document.querySelector('#createOrder').onclick=()=>{const low=products.filter(p=>p.stock<=p.min);document.querySelector('#saleMessage').textContent=low.length?'Draft supplier order prepared for low-stock items.':'No order needed.';window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})};
document.querySelector('#resetBtn').onclick=()=>{localStorage.removeItem('stocktrack-products');products=structuredClone(initialProducts);document.querySelector('#saleMessage').textContent='Demo data restored.';render()};render();
