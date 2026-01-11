require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const morgan = require("morgan");
var path = require("path");
const rfs = require("rotating-file-stream");

require("./src/config/db.js");
const errorController = require("./src/controllers/errorController");

const app = express();

app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, "public")));

var accessLogStream = rfs.createStream("access.log", {
  interval: "1d", // rotate daily
  path: path.join(__dirname, "log"),
});
// setup the logger
app.use(morgan("common", { stream: accessLogStream }));

app.use("/api/user", require("./src/routes/auth"));

app.use("/api/tasks", require("./src/routes/task"));

app.use("/api/docs", require("./src/utils/swagger.js"));

app.use(errorController);

app.listen(process.env.PORT, () => {
  console.log(`Listening on port ${process.env.PORT}`);
});
