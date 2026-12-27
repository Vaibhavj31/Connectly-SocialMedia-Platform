
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

const router = express.Router();

// Profile Image Upload Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, randomUUID() + extension);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  }
});

// Discover Other Users
router.get("/discover", authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT
        u.id,
        u.username,
        u.full_name,
        u.bio,
        u.profile_image,
        (SELECT COUNT(*) FROM followers f
         WHERE f.following_id = u.id) AS followers_count,
        EXISTS(
          SELECT 1 FROM followers f
          WHERE f.follower_id = ? AND f.following_id = u.id
        ) AS is_following
       FROM users u
       WHERE u.id != ?
       ORDER BY u.created_at DESC
       LIMIT 20`,
      [req.user.id, req.user.id]
    );

    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error("Discover Users Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to discover users."
    });
  }
});

// Get Logged-in User Profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, username, full_name, email, bio, profile_image, created_at FROM users WHERE id = ?",
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    res.json({
      success: true,
      user: users[0]
    });
  } catch (error) {
    console.error("Profile Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile."
    });
  }
});

// Update Logged-in User Profile
router.put("/me", authMiddleware, async (req, res) => {
  try {
    const { full_name, bio } = req.body;

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Full name is required."
      });
    }

    await db.query(
      "UPDATE users SET full_name = ?, bio = ? WHERE id = ?",
      [full_name.trim(), bio || "", req.user.id]
    );

    res.json({
      success: true,
      message: "Profile updated successfully."
    });
  } catch (error) {
    console.error("Profile Update Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update profile."
    });
  }
});

// Upload Profile Picture
router.put(
  "/me/photo",
  authMiddleware,
  (req, res, next) => {
    upload.single("profileImage")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message.includes("File too large")
            ? "Image size must be less than 5 MB."
            : error.message
        });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a profile picture."
        });
      }

      const imagePath = `/uploads/${req.file.filename}`;

      await db.query(
        "UPDATE users SET profile_image = ? WHERE id = ?",
        [imagePath, req.user.id]
      );

      res.json({
        success: true,
        message: "Profile picture updated successfully.",
        profile_image: imagePath
      });
    } catch (error) {
      console.error("Profile Picture Error:", error.message);
      res.status(500).json({
        success: false,
        message: "Unable to update profile picture."
      });
    }
  }
);

export default router;
