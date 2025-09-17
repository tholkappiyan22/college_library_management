const { User, Book } = require('./index');

module.exports = async () => {
  // Create test users
  await User.bulkCreate([
    {
      id: "ST001",
      name: "John Doe",
      email: "john.doe@college.edu",
      password: "$2a$10$examplehashedpassword", // In real app, hash properly
      role: "student",
      fineAmount: 15.00
    },
    {
      id: "FAC001",
      name: "Dr. Sarah Wilson",
      email: "sarah.wilson@college.edu",
      password: "$2a$10$examplehashedpassword",
      role: "faculty"
    },
    {
      id: "LIB001",
      name: "Mary Johnson",
      email: "mary.johnson@college.edu",
      password: "$2a$10$examplehashedpassword",
      role: "librarian"
    },
    {
      id: "ADM001",
      name: "Admin User",
      email: "admin@college.edu",
      password: "$2a$10$examplehashedpassword",
      role: "admin"
    }
  ]);

  // Create test books
  await Book.bulkCreate([
    {
      title: "Introduction to Algorithms",
      author: "Thomas H. Cormen",
      isbn: "9780262033848",
      category: "Computer Science",
      publisher: "MIT Press",
      year: 2009,
      copies: 5,
      available: 3
    },
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "9780132350884",
      category: "Computer Science",
      publisher: "Prentice Hall",
      year: 2008,
      copies: 3,
      available: 0
    }
  ]);

  console.log('Test data inserted');
};