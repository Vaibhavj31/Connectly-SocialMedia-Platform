
import express from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    cb(null, randomUUID() + path.extname(file.originalname).toLowerCase());
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed."));
  }
});

// Create Post
router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { caption } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image."
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const [result] = await db.query(
      "INSERT INTO posts (user_id, caption, image_url) VALUES (?, ?, ?)",
      [req.user.id, caption || "", imageUrl]
    );

    res.status(201).json({
      success: true,
      message: "Post created successfully!",
      postId: result.insertId,
      image_url: imageUrl
    });
  } catch (error) {
    console.error("Create Post Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to create post."
    });
  }
});

// Get All Posts
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [posts] = await db.query(
      `SELECT p.id, p.user_id, p.caption, p.image_url, p.created_at,
        u.username, u.full_name, u.profile_image,
        (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
        (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count,
        EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = ?) AS is_liked
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC`,
      [req.user.id]
    );

    res.json({ success: true, count: posts.length, posts });
  } catch (error) {
    console.error("Get Posts Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch posts."
    });
  }
});

// Like or Unlike Post
router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    const postId = req.params.id;

    const [posts] = await db.query(
      "SELECT id, user_id FROM posts WHERE id = ?",
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found."
      });
    }

    const postOwnerId = posts[0].user_id;

    const [existingLike] = await db.query(
      "SELECT id FROM likes WHERE user_id = ? AND post_id = ?",
      [req.user.id, postId]
    );

    if (existingLike.length > 0) {
      await db.query(
        "DELETE FROM likes WHERE user_id = ? AND post_id = ?",
        [req.user.id, postId]
      );

      return res.json({
        success: true,
        message: "Post unliked successfully.",
        is_liked: false
      });
    }

    await db.query(
      "INSERT INTO likes (user_id, post_id) VALUES (?, ?)",
      [req.user.id, postId]
    );

    // Create Like Notification
    if (Number(postOwnerId) !== Number(req.user.id)) {
      const [sender] = await db.query(
        "SELECT full_name FROM users WHERE id = ?",
        [req.user.id]
      );

      await db.query(
        `INSERT INTO notifications
        (recipient_id, sender_id, post_id, type, message)
        VALUES (?, ?, ?, 'like', ?)`,
        [
          postOwnerId,
          req.user.id,
          postId,
          `${sender[0].full_name} liked your post.`
        ]
      );
    }

    res.json({
      success: true,
      message: "Post liked successfully.",
      is_liked: true
    });
  } catch (error) {
    console.error("Like Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to process like."
    });
  }
});

// Get Comments
router.get("/:id/comments", authMiddleware, async (req, res) => {
  try {
    const postId = req.params.id;

    const [posts] = await db.query(
      "SELECT id FROM posts WHERE id = ?",
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found."
      });
    }

    const [comments] = await db.query(
      `SELECT c.id, c.comment_text, c.created_at,
        u.id AS user_id, u.username, u.full_name, u.profile_image
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ?
       ORDER BY c.created_at ASC`,
      [postId]
    );

    res.json({
      success: true,
      count: comments.length,
      comments
    });
  } catch (error) {
    console.error("Get Comments Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch comments."
    });
  }
});

// Add Comment
router.post("/:id/comments", authMiddleware, async (req, res) => {
  try {
    const postId = req.params.id;
    const { comment_text } = req.body;

    if (!comment_text || !comment_text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty."
      });
    }

    const [posts] = await db.query(
      "SELECT id, user_id FROM posts WHERE id = ?",
      [postId]
    );

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Post not found."
      });
    }

    const postOwnerId = posts[0].user_id;

    const [result] = await db.query(
      "INSERT INTO comments (user_id, post_id, comment_text) VALUES (?, ?, ?)",
      [req.user.id, postId, comment_text.trim()]
    );

    // Create Comment Notification
    if (Number(postOwnerId) !== Number(req.user.id)) {
      const [sender] = await db.query(
        "SELECT full_name FROM users WHERE id = ?",
        [req.user.id]
      );

      await db.query(
        `INSERT INTO notifications
        (recipient_id, sender_id, post_id, type, message)
        VALUES (?, ?, ?, 'comment', ?)`,
        [
          postOwnerId,
          req.user.id,
          postId,
          `${sender[0].full_name} commented on your post.`
        ]
      );
    }

    res.status(201).json({
      success: true,
      message: "Comment added successfully!",
      commentId: result.insertId
    });
  } catch (error) {
    console.error("Comment Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to add comment."
    });
  }
});

export default router;
