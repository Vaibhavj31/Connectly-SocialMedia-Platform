
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get Notifications
router.get("/", authMiddleware, async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT
        n.id,
        n.type,
        n.message,
        n.is_read,
        n.post_id,
        n.created_at,
        u.username,
        u.full_name,
        u.profile_image
       FROM notifications n
       JOIN users u ON n.sender_id = u.id
       WHERE n.recipient_id = ?
       ORDER BY n.created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error("Get Notifications Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to load notifications."
    });
  }
});

// Mark One Notification as Read
router.put("/:id/read", authMiddleware, async (req, res) => {
  try {
    const [result] = await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE id = ? AND recipient_id = ?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found."
      });
    }

    res.json({
      success: true,
      message: "Notification marked as read."
    });
  } catch (error) {
    console.error("Mark Notification Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update notification."
    });
  }
});

// Mark All Notifications as Read
router.put("/read-all", authMiddleware, async (req, res) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE recipient_id = ?",
      [req.user.id]
    );

    res.json({
      success: true,
      message: "All notifications marked as read."
    });
  } catch (error) {
    console.error("Mark All Notifications Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to update notifications."
    });
  }
});

export default router;
