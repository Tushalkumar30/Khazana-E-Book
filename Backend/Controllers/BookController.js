const Book = require('../Models/BookModels.js');

const getBook = async (req, res) => {
    try {
        const books = await Book.find();   // find() returns an array
        console.log('Books fetched successfully:');
        return res.status(200).json(books);
    } catch (error) {
        console.error('Error:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = { getBook };