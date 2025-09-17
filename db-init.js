const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.resolve(__dirname, 'library.db'),
  logging: console.log
});

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('Database ready!');
  } catch (error) {
    console.error('Initialization failed:', error);
  } finally {
    await sequelize.close();
  }
})();