L'OVEN CAKES — STARTER WEBSITE

FILES
- index.html: website structure
- style.css: responsive design
- script.js: search, category filters, cart and checkout flow
- server.js: secure Razorpay order creation and signature verification
- assets/loven-cakes-logo.webp: your uploaded logo

RUN THE WEBSITE LOCALLY
1. Install Node.js (LTS) from https://nodejs.org/
2. Open the loven-cakes folder in VS Code.
3. Open Terminal > New Terminal.
4. Run: npm install
5. Copy .env.example to a new file named .env.
6. Add your Razorpay TEST Key ID and TEST Key Secret to .env.
7. Run: npm start
8. Open http://localhost:3000 in Chrome.

PAYMENT SAFETY
- Never put the Razorpay Key Secret in index.html or script.js.
- Never share your .env file or secret key.
- Use Razorpay TEST keys first. Switch to LIVE keys only after account/KYC and payment testing are complete.
- The server verifies the Razorpay payment signature. The TODO in server.js must be completed with database/order notifications before accepting real customer orders.
- This starter does not yet save orders to a database or calculate delivery fees. Confirm delivery availability, charges and schedule with customers before accepting an order.

BUSINESS DETAILS INCLUDED
L'OVEN Cakes by Krushitha
Green Park Colony, Road No. 5, Karmanghat, Hyderabad, Telangana – 500079
9014546654 | 9440946654
Delivery across Telangana

PRODUCT PRICES
Healthy Chocolate Cake ₹499
Wholesome Red Velvet ₹549
Blueberry Cheesecake ₹599
Banana Walnut Cake ₹479
Oat & Almond Cookies ₹199
Multigrain Loaf ₹149

NOTE
Replace demo product photos and confirm all product names, prices, ingredients, dietary claims and delivery terms before publishing.
