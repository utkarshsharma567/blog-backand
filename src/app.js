const express = require("express");
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");
const router = require("./routes/user.route");
const blogRouter = require("./routes/blog.route");
const connectDB = require("./config/db");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
require("dotenv").config();

const port = process.env.PORT || 3000;

//db connection
connectDB();

//middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://blog-frontened-three.vercel.app",
      "https://blog-frontened-kohl.vercel.app",
    ],
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// exaple route
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Application routes
app.use("/api/users", router); //users routes
app.use("/api/blogs", blogRouter); //blogs routes

module.exports = app;
