const express = require('express');
const blogRouter = express.Router();
const upload = require('../middlewares/uploads');
const  isAuthenticated  = require('../middlewares/userAuth');
const { allBlogs, createBlog, deleteBlog,getSingleBlog, generateAIBlog } = require('../controllers/blog.controller');

blogRouter.post('/create',isAuthenticated,upload.single('image'),createBlog);
blogRouter.post('/generate-ai',isAuthenticated,generateAIBlog);
blogRouter.get('/all-blogs',allBlogs);
blogRouter.delete('/delete/:id',isAuthenticated,deleteBlog)
blogRouter.get('/blog/:id',isAuthenticated,getSingleBlog);



module.exports = blogRouter