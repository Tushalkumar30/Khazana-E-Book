import React from 'react'
import Solver from '../Components/Solver'

const SolverAI = () => {
  return (
    <>
        <Navbar />
        <div className='min-h-screen'>
            <Solver />
        </div>
        <Footer />
    </>
  )
}

export default SolverAI