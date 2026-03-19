// import React, { useState } from 'react';
// import axios from 'axios';
// import { API_KEY } from '../config';
// const Orders = () => {
//     const [loading, setLoading] = useState(false);

//     // Step 1: Load Razorpay Script dynamically
//     const loadScript = (src) => {
//         return new Promise((resolve) => {
//             const script = document.createElement("script");
//             script.src = src;
//             script.onload = () => resolve(true);
//             script.onerror = () => resolve(false);
//             document.body.appendChild(script);
//         });
//     };

//     const handlePayment = async () => {
//         const res = await loadScript("https://checkout.razorpay.com/v1/checkout.js");

//         if (!res) {
//             alert("Razorpay SDK failed to load. Are you online?");
//             return;
//         }

//         setLoading(true);

//         try {
//             // Step 2: Create Order on your Server
//             // Sending amount in INR (Backend will multiply by 100)
//             const orderPayload = { amount: 500, bookId: "12345" };
//             const { data } = await axios.post("http://localhost:6001/api/payment/orders", orderPayload);

//             // Step 3: Configure Razorpay Options
//             const options = {
//                 key : API_KEY,
//                 amount: data.amount,
//                 currency: data.currency,
//                 name: "My Bookstore",
//                 description: "Purchase for Book ID: 12345",
//                 order_id: data.id, // This is the ID returned by your backend
//                 handler: async (response) => {
//                     // Step 4: Send details to your /verify endpoint
//                     await verifyPayment(response);
//                 },
//                 prefill: {
//                     name: "John Doe",
//                     email: "john@example.com",
//                     contact: "9999999999",
//                 },
//                 theme: { color: "#3399cc" },
//             };

//             const paymentObject = new window.Razorpay(options);
//             paymentObject.open();

//         } catch (error) {
//             console.error("Order creation failed", error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const verifyPayment = async (paymentDetails) => {
//         try {
//             const response = await axios.post("http://localhost:6001/api/payment/verify", paymentDetails);
//             if (response.data.success) {
//                 alert("Payment Successful!");
//                 // Logic: Redirect to a "Thank You" page or update Order status
//             }
//         } catch (error) {
//             alert("Verification Failed: " + (error.response?.data?.message || "Internal Error"));
//         }
//     };

//     return (
//         <div style={{ padding: '50px', textAlign: 'center' }}>
//             <h2>Checkout</h2>
//             <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', display: 'inline-block' }}>
//                 <h3>The Great Gatsby</h3>
//                 <p>Price: ₹500</p>
//                 <button 
//                     onClick={handlePayment} 
//                     disabled={loading}
//                     style={{ padding: '10px 20px', backgroundColor: '#3399cc', color: '#fff', border: 'none', cursor: 'pointer' }}
//                 >
//                     {loading ? "Processing..." : "Pay Now"}
//                 </button>
//             </div>
//         </div>
//     );
// };

// export default Orders;