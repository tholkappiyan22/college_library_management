// ✅ Correct format
module.exports = (sequelize, DataTypes) => {
  const Book = sequelize.define('Book', {
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    author: {
      type: DataTypes.STRING
    },
    publishedYear: {
      type: DataTypes.INTEGER
    }
  });

  return Book;
};
