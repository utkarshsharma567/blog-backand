const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

// Ye middleware protected routes ko secure karta hai
// Agar user login hai aur valid token hai tabhi aage jaane deta hai
const isAuthenticated = async (req, res, next) => {
  try {

    // Browser ke cookies se token nikal rahe hain
    const token = req.cookies.token;


    // Agar token nahi mila matlab user login nahi hai
    if (!token) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }


    // JWT token ko verify kar rahe hain
    // Check hoga ki token asli hai ya nahi
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );


    // Token ke andar userId hota hai
    // Us userId se database me user find kar rahe hain
    // Password ko response me nahi bhejna isliye select("-password")
    const user = await User.findById(decoded.userId)
      .select("-password");


    // Agar user database me nahi mila
    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }


    // User ki information request ke andar store kar rahe hain
    // Ab is route ke controller me req.user se user access kar sakte hain
    req.user = user;


    // Sab kuch sahi hai to next middleware/controller par jao
    next();


  } catch(error) {

    // Agar token invalid hai ya expire ho gaya hai
    console.log(error);

    return res.status(401).json({
      message:"Invalid token"
    });

  }
};


module.exports = isAuthenticated;