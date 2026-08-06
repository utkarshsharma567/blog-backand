const { response } = require("../app");
const Blog = require("../models/blog.model");
const uploadImage = require("../services/imagekitService");

const allBlogs = async (req, resp) => {
  try {
    const blogs = await Blog.find({}).populate("user").sort({ createdAt: -1 });

    resp.status(200).json({
      message: "All blogs fetched successfully",
      blogs,
    });
  } catch (error) {
    console.log(error);

    resp.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const createBlog = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    let imageUrl = "";

    if (req.file) {
      imageUrl = await uploadImage(req.file);
    }

    const blog = await Blog.create({
      title,
      description,
      image: imageUrl,
      user: req.user._id,
    });

    return res.status(201).json({
      message: "Blog created successfully",

      blog,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const deleteBlog = async (req, res) => {
  try {
    // Blog ko id se find kar rahe hain
    const blog = await Blog.findById(req.params.id);

    // Agar blog nahi mila
    if (!blog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    // Check kar rahe hain ki blog ka owner wahi user hai ya nahi
    if (blog.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not authorized to delete this blog",
      });
    }

    // Agar owner hai to delete karo
    await Blog.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

const getSingleBlog = async (req, res) => {
  try {
    // hai. User ki details lane ke liye MongoDB ka populate() use karo.
    const singleBlog = await Blog.findById(req.params.id)
      .populate("user", "name email image");

    if (!singleBlog) {
      return res.status(404).json({
        message: "Blog not found",
      });
    }

    return res.status(200).json({
      message: "Blog found successfully",
      blog: {
        user: singleBlog.user,
        title: singleBlog.title,
        description: singleBlog.description,
        image: singleBlog.image,
        createdAt: singleBlog.createdAt,
        updatedAt: singleBlog.updatedAt,
      },
    });

  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const generateAIBlog = async (req, res) => {
  try {
    const { topic, tone, length, keywords } = req.body;

    if (!topic || !tone || !length) {
      return res.status(400).json({
        message: "Topic, tone, and length are required",
      });
    }

    const grokApiKey = process.env.GROK_API_KEY;
    if (!grokApiKey || grokApiKey === "xai-placeholder-key-replace-me") {
      return res.status(500).json({
        message: "Grok API key is not configured on the server",
      });
    }

    let apiUrl = "https://api.x.ai/v1/chat/completions";
    let modelName = process.env.GROK_MODEL || "grok-2-1212";

    if (grokApiKey.startsWith("gsk_")) {
      apiUrl = "https://api.groq.com/openai/v1/chat/completions";
      modelName = process.env.GROK_MODEL === "grok-2-1212" ? "llama-3.3-70b-versatile" : (process.env.GROK_MODEL || "llama-3.3-70b-versatile");
    }

    const prompt = `You are a professional blog writer. Generate a comprehensive blog post based on the following instructions:
- Topic: ${topic}
- Tone: ${tone}
- Length: ${length} (if 'Short' generate around 500 words, if 'Medium' around 1000 words, if 'Long' around 1500 words)
- Focus Keywords: ${keywords || "general, blog"}

You must return your response as a valid, single JSON object. Do not include any markdown wrapper around the JSON (like \`\`\`json ... \`\`\`), just return the raw JSON string itself. The JSON object must contain the following keys exactly:
{
  "title": "A catchy, SEO-friendly title",
  "content": "The complete blog post content in standard Markdown. Use appropriate headings (e.g. ##, ###), lists, bold text, and formatting based on the requested length. Avoid HTML tags, use standard markdown.",
  "headings": ["An array of the main headings used in the content"],
  "summary": "A brief summary of the blog post (1-2 sentences)",
  "seoKeywords": ["An array of 4-6 relevant SEO keywords"],
  "metaDescription": "An SEO-friendly meta description under 160 characters",
  "tags": ["An array of 3-5 tags for categorizing this blog post"]
}

Ensure the content is engaging, high quality, and fully matches the requested tone and length. Make sure the JSON is perfectly formatted and syntax-valid.`;

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${grokApiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that outputs only valid JSON conforming to the requested schema. You must output a raw JSON object and nothing else.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Grok API Error Response:", errorText);
      return res.status(response.status).json({
        message: `Grok API error: ${response.statusText}`,
        error: errorText,
      });
    }

    const data = await response.json();
    let textResponse = data.choices[0].message.content.trim();

    // Strip markdown JSON block if present
    if (textResponse.startsWith("```json")) {
      textResponse = textResponse.substring(7);
    }
    if (textResponse.startsWith("```")) {
      textResponse = textResponse.substring(3);
    }
    if (textResponse.endsWith("```")) {
      textResponse = textResponse.substring(0, textResponse.length - 3);
    }
    textResponse = textResponse.trim();

    let parsedBlog;
    try {
      parsedBlog = JSON.parse(textResponse);
    } catch (parseError) {
      console.error("Failed to parse JSON response from Grok:", textResponse);
      return res.status(500).json({
        message: "Failed to parse the AI-generated blog content. Please try again.",
        error: parseError.message,
      });
    }

    return res.status(200).json({
      message: "AI Blog generated successfully",
      blog: parsedBlog,
    });
  } catch (error) {
    console.error("Error generating AI blog:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = {
  allBlogs,
  createBlog,
  deleteBlog,
  getSingleBlog,
  generateAIBlog,
};
