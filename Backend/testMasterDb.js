//test master database connection. Written by Sonika.
const dns = require("dns");

// Use Google DNS for this test
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const { connectMasterDb } = require("./src/config/masterDb");

async function testConnection() {
    let connection;

    try {
        console.log("Testing MongoDB connection...");

        connection = await connectMasterDb();

        console.log("Database test successful!");
        console.log("Database name:", connection.name);

    } catch (error) {
        console.error("Database test failed!");
        console.error(error);

        process.exitCode = 1;

    } finally {
        if (connection) {
            await connection.close();
            console.log("Database connection closed.");
        }
    }
}

testConnection();
