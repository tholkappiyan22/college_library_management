const { Book, Loan, User } = require('../models');

exports.getAllBooks = async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateBook = async (req, res) => {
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
    res.status(500).json({ error: error.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const deleted = await Book.destroy({
      where: { id: req.params.id }
    });
    if (deleted) {
      return res.json({ message: 'Book deleted' });
    }
    throw new Error('Book not found');
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.issueBook = async (req, res) => {
  try {
    const { userId, bookId, dueDate } = req.body;
    
    const book = await Book.findByPk(bookId);
    if (!book || book.available <= 0) {
      return res.status(400).json({ error: 'Book not available' });
    }

    const loan = await Loan.create({
      UserId: userId,
      BookId: bookId,
      dueDate: new Date(dueDate)
    });

    // Update book availability
    await book.update({ available: book.available - 1 });

    res.status(201).json(loan);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};