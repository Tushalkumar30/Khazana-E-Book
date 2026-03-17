import React from 'react'
import image from '../assets/e-book-pic.jpg'
import { useAuth } from '../Context/AuthProvider';

const Banner = () => {
    const [authUser, setAuthUser] = useAuth();
    return (
        <>
            <div className='max-w-screen-2xl mx-auto px-4 md:px-20 flex flex-col md:flex-row '>
                <div className=' order-2 md:order-1 w-full md:w-1/2 mt-10 md:mt-20'>
                    <div className='space-y-10'>
                        <h1 className='text-4xl font-bold mb-4 '>
                            Welcome to Khazana E-Books, Learn new <span className='text-pink-600'>Everyday</span> </h1>

                        <p className='text-lg mb-6'>Discover a world of knowledge at your fingertips with our extensive collection of e-books. Whether you're a student, professional, or avid reader, we have something for everyone. Explore our diverse range of genres and subjects, and start your reading journey today!</p>
                    </div>
                    <div className="join w-full md:w-3/4 sm:mr-4 pr-5">
                        {
                        authUser ? "" : (
                            <>
                                <label className="input validator join-item flex items-center gap-2">
                                    <svg className="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                        <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.5" fill="none" stroke="currentColor">
                                            <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                                        </g>
                                    </svg>
                                    <input type="email" placeholder="mail@site.com" required />
                                </label>
                                <div className="validator-hint hidden">Enter email to login</div>
                                <button className="btn btn-neutral join-item bg-pink-600 hover:bg-pink-700"
                                    onClick={() => {
                                        window.location.href = "/login";
                                    }}
                                    >Login
                                </button>
                            </>
                        )
                        }
                    </div>
                </div>
 
                <div className="order-1 w-full md:w-1/2 mt-10 md:mt-20 mx-10">
                    <img src={image} alt="E-Book" className="w-full h-auto md:w-[75%] rounded-lg shadow-none" />
                </div>
            </div>
        </>
    )
}

export default Banner
