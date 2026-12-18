
import dotenv from "dotenv";
import { Client } from "pg";

dotenv.config();

const createDatabase = async () => {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_ADMIN_DATABASE
    });

    try {
        await client.connect();

        console.log("Connected to PostgreSQL!");

        const dbName = process.env.DB_NAME;

        // Check whether database already exists
        const result = await client.query(
            "SELECT 1 FROM pg_database WHERE datname = $1",
            [dbName]
        );

        if (result.rowCount === 0) {
            await client.query(`CREATE DATABASE "${dbName}"`);
            console.log(`${dbName} created successfully!`);
        } else {
            console.log(`${dbName} already exists!`);
        }

    } catch (error) {
        console.error("Database creation failed:", error.message);
    } finally {
        await client.end();
    }
};

createDatabase();
