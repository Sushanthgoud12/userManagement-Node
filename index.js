const express = require("express");
const bodyParser = require("body-parser");
const usersRoute = require("./routes/users");
const winston = require("winston");

const app = express();
app.use(bodyParser.json());

// Logger
const logger = winston.createLogger({
  level: "info",
  transports: [new winston.transports.File({ filename: "logs/app.log" })],
});

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use("/", usersRoute);

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
