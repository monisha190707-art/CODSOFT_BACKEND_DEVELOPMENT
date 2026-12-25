const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const authorRoutes = require("./routes/authorRoutes");
const bookRoutes = require("./routes/bookRoutes");
const memberRoutes = require("./routes/memberRoutes");
const loanRoutes = require("./routes/loanRoutes");
const reportRoutes = require("./routes/reportRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use(morgan("dev"));

app.get("/", (_req, res) => res.json({
  message: "CodSoft Library Management API",
  endpoints: ["/api/books", "/api/authors", "/api/members", "/api/loans", "/api/reports"]
}));

app.use("/api/books", bookRoutes);
app.use("/api/authors", authorRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/reports", reportRoutes);

app.use(notFound);
app.use(errorHandler);
module.exports = app;
