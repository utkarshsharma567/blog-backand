const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
   user: {//yaha sai hum user ka information le rahe hai blog model mai taki hum ye pata kar sake ki ye blog kis user ne banaya hai
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);
const Blog = mongoose.model("Blog", blogSchema);
module.exports = Blog;
