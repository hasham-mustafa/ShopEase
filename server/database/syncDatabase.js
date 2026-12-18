
import sequelize from '../config/database.js';

// Import models and register their relationships
import '../models/index.js';

const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connection established successfully.');

    await sequelize.sync();

    console.log('All database tables created successfully.');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

syncDatabase();
