import React from "react";
import axios from "axios"; // Ensure axios is imported

function Card({ book }) {

  return (
    <div className="mt-4 my-3 p-3">
      <div className="card w-96 bg-base-100 text-base-content shadow-xl hover:scale-105 duration-200 border-none dark:border dark:border-slate-600">
        <figure>
          <img src={book.image} alt={book.name} />
        </figure>
        <div className="card-body">
          <h2 className="card-title">
            {book.name}
            <div className="badge badge-secondary">{book.category}</div>
          </h2>

          <p className="text-base-content/70">{book.title}</p>
          <div className="card-actions justify-between items-center">
            <div className="badge badge-outline font-semibold">
              ₹ {book.price}
            </div>
            <button className="btn btn-outline border-pink-500 text-pink-500 hover:bg-pink-500 hover:border-pink-500 hover:text-white transition-all duration-300">
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Card;
