const express = require('express');
const router = express.Router();
const { Book } = require('../models');
const { authenticate } = require('../middlewares/auth');

// GET all books (with pagination)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: books } = await Book.findAndCountAll({
      limit,
      offset,
      order: [['title', 'ASC']]
    });

    res.json({
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      books
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create new book (authenticated)
router.post('/', authenticate, async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update book (authenticated)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const [updated] = await Book.update(req.body, {
      where: { id: req.params.id }
    });
    if (updated) {
      const updatedBook = await Book.findByPk(req.params.id);
      return res.json(updatedBook);
    }
    throw new Error('Book not found');
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE book (admin only)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const deleted = await Book.destroy({
      where: { id: req.params.id }
    });
    if (deleted) {
      return res.json({ message: 'Book deleted' });
    }
    throw new Error('Book not found');
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET search books
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    const books = await Book.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { author: { [Op.like]: `%${q}%` } },
          { isbn: { [Op.like]: `%${q}%` } }
        ]
      },
      limit: 10
    });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;