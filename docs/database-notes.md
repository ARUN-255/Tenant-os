# TenantOS – Database Notes

## 1. Master Database Connection

TenantOS uses a Master Database to store information about all registered tenants (companies).

The master database is connected using MongoDB and Mongoose. The connection settings are loaded from the environment variables stored in the `.env` file.

The Master Database is used to find tenant information based on the company's subdomain.

For example, when a user visits a company's subdomain, the application checks the Master Database to find the corresponding tenant details.

## 2. Tenant Model Fields

The Tenant model stores information about each registered company.

| Field | Description |
|---|---|
| name | Stores the company name. |
| subdomain | Stores the unique subdomain assigned to the company. |
| connectionString | Stores the MongoDB connection string for that tenant's database. |
| color | Stores the company's theme color. |
| logoUrl | Stores the URL of the company's logo. |
| status | Indicates whether the tenant is active or inactive. |

## 3. Seed Data

Seed data is used to insert sample tenant records into the Master Database.

The project includes three sample tenants:

- company-a
- company-b
- company-c

These records help test tenant lookup and database functionality.

## 4. Running the Seed Script

The seed script inserts the sample tenant records into the Master Database.

Before running it:

1. Make sure MongoDB is accessible.
2. Check that the `.env` file contains the correct database configuration.
3. Open the Backend folder in the terminal.
4. Run the seed script using the command configured in the project.

After running the script, verify that company-a, company-b and company-c are available in the Master Database.

## User Collection

Each tenant has its own User collection in its own tenant database.

The User model contains:
- name
- email
- createdAt
- updatedAt

The User model is created using the tenant-specific Mongoose connection through getUserModel(connection). This ensures that user records are stored and retrieved from the correct company's database.

## Tenant Connection Pool — getTenantConnection

The getTenantConnection(tenant) function is implemented in:

Backend/src/config/tenantConnections.js

It:
- Creates a database connection for a tenant using its connectionString.
- Uses the tenant subdomain as the connection cache key.
- Reuses an existing connection for repeated requests.
- Keeps connections separate between different tenants.
- Uses a maximum connection pool size of 10.

The closeAllTenantConnections() function closes the tenant database connections when they are no longer needed.

## Per-Company Users Seed

The usersSeed.js script inserts sample users into each active tenant's own database.

Process:
1. Connect to the Master Database.
2. Retrieve active tenant records, including their hidden connectionString field.
3. Establish a connection to each tenant database using getTenantConnection().
4. Create or reuse the User model for that tenant connection.
5. Insert or update users using upsert to avoid duplicate records.

This ensures that each company's user records are stored in its respective tenant database rather than in the Master Database.


## Role Collection

Each tenant database contains its own Role collection.

The Role model contains:
- name
- permissions
- isSystem
- createdAt
- updatedAt

Default roles are Admin, Manager and Viewer.
Custom roles can be created by an authorized Admin.

## User Role Assignment

The User collection includes:
- name
- email
- roleId
- status
- createdAt
- updatedAt

roleId references the Role document in the same tenant database.

User status can be active or invited.

## Role Seeding

rolesSeed.js creates the default roles for each active tenant using DEFAULT_ROLES.

usersSeed.js creates sample users for each tenant and associates each user with the corresponding role.

## Role Isolation

Roles and users are stored in each company's own database.

All role and user queries use req.tenantDb.
The application must never retrieve one tenant's roles or users through another tenant's database connection.
