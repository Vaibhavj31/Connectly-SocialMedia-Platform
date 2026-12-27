
import express from "express";
import db from "../config/db.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all conversations
router.get("/conversations", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [conversations] = await db.query(
      `SELECT
        u.id,
        u.username,
        u.full_name,
        u.profile_image,
        (SELECT message_text FROM messages
         WHERE (sender_id = u.id AND receiver_id = ?)
         OR (sender_id = ? AND receiver_id = u.id)
         ORDER BY created_at DESC, id DESC LIMIT 1) AS last_message,
        (SELECT created_at FROM messages
         WHERE (sender_id = u.id AND receiver_id = ?)
         OR (sender_id = ? AND receiver_id = u.id)
         ORDER BY created_at DESC, id DESC LIMIT 1) AS last_message_time,
        (SELECT COUNT(*) FROM messages
         WHERE sender_id = u.id AND receiver_id = ? AND is_read = FALSE) AS unread_count
       FROM users u
       WHERE u.id IN (
         SELECT sender_id FROM messages WHERE receiver_id = ?
         UNION
         SELECT receiver_id FROM messages WHERE sender_id = ?
       )
       ORDER BY last_message_time DESC`,
      [userId, userId, userId, userId, userId, userId, userId]
    );

    res.json({ success: true, conversations });
  } catch (error) {
    console.error("Conversations Error:", error);
    res.status(500).json({ success: false, message: "Unable to load conversations." });
  }
});

// Get messages with a particular user
router.get("/:userId", authMiddleware, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = Number(req.params.userId);

    if (!Number.isInteger(otherUserId) || otherUserId <= 0 || otherUserId === currentUserId) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    const [users] = await db.query("SELECT id FROM users WHERE id = ?", [otherUserId]);

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    await db.query(
      "UPDATE messages SET is_read = TRUE WHERE sender_id = ? AND receiver_id = ?",
      [otherUserId, currentUserId]
    );

    const [messages] = await db.query(
      `SELECT
        m.id,
        m.sender_id,
        m.receiver_id,
        m.message_text,
        m.is_read,
        m.created_at,
        u.username,
        u.full_name,
        u.profile_image
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE (m.sender_id = ? AND m.receiver_id = ?)
       OR (m.sender_id = ? AND m.receiver_id = ?)
       ORDER BY m.created_at ASC, m.id ASC`,
      [currentUserId, otherUserId, otherUserId, currentUserId]
    );

    res.json({ success: true, messages });
  } catch (error) {
    console.error("Messages Error:", error);
    res.status(500).json({ success: false, message: "Unable to load messages." });
  }
});

// Send a message
router.post("/:userId", authMiddleware, async (req, res) => {
  try {
    const senderId = req.user.id;
    const receiverId = Number(req.params.userId);
    const messageText = req.body.message_text?.trim();

    if (!Number.isInteger(receiverId) || receiverId <= 0 || receiverId === senderId) {
      return res.status(400).json({ success: false, message: "Invalid receiver ID." });
    }

    if (!messageText) {
      return res.status(400).json({ success: false, message: "Message cannot be empty." });
    }

    const [users] = await db.query(
      "SELECT id FROM users WHERE id = ?",
      [receiverId]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: "Receiver not found." });
    }

    const [result] = await db.query(
      "INSERT INTO messages (sender_id, receiver_id, message_text) VALUES (?, ?, ?)",
      [senderId, receiverId, messageText]
    );

    // Create message notification
    const [sender] = await db.query(
      "SELECT full_name FROM users WHERE id = ?",
      [senderId]
    );

    await db.query(
      `INSERT INTO notifications
       (recipient_id, sender_id, type, message)
       VALUES (?, ?, 'message', ?)`,
      [
        receiverId,
        senderId,
        `${sender[0].full_name} sent you a message.`
      ]
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      messageId: result.insertId
    });
  } catch (error) {
    console.error("Send Message Error:", error);
    res.status(500).json({ success: false, message: "Unable to send message." });
  }
});

export default router;
