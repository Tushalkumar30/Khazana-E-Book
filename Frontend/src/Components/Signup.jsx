import React, { useState } from "react";
import image from "../assets/e-book-pic.jpg";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../Context/AuthProvider";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [, setAuthUser] = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      const { data: result } = await axios.post("http://localhost:6001/user/signup", {
        fullname: data.fullname, email: data.email, password: data.password,
      });
      setAuthUser({ ...result.user, token: result.token });
      toast.success("Account created successfully");
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to create account");
    }
  };

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-sm">
        <img alt="Khazana E-Books" src={image} className="mx-auto h-50 w-50" />
        <h2 className="mt-5 text-center text-2xl/9 font-bold tracking-tight text-black">Create your account</h2>
      </div>
      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label htmlFor="fullname" className="block text-sm/6 font-medium text-gray-700">Full Name</label>
            <input id="fullname" type="text" autoComplete="name" {...register("fullname", { required: "Full name is required" })} className="mt-2 block w-full rounded-md bg-white/5 px-3 py-1.5 text-black border border-gray-500" />
            {errors.fullname && <span className="text-xs text-red-500">{errors.fullname.message}</span>}
          </div>
          <div>
            <label htmlFor="email" className="block text-sm/6 font-medium text-gray-700">Email address</label>
            <input id="email" type="email" autoComplete="email" {...register("email", { required: "Email is required" })} className="mt-2 block w-full rounded-md bg-white/5 px-3 py-1.5 text-black border border-gray-500" />
            {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm/6 font-medium text-gray-700">Password</label>
            <div className="mt-2 relative">
              <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} className="block w-full rounded-md bg-white/5 px-3 py-1.5 pr-10 text-black border border-gray-500" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500">{showPassword ? <EyeOff size={20} /> : <Eye size={20} />}</button>
            </div>
            {errors.password && <span className="text-xs text-red-500">{errors.password.message}</span>}
          </div>
          <button type="submit" className="flex w-full justify-center rounded-md bg-pink-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-pink-700">Sign up</button>
        </form>
        <p className="mt-10 text-center text-sm text-gray-500">Already have an account? <button onClick={() => navigate("/login")} className="font-semibold text-indigo-600 underline">Login Here</button></p>
      </div>
    </div>
  );
};
export default Signup;
