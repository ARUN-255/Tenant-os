//Manages individual tenant database connections, reuses existing connections to prevent duplicates, and handles connection errors and cleanup. Written by Sonika.
const mongoose = require("mongoose");

// Stores one connection promise per tenant.
const tenantConnections = new Map();

const getTenantConnection = async (tenant) => {
    if (!tenant || !tenant.subdomain) {
        throw new Error("Valid tenant information is required");
    }

    if (!tenant.connectionString) {
        throw new Error(
            "Tenant connectionString is missing. Check Master Database."
        );
    }

    const subdomain = tenant.subdomain.trim().toLowerCase();

    try {
        // Check existing connection or pending connection.
        const existingConnection = tenantConnections.get(subdomain);

        if (existingConnection) {
            const connection = await existingConnection;

            // Reuse only an active connection.
            if (connection.readyState === 1) {
                return connection;
            }

            // Remove disconnected connection.
            tenantConnections.delete(subdomain);
        }

        // Create a new connection for the tenant 
        const connection = mongoose.createConnection(
            tenant.connectionString,
            {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 10000
            }
        );

        // Store promise immediately to prevent duplicate connections.
        const connectionPromise = connection.asPromise()
            .then(() => {
                console.log(`Tenant database connected: ${subdomain}`);
                return connection;
            })
            .catch(async (error) => {
                tenantConnections.delete(subdomain);

                try {
                    await connection.close();
                } catch (closeError) {
                    console.error(
                        "Error closing failed connection:",
                        closeError.message
                    );
                }

                throw error;
            });

        tenantConnections.set(subdomain, connectionPromise);

        return await connectionPromise;

    } catch (error) {
        console.error("Tenant connection error:", error.message);
        throw error;
    }
};


// Close all tenant database connections.
const closeAllTenantConnections = async () => {
    const connections = Array.from(tenantConnections.values());

    tenantConnections.clear();

    const results = await Promise.allSettled(
        connections.map(async (connectionPromise) => {
            const connection = await connectionPromise;
            await connection.close();
        })
    );

    results.forEach((result) => {
        if (result.status === "rejected") {
            console.error(
                "Error closing tenant connection:",
                result.reason.message
            );
        }
    });

    console.log("All tenant database connections closed");
};


module.exports = {
    getTenantConnection,
    closeAllTenantConnections
};
