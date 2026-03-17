import {React, useState} from 'react'
import image from '../assets/e-book-pic.jpg'
import { Eye, EyeOff } from "lucide-react"; 
import { useForm } from "react-hook-form"
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../Context/AuthProvider';

const Login = () => {
    const [authUser, setAuthUser] = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const {
        register,
        handleSubmit,
        formState: { errors },
      } = useForm();
      
      const onSubmit = async (data) => {
        const userInfo = {
            email: data.email,
            password: data.password
        }
        axios
        .post("http://localhost:6001/user/login", userInfo)
            .then((res)=> {
                console.log(res.data);
                if(res.data){
                    // alert('Welcome back!');

                    toast.success('Welcome back! ' + res.data.user.fullname);
                    setAuthUser(res.data.user);
                    localStorage.setItem("user", JSON.stringify(res.data.user));
                    navigate("/")
                }
                
            }).catch((err) => {
              const errorMsg = err.response?.data?.message || "Login failed";
              toast.error('Error: ' + errorMsg);
          });
      };
    return (
        <>
          <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
              <img
                alt="Khazana E-Books"
                src={image}
                className="mx-auto h-50 w-50"
              />
              <h2 className="mt-5 text-center text-2xl/9 font-bold tracking-tight text-black">Sign in to your account</h2>
            </div>
    
            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div>
                  <label htmlFor="email" className="block text-sm/6 font-medium text-gray-700">
                    Email address
                  </label>
                  <div className="mt-2">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      {...register("email", { required: "Email is required" })}

                      className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-black outline-1 -outline-offset-1 outline-gray-500 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                    />
                    {errors.email && (
                    <span className="text-xs italic text-red-500 mt-1 block">
                        {errors.email.message}
                    </span>
                    )}
                  </div>
                </div>
    
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="password" className="block text-sm/6 font-medium text-gray-700">
                      Password
                    </label>
                    <div className="text-sm">
                      <a href="#" className="font-semibold text-indigo-400 hover:text-indigo-600">
                        Forgot password?
                      </a>
                    </div>
                  </div>
                  <div className="mt-2 relative">
                  <input
                        id="password"
                        // name="password" // Note: register already handles the name attribute
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        {...register("password", { 
                            required: "Password is required",
                            minLength: {
                            value: 8,
                            message: "Password must be at least 8 characters long"
                            }
                        })}
                        className="block w-full rounded-md bg-white/5 px-3 py-1.5 pr-10 text-base text-black outline-1 -outline-offset-1 outline-gray-500 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                        
                    />
                    {errors.password && (
                    <span className="text-xs italic text-red-500 mt-1 block">
                        {errors.password.message}
                    </span>
                    )}
                    {/* Toggle Button */}
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-black cursor-pointer"
                    >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                    </div>
                </div>
    
                <div className="mt-5">
                  <button
                    type="submit"
                    className="flex w-full justify-center rounded-md bg-pink-600 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-800"
                  >
                    Sign in
                  </button>
                </div>
              </form>
    
              <p className="mt-10 text-center text-sm/6 text-gray-400">
                Not a member?{' '}
                <Link to="/signup" className="font-semibold text-indigo-500 hover:text-indigo-300">
                Sign up Here
                </Link>
              </p>
            </div>
          </div>
        </>
      )
}

export default Login

