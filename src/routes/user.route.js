const express = require("express");
const router = express.Router();
const { logout } = require("../controllers/user.controller");

const { register, login } = require("../controllers/user.controller");
const upload = require("../middlewares/uploads");
const isAuthenticated = require("../middlewares/userAuth");

router.post("/register", upload.single("image"), register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", isAuthenticated, (req, res) => {
  res.json({
    loggedIn: true,
    user: req.user,
  });
});
module.exports = router;
