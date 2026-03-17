import React from 'react'

const Footer = () => {
    return (
        <>
            <footer className="footer sm:footer-horizontal mt-10 bg-base-100 text-base-content p-10">
            
                <nav className='order-2 md:order-1'>
                    <h6 className="footer-title">Services</h6>
                    <a className="link link-hover">Branding</a>
                    <a className="link link-hover">Design</a>
                    <a className="link link-hover">Marketing</a>
                    <a className="link link-hover">Advertisement</a>
                </nav>
                <nav className='order-3 md:order-2'>
                    <h6 className="footer-title">Company</h6>
                    <a className="link link-hover">About us</a>
                    <a className="link link-hover">Contact</a>
                </nav>
                <form className='order-1 md:order-3 w-full md:w-auto'>
                    <h6 className="footer-title">Newsletter</h6>
                    <div className="w-80">
                        <label>For regular updates</label>
                        <div className="join">
                            <input
                                type="text"
                                placeholder="username@site.com"
                                className="input input-bordered join-item" />
                            <button className="btn btn-primary join-item">Subscribe</button>
                        </div>
                    </div>
                </form>
            </footer>
        </>
    )
}

export default Footer