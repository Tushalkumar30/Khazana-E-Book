import React, { useState } from 'react'
import image from '../assets/e-book-pic.jpg'
import { Eye, EyeOff } from "lucide-react"; 
import { useNavigate } from 'react-router-dom'; 
import { useForm } from "react-hook-form";
import axios from 'axios';
import toast from 'react-hot-toast';
const Signup = () => {
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
     const {
            register,
            handleSubmit,
            formState: { errors },
          } = useForm();
          
          const onSubmit = async (data) => {
            const userInfo = {
                fullname: data.fullname,
                email: data.email,
                phone: data.phone,
                password: data.password
            }
            await axios.post("http://localhost:6001/user/signup", userInfo)
            .then((res)=> {
                console.log(res.data);
                if(res.data){
                    // alert('User created successfully');
                    toast.success('User created successfully');
                    navigate("/")
                }
                localStorage.setItem("user", JSON.stringify(res.data.user));
            }).catch((err) => {
                console.error(err);
                //alert('Error creating user');
                toast.error('Error creating user: ' + err.response.data.message);
            });
          };
    return (
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <img
                    alt="Khazana E-Books"
                    src={image}
                    className="mx-auto h-50 w-50"
                />
                <h2 className="mt-5 text-center text-2xl/9 font-bold tracking-tight text-black">Create your account</h2>
            </div>

            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form action="/" method="POST" className="space-y-6 " onSubmit={handleSubmit(onSubmit)}  >
                    {/* Full Name Field */}
                    <div>
                        <label htmlFor="fullname" className="block text-sm/6 font-medium text-gray-700">
                            Full Name
                        </label>
                        <div className="mt-2">
                            <input
                                id="fullname"
                                type="text"
                                placeholder="John Doe"

                                {...register("fullname", { required: "Full Name is required" })}
                                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black border border-gray-500 focus:outline-2 focus:outline-indigo-500 sm:text-sm/6"
                            />
                            {errors.fullname && (
                                <span className="text-xs italic text-red-500 mt-1 block">
                                    {errors.fullname.message}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Email Field */}
                    <div>
                        <label htmlFor="email" className="block text-sm/6 font-medium text-gray-700">
                            Email address
                        </label>
                        <div className="mt-2">
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder='xyz@mail.com'
                                required
                                {...register("email", { required: "Email is required" })}
                                autoComplete="email"
                                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black border border-gray-500 focus:outline-2 focus:outline-indigo-500 sm:text-sm/6"
                            />
                            {errors.email && (
                    <span className="text-xs italic text-red-500 mt-1 block">
                        {errors.email.message}
                    </span>
                    )}
                        </div>
                    </div>
                    {/* Phone Field */}
                    <div>
                        <label htmlFor="phone" className="block text-sm/6 font-medium text-gray-700">
                            Phone Number
                        </label>
                        <div className="mt-2">
                            <input
                                id="phone"
                                name="phone"
                                type="tel" 
                                placeholder="+91 99999-99999"
                                required
                                autoComplete="tel"
                                // pattern ensures users enter a valid format to be strict
                                pattern="[0-9]{10,12}"
                                {...register("phone", { required: "Phone no. is required" })}
                                className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black border border-gray-500 focus:outline-2 focus:outline-indigo-500 sm:text-sm/6"
                            />
                            {errors.phone && (
                    <span className="text-xs italic text-red-500 mt-1 block">
                        {errors.phone.message}
                    </span>
                    )}
                        </div>
                    </div>


                    {/* Password Field */}
                    <div>
                        <label htmlFor="password" className="block text-sm/6 font-medium text-gray-700">
                            Password
                        </label>
                        <div className="mt-2 relative">
                            <input
                                id="password"
                                name="password"
                                placeholder='At least 8 characters'
                                type={showPassword ? "text" : "password"}
                                required
                                autoComplete="new-password"
                                {...register("password", { 
                                    required: "Password is required",
                                    minLength: {
                                    value: 8,
                                    message: "Password must be at least 8 characters long"
                                    }
                                })}
                                className="block w-full rounded-md bg-white/5 px-3 py-1.5 pr-10 text-base text-black border border-gray-500 focus:outline-2 focus:outline-indigo-500 sm:text-sm/6"
                            />
                            {errors.password && (
                                <span className="text-xs italic text-red-500 mt-1 block">
                                    {errors.password.message}
                                </span>
                                )}
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-black cursor-pointer"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            className="flex w-full justify-center rounded-md bg-pink-600 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-pink-700 transition-colors"
                        >
                            Sign up
                        </button>
                    </div>
                </form>

                <p className="mt-10 text-center text-sm/6 text-gray-500">
                    Already have an account?{' '}
                    <button 
                        onClick={() => navigate("/login")}
                        className="font-semibold text-indigo-600 hover:text-indigo-500 underline"
                    >
                        Login Here
                    </button>
                </p>
            </div>
        </div>
    )
}

export default Signup;
