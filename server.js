require('dotenv').config();
const express=require('express');
const Razorpay=require('razorpay');
const crypto=require('crypto');
const path=require('path');
const app=express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));
const PORT=process.env.PORT||3000;
const products={chocolate:499,redvelvet:549,blueberry:599,banana:479,cookies:199,bread:149};
const razorpay=process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET?new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET}):null;
app.post('/api/create-order',async(req,res)=>{
  try{
    if(!razorpay)return res.status(503).json({error:'Online payment is not configured yet. Add your Razorpay keys to the .env file.'});
    const {customer,items}=req.body;
    if(!customer?.name||!/^\d{10}$/.test(customer.phone)||!customer.address||!customer.city)return res.status(400).json({error:'Please provide valid customer and delivery details.'});
    if(!Array.isArray(items)||!items.length)return res.status(400).json({error:'Your cart is empty.'});
    let total=0;
    for(const item of items){if(!products[item.id]||!Number.isInteger(item.qty)||item.qty<1||item.qty>20)return res.status(400).json({error:'Invalid cart item.'});total+=products[item.id]*item.qty;}
    const order=await razorpay.orders.create({amount:total*100,currency:'INR',receipt:`loven_${Date.now()}`,notes:{customer_name:String(customer.name).slice(0,200),phone:customer.phone,city:String(customer.city).slice(0,100)}});
    res.json({key:process.env.RAZORPAY_KEY_ID,orderId:order.id,amount:order.amount,currency:order.currency});
  }catch(error){console.error('Create order error:',error);res.status(500).json({error:'Could not create payment order. Please try again.'});}
});
app.post('/api/verify-payment',(req,res)=>{
  try{
    if(!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({error:'Payment verification is not configured.'});
    const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body;
    if(!razorpay_order_id||!razorpay_payment_id||!razorpay_signature)return res.status(400).json({error:'Missing payment verification details.'});
    const expected=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const a=Buffer.from(expected);const b=Buffer.from(razorpay_signature);
    if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(400).json({error:'Payment signature is invalid.'});
    // TODO: Save the verified order and customer details to a database and notify the bakery.
    res.json({success:true,message:'Payment verified.'});
  }catch(error){console.error('Verify payment error:',error);res.status(500).json({error:'Could not verify payment.'});}
});
app.listen(PORT,()=>console.log(`L’OVEN Cakes is running at http://localhost:${PORT}`));
