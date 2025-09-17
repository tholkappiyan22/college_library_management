const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Title cannot be empty'
      },
      len: {
        args: [2, 255],
        msg: 'Title must be between 2-255 characters'
      }
    }
  },
  author: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  isbn: {
    type: DataTypes.STRING(13), // ISBN-13 standard length
    allowNull: false,
    unique: {
      name: 'isbn_unique',
      msg: 'A book with this ISBN already exists'
    },
    validate: {
      isISBN: {
        args: [13],
        msg: 'Please provide a valid ISBN-13'
      }
    }
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    set(value) {
      this.setDataValue('category', value.toLowerCase());
    }
  },
  publisher: {
    type: DataTypes.STRING,
    validate: {
      len: [0, 255]
    }
  },
  year: {
    type: DataTypes.INTEGER,
    validate: {
      isInt: true,
      min: 1455, // First printed book year
      max: new Date().getFullYear()
    }
  },
  copies: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    validate: {
      min: 0
    }
  },
  available: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    validate: {
      min: 0
    }
  }
}, {
  indexes: [
    {
      unique: true,
      fields: ['isbn']
    },
    {
      name: 'title_author_index',
      fields: ['title', 'author']
    }
  ],
  hooks: {
    beforeValidate: (book) => {
      if (book.copies && book.available > book.copies) {
        book.available = book.copies;
      }
    }
  }
});

// Define associations (add to your models/index.js or here)
Book.associate = function(models) {
  Book.hasMany(models.Loan, {
    foreignKey: 'bookId',
    as: 'loans'
  });
};

module.exports = Book;