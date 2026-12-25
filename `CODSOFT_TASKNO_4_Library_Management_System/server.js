require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const port = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(port, () => console.log(`Library API listening on port ${port}`));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

if (require.main === module) start();
module.exports = start;
