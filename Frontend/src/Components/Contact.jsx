import React from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom"; // 1. Import useNavigate

export default function Contact() {
  const navigate = useNavigate(); // 2. Initialize the hook

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    console.log("Contact Data:", data);
    
    // 3. Add your logic here
    alert("Message sent! Redirecting you to the home page.");
    
    // 4. Redirect to home
    navigate("/"); 
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-100 px-4 py-20">
      <div className="card w-full max-w-lg bg-base-100 shadow-2xl border dark:border-slate-700">
        <div className="card-body gap-4">
          <div className="flex flex-col items-center text-center mb-4">
            <h2 className="text-3xl font-bold text-base-content flex items-center gap-2">
              Contact Us
              <div className="badge badge-secondary badge-lg">Support</div>
            </h2>
            <p className="text-base-content/60 mt-2">
              Have questions about our books? Drop us a message below.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-bold text-base-content">Full Name</span>
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                className={`input input-bordered w-full focus:ring-2 focus:ring-pink-500 outline-none ${
                  errors.name ? "border-pink-500" : ""
                }`}
                {...register("name", { required: "Name is required" })}
              />
              {errors.name && <span className="text-pink-600 text-sm mt-1">{errors.name.message}</span>}
            </div>

            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-bold text-base-content">Email Address</span>
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                className={`input input-bordered w-full focus:ring-2 focus:ring-pink-500 outline-none ${
                  errors.email ? "border-pink-500" : ""
                }`}
                {...register("email", { 
                    required: "Email is required",
                    pattern: { value: /^\S+@\S+$/i, message: "Invalid email format" }
                })}
              />
              {errors.email && <span className="text-pink-600 text-sm mt-1">{errors.email.message}</span>}
            </div>

            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-bold text-base-content">Your Message</span>
              </label>
              <textarea
                placeholder="How can we help you today?"
                className={`textarea textarea-bordered h-32 focus:ring-2 focus:ring-pink-500 outline-none ${
                  errors.message ? "border-pink-500" : ""
                }`}
                {...register("message", { required: "Please enter your message" })}
              ></textarea>
              {errors.message && <span className="text-pink-600 text-sm mt-1">{errors.message.message}</span>}
            </div>

            <div className="mt-6">
              <button
                type="submit"
                className="btn btn-outline border-pink-500 text-pink-500 hover:bg-pink-500 hover:border-pink-500 hover:text-white transition-all duration-300 w-full font-bold"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}