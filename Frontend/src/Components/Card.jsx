import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../Context/AuthProvider";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:6001";

function Card({ book }) {
  const [authUser] = useAuth();
  const [paying, setPaying] = useState(false);

  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handlePayment = async () => {
    if (!authUser?.token) {
      alert("Please log in before purchasing a book.");
      return;
    }
    if (paying) return;
    setPaying(true);
    const storageKey = `khazana:idempotency:${book._id}`;
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Could not load Razorpay checkout.");

      let order;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        let idempotencyKey = sessionStorage.getItem(storageKey);
        if (!idempotencyKey) {
          idempotencyKey = window.crypto.randomUUID();
          sessionStorage.setItem(storageKey, idempotencyKey);
        }
        try {
          const response = await axios.post(`${API_BASE_URL}/api/payment/orders`, { bookId: book._id }, {
            headers: { Authorization: `Bearer ${authUser.token}`, "Idempotency-Key": idempotencyKey },
          });
          order = response.data;
          break;
        } catch (error) {
          if (error.response?.status === 409 && attempt === 0) {
            sessionStorage.removeItem(storageKey);
            continue;
          }
          throw error;
        }
      }

      if (!order?.razorpayOrderId || !order?.keyId) {
        throw new Error(order?.message || "Order is still being prepared. Retry using the same purchase session.");
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Khazana E-Books",
        description: `Purchase ${book.name}`,
        order_id: order.razorpayOrderId,
        prefill: { name: authUser.fullname || "", email: authUser.email || "" },
        theme: { color: "#ec4899" },
        handler: async (response) => {
          try {
            const result = await axios.post(`${API_BASE_URL}/api/payment/verify`, response, {
              headers: { Authorization: `Bearer ${authUser.token}` },
            });
            sessionStorage.removeItem(storageKey);
            alert(result.data.message);
          } catch (error) {
            console.error("Payment verification failed:", error);
            alert("Payment was submitted but verification is pending. Do not pay again; retry verification or contact support.");
          } finally {
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      checkout.on("payment.failed", (response) => {
        console.error("Payment failed:", response.error);
        alert(response.error?.description || "Payment failed. You can retry this order.");
        setPaying(false);
      });
      checkout.open();
    } catch (error) {
      console.error("Payment error:", error);
      alert(error.response?.data?.message || error.message || "Unable to start payment.");
      setPaying(false);
    }
  };

  return (
    <div className="mt-4 my-3 p-3">
      <div className="card w-96 bg-base-100 text-base-content shadow-xl hover:scale-105 duration-200 border-none dark:border dark:border-slate-600">
        <figure><img src={book.image} alt={book.name} className="h-64 object-cover w-full" /></figure>
        <div className="card-body">
          <h2 className="card-title">{book.name}<div className="badge badge-secondary">{book.category}</div></h2>
          <p className="text-base-content/70">{book.title}</p>
          <div className="card-actions justify-between items-center">
            <div className="badge badge-outline font-semibold">₹ {book.price}</div>
            <button disabled={paying} onClick={handlePayment} className="btn btn-outline border-pink-500 text-pink-500 hover:bg-pink-500 hover:border-pink-500 hover:text-white transition-all duration-300 disabled:opacity-50">
              {paying ? "Processing..." : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Card;
