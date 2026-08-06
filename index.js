require("dotenv").config();

const app = require("./src/app");

const port = process.env.PORT || 3000;


console.log(process.cwd());
console.log(process.env.MONGO_URI);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});