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

