import React from "react";
import axios from "axios";

function Card({ book }) {

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert("Failed to load Razorpay. Check your internet connection.");
        return;
      }

      const { data: order } = await axios.post("http://localhost:6001/api/payment/orders", {
        amount: book.price,
        bookId: book._id,
      });

      const options = {
        key: "rzp_test_SRoBhq9hL8cw0U",
        amount: order.amount,
        currency: order.currency,
        name: "Book Store",
        description: `Purchase ${book.name}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            const result = await axios.post("http://localhost:6001/api/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: order.amount,
              bookId: book._id,
            });
            alert(result.data.message);
          } catch (verifyError) {
            console.error("Verification failed:", verifyError);
            alert("Payment verification failed. Contact support.");
          }
        },
        prefill: {
          name: "",
          email: "",
        },
        theme: { color: "#ec4899" },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", (response) => {
        console.error("Payment failed:", response.error);
        alert("Payment failed: " + response.error.description);
      });

      rzp.open();

    } catch (error) {
      console.error("Payment error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="mt-4 my-3 p-3">
      <div className="card w-96 bg-base-100 text-base-content shadow-xl hover:scale-105 duration-200 border-none dark:border dark:border-slate-600">
        <figure>
          <img src={book.image} alt={book.name} className="h-64 object-cover w-full" />
        </figure>
        <div className="card-body">
          <h2 className="card-title">
            {book.name}
            <div className="badge badge-secondary">{book.category}</div>
          </h2>
          <p className="text-base-content/70">{book.title}</p>
          <div className="card-actions justify-between items-center">
            <div className="badge badge-outline font-semibold">
              ₹ {book.price}
            </div>
            <button
              onClick={handlePayment}
              className="btn btn-outline border-pink-500 text-pink-500 hover:bg-pink-500 hover:border-pink-500 hover:text-white transition-all duration-300"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Card;