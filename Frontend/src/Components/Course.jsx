import React, { useEffect } from 'react'
import Card from './Card'

import { Link } from 'react-router-dom'
import axios from 'axios'
const Course = () => {

  const [book, setBook] = React.useState([]);
  useEffect(() => {
    const getBooks = async () => {
      try {
        const response = await axios.get('http://localhost:6001/book');
        console.log('Books fetched successfully:', response.data);
        setBook(response.data);
      } catch (error) { 
        console.error('Error fetching books:', error);
      }
    }
    getBooks();
  }, []);

  return (
    <>
      <div className='max-w-screen-2xl mx-auto px-4 md:px-20'>
        <div className='mt-27 items-center justify-center text-center'>
          <h1 className=' text-2xl md:text-4xl font-semibold '>We are delighted to see you <span className='text-pink-500'>Here!</span> </h1>
          <p className='text-lg mt-4'>Explore our extensive collection of e-books and find your next great read. We have something for everyone.</p>
        <Link to ="/">
          <button className={`btn btn-neutral join-item bg-pink-600 hover:bg-pink-700 mt-6  `} >
            Back
          </button>
          </Link>
        </div>
        <div className='mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center' >
          {
            book.map((book,id) => (
              <Card key={id} book={book}/>
            ))
          }
        </div>
      </div>
    </>
  )
}

export default Course