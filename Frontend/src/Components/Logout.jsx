import React from 'react'
import { useAuth } from '../Context/AuthProvider'
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
const Logout = () => {
    const navigate = useNavigate();
    const [authUser, setAuthUser] = useAuth();
    const handleLogout = () => {
        try {
            setAuthUser(null);
            localStorage.removeItem("user");
            toast.success("Logout successful");
            setTimeout(() => { navigate("/") }, 1000); 
        } catch (error) {
            toast.error("Logout failed: " + error.message);
        }
    }
    return (
        <div>
            <button
                className="bg-red-500 text-white px-3 py-2 rounded-md hover:bg-red-600 duration-300 cursor-pointer"
                onClick={handleLogout}
            >
                Logout
            </button>
        </div>
    )
    
    
}

export default Logout