const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Loan = sequelize.define('Loan', {
  issueDate: {
    type: DataTypes.DATEONLY,  // Changed to DATEONLY for just the date
    allowNull: false,
    defaultValue: DataTypes.NOW,
    validate: {
      isDate: true,
      notInFuture(value) {
        if (new Date(value) > new Date()) {
          throw new Error('Issue date cannot be in the future');
        }
      }
    }
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isDate: true,
      isAfterIssueDate(value) {
        if (new Date(value) <= new Date(this.issueDate)) {
          throw new Error('Due date must be after issue date');
        }
      }
    }
  },
  returnDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    validate: {
      isDate: true,
      isAfterIssueDate(value) {
        if (value && new Date(value) < new Date(this.issueDate)) {
          throw new Error('Return date cannot be before issue date');
        }
      }
    }
  },
  status: {
    type: DataTypes.ENUM('active', 'returned', 'overdue'),
    defaultValue: 'active',
    validate: {
      isValidStatus(value) {
        if (value === 'returned' && !this.returnDate) {
          throw new Error('Return date is required when status is "returned"');
        }
      }
    }
  },
  fineAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    validate: {
      min: 0
    }
  }
}, {
  timestamps: true,
  hooks: {
    beforeSave: async (loan) => {
      // Auto-update status if return date exists
      if (loan.returnDate) {
        loan.status = 'returned';
      }
      // Calculate fine if overdue
      if (loan.status === 'active' && new Date(loan.dueDate) < new Date()) {
        loan.status = 'overdue';
        const daysOverdue = Math.ceil((new Date() - new Date(loan.dueDate)) / (1000 * 60 * 60 * 24));
        loan.fineAmount = daysOverdue * 0.5; // $0.50 per day fine
      }
    }
  }
});

// Define associations
Loan.associate = function(models) {
  Loan.belongsTo(models.Book, {
    foreignKey: {
      name: 'bookId',
      allowNull: false
    },
    as: 'book',
    onDelete: 'RESTRICT' // Prevent deleting books with active loans
  });

  Loan.belongsTo(models.User, {
    foreignKey: {
      name: 'userId',
      allowNull: false
    },
    as: 'user',
    onDelete: 'RESTRICT' // Prevent deleting users with active loans
  });
};

module.exports = Loan;