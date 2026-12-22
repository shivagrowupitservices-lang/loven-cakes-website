const PRODUCTS = {
  chocolate:{id:'chocolate',name:'Healthy Chocolate Cake',price:499},
  redvelvet:{id:'redvelvet',name:'Wholesome Red Velvet',price:549},
  blueberry:{id:'blueberry',name:'Blueberry Cheesecake',price:599},
  banana:{id:'banana',name:'Banana Walnut Cake',price:479},
  cookies:{id:'cookies',name:'Oat & Almond Cookies',price:199},
  bread:{id:'bread',name:'Multigrain Loaf',price:149}
};
const cart = new Map();
const $ = (selector) => document.querySelector(selector);
const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;
const cartDrawer = $('#cartDrawer');
const backdrop = $('#drawerBackdrop');

function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2300)}
function totalItems(){return [...cart.values()].reduce((sum,item)=>sum+item.qty,0)}
function cartTotal(){return [...cart.values()].reduce((sum,item)=>sum+item.qty*item.price,0)}
function renderCart(){
  $('#cartCount').textContent=totalItems();
  $('#cartSubtotal').textContent=money(cartTotal());
  $('#checkoutTotal').textContent=money(cartTotal());
  $('#checkoutButton').disabled=cart.size===0;
  const container=$('#cartItems');
  if(!cart.size){container.innerHTML='<p class="empty-cart">Your cart is waiting for something lovely.</p>';return}
  container.innerHTML=[...cart.values()].map(item=>`<div class="cart-item"><div><h3>${item.name}</h3><p>${money(item.price)} each</p><div class="quantity-controls"><button data-qty="${item.id}" data-change="-1" aria-label="Decrease quantity">−</button><b>${item.qty}</b><button data-qty="${item.id}" data-change="1" aria-label="Increase quantity">+</button></div></div><strong class="cart-item-price">${money(item.price*item.qty)}</strong></div>`).join('');
}
function addToCart(id){const product=PRODUCTS[id];if(!product)return;const current=cart.get(id)||{...product,qty:0};current.qty+=1;cart.set(id,current);renderCart();showToast(`${product.name} added to your cart`)}
function openCart(){cartDrawer.classList.add('open');backdrop.classList.add('show');cartDrawer.setAttribute('aria-hidden','false')}
function closeCart(){cartDrawer.classList.remove('open');backdrop.classList.remove('show');cartDrawer.setAttribute('aria-hidden','true')}
document.addEventListener('click',(event)=>{
  const add=event.target.closest('[data-add]');if(add){addToCart(add.dataset.add);return}
  const qty=event.target.closest('[data-qty]');if(qty){const id=qty.dataset.qty;const item=cart.get(id);if(item){item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart.delete(id);else cart.set(id,item);renderCart()}return}
  const category=event.target.closest('[data-category]');if(category){setFilter(category.dataset.category)}
});
$('#openCart').addEventListener('click',openCart);$('#closeCart').addEventListener('click',closeCart);backdrop.addEventListener('click',closeCart);
$('#menuToggle').addEventListener('click',()=>{const nav=$('#mainNav');const open=nav.classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open))});
$('#mainNav').addEventListener('click',(event)=>{if(event.target.closest('a')){$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false')}});
function setFilter(filter){document.querySelectorAll('.filter').forEach(button=>button.classList.toggle('active',button.dataset.filter===filter));filterProducts()}
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>setFilter(button.dataset.filter)));
function filterProducts(){const filter=$('.filter.active')?.dataset.filter||'All';const query=$('#searchInput').value.trim().toLowerCase();let visible=0;document.querySelectorAll('.product-card').forEach(card=>{const matchesFilter=filter==='All'||card.dataset.category===filter;const matchesSearch=card.dataset.name.toLowerCase().includes(query)||card.dataset.category.toLowerCase().includes(query);const show=matchesFilter&&matchesSearch;card.hidden=!show;if(show)visible++});$('#productCount').textContent=`${visible} ${visible===1?'treat':'treats'}`;$('#noResults').hidden=visible!==0}
$('#searchInput').addEventListener('input',filterProducts);
$('#checkoutButton').addEventListener('click',()=>{if(!cart.size)return;closeCart();$('#checkoutDialog').showModal()});
$('#closeCheckout').addEventListener('click',()=>$('#checkoutDialog').close());
$('#checkoutForm').addEventListener('submit',async(event)=>{
  event.preventDefault();const message=$('#formMessage');const payButton=$('#payButton');const formData=Object.fromEntries(new FormData(event.currentTarget).entries());
  if(!cart.size){message.textContent='Your cart is empty.';return}
  if(!/^[6-9]\d{9}$/.test(formData.phone)){message.textContent='Please enter a valid 10-digit Indian mobile number.';return}
  payButton.disabled=true;payButton.textContent='Preparing secure payment…';message.textContent='';
  try{
    const response=await fetch('/api/create-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer:formData,items:[...cart.values()].map(({id,qty})=>({id,qty}))})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'Unable to start payment.');
    if(!window.Razorpay)throw new Error('Payment window did not load. Check your internet connection and try again.');
    const checkout=new Razorpay({key:data.key,amount:data.amount,currency:data.currency,order_id:data.orderId,name:"L’OVEN Cakes",description:'Healthy bakery order',prefill:{name:formData.name,contact:formData.phone},theme:{color:'#f7b51b'},handler:async(payment)=>{
      const verify=await fetch('/api/verify-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payment,customer:formData,items:[...cart.values()].map(({id,qty})=>({id,qty}))})});
      const result=await verify.json();if(!verify.ok)throw new Error(result.error||'Payment verification failed.');
      cart.clear();renderCart();$('#checkoutDialog').close();event.currentTarget.reset();showToast('Payment successful! We will contact you to confirm delivery.');
    }});
    checkout.on('payment.failed',(failure)=>{message.textContent=failure.error?.description||'Payment was not completed. Please try again.'});checkout.open();
  }catch(error){message.textContent=error.message.includes('Failed to fetch')?'Payment setup is not connected yet. Please run the backend and add your Razorpay keys.':error.message}
  finally{payButton.disabled=false;payButton.textContent='Pay securely →'}
});
$('#year').textContent=new Date().getFullYear();renderCart();filterProducts();
