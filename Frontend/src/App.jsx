import React from "react"
import Home from "./Home/Home"
import { Navigate, Route, Routes } from "react-router-dom"
import Courses from "./Courses/Courses"
import Login from "./Components/Login"
import Signup from "./Components/Signup"
import Contact from "./Components/Contact"
import { Toaster } from 'react-hot-toast';
import { useAuth } from "./Context/AuthProvider"
import Solver from "./Components/Solver"
const App = () => {
  const [authUser, setAuthUser] = useAuth();
  console.log(authUser);
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/course" element={authUser ? <Courses /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/solver" element={<Solver />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App