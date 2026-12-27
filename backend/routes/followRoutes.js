
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Follow or Unfollow User
router.post("/:id", authMiddleware, async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    const currentUserId = Number(req.user.id);

    if (!Number.isInteger(targetId) || targetId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID."
      });
    }

    if (targetId === currentUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself."
      });
    }

    const [users] = await db.query(
      "SELECT id FROM users WHERE id = ?",
      [targetId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const [existingFollow] = await db.query(
      "SELECT id FROM followers WHERE follower_id = ? AND following_id = ?",
      [currentUserId, targetId]
    );

    if (existingFollow.length > 0) {
      await db.query(
        "DELETE FROM followers WHERE follower_id = ? AND following_id = ?",
        [currentUserId, targetId]
      );

      return res.json({
        success: true,
        message: "User unfollowed successfully.",
        is_following: false
      });
    }

    await db.query(
      "INSERT INTO followers (follower_id, following_id) VALUES (?, ?)",
      [currentUserId, targetId]
    );

    // Create Follow Notification
    const [sender] = await db.query(
      "SELECT full_name FROM users WHERE id = ?",
      [currentUserId]
    );

    await db.query(
      `INSERT INTO notifications
      (recipient_id, sender_id, type, message)
      VALUES (?, ?, 'follow', ?)`,
      [
        targetId,
        currentUserId,
        `${sender[0].full_name} started following you.`
      ]
    );

    res.json({
      success: true,
      message: "User followed successfully.",
      is_following: true
    });

  } catch (error) {
    console.error("Follow Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to process follow request."
    });
  }
});

// Get Followers and Following Counts
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const targetId = Number(req.params.id);

    const [users] = await db.query(
      "SELECT id FROM users WHERE id = ?",
      [targetId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const [[followers]] = await db.query(
      "SELECT COUNT(*) AS count FROM followers WHERE following_id = ?",
      [targetId]
    );

    const [[following]] = await db.query(
      "SELECT COUNT(*) AS count FROM followers WHERE follower_id = ?",
      [targetId]
    );

    const [[status]] = await db.query(
      "SELECT COUNT(*) AS count FROM followers WHERE follower_id = ? AND following_id = ?",
      [req.user.id, targetId]
    );

    res.json({
      success: true,
      followers: followers.count,
      following: following.count,
      is_following: status.count > 0
    });

  } catch (error) {
    console.error("Follow Stats Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to fetch follow details."
    });
  }
});

export default router;
