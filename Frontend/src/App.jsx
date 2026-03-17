import React from "react"
import Home from "./Home/Home"
import { Navigate, Route, Routes } from "react-router-dom"
import Courses from "./Courses/Courses"
import Login from "./Components/Login"
import Signup from "./Components/Signup"
import { Toaster } from 'react-hot-toast';
import { useAuth } from "./Context/AuthProvider"
const App = () => {
  const [authUser, setAuthUser] = useAuth();
  console.log(authUser);
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/course" element={authUser ? <Courses /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />"
      </Routes>
      <Toaster />
    </>
  )
}

export default App