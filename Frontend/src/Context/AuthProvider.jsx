import React, {useContext, createContext, useState } from 'react'

export const AuthContext = createContext();

export function AuthProvider({children}) {
    const initialAuthUser = localStorage.getItem("user");
    const [authUser, setAuthUser] = useState(
        initialAuthUser ? JSON.parse(initialAuthUser) : undefined
    )
    return(
        <AuthContext.Provider value={[authUser, setAuthUser]}>
            {children}
        </AuthContext.Provider>
    )
}
export const useAuth = () => useContext(AuthContext);

