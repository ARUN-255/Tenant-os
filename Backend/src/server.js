//server.js: Entry point that loads environment variables and starts the Express server. Written by Arun.
require('dotenv').config({ path: '../.env'});
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`TenantOS server running on http://localhost:${PORT}`);
});