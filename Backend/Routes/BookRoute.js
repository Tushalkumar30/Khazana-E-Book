const express = require('express');
const { getBook } = require('../Controllers/BookController');
const router = express.Router();

router.get("/", getBook);

module.exports = router;