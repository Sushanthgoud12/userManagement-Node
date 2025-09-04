const express = require("express");
const { v4: uuidv4 } = require("uuid");
const db = require("../db");
const { validateName, validateMobile, validatePAN } = require("../utils/validators");
const router = express.Router();


// ✅ Create User
router.post("/create_user", (req, res) => {
  const { full_name, mob_num, pan_num, manager_id } = req.body;

  if (!full_name || !mob_num || !pan_num || !manager_id) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!validateName(full_name)) return res.status(400).json({ error: "Invalid full_name" });
  const validMob = validateMobile(mob_num);
  if (!validMob) return res.status(400).json({ error: "Invalid mob_num" });
  const validPAN = validatePAN(pan_num);
  if (!validPAN) return res.status(400).json({ error: "Invalid pan_num" });

  db.get("SELECT * FROM managers WHERE manager_id=? AND is_active=1", [manager_id], (err, manager) => {
    if (!manager) return res.status(400).json({ error: "Invalid manager_id" });

    const user_id = uuidv4();
    const now = new Date().toISOString();

    db.run(`INSERT INTO users (user_id, full_name, mob_num, pan_num, manager_id, created_at, updated_at, is_active) 
            VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [user_id, full_name, validMob, validPAN, manager_id, now, now],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "User created successfully", user_id });
      });
  });
});


// ✅ Get Users
router.post("/get_users", (req, res) => {
  const { user_id, mob_num, manager_id } = req.body || {};

  let query = "SELECT * FROM users WHERE is_active=1";
  let params = [];

  if (user_id) { query += " AND user_id=?"; params.push(user_id); }
  if (mob_num) { query += " AND mob_num=?"; params.push(mob_num); }
  if (manager_id) { query += " AND manager_id=?"; params.push(manager_id); }

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ users: rows || [] });
  });
});


// ✅ Delete User
router.post("/delete_user", (req, res) => {
  const { user_id, mob_num } = req.body;

  if (!user_id && !mob_num) return res.status(400).json({ error: "Provide user_id or mob_num" });

  db.run("DELETE FROM users WHERE user_id=? OR mob_num=?", [user_id, mob_num], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  });
});


// ✅ Update User
router.post("/update_user", (req, res) => {
  const { user_ids, update_data } = req.body;

  if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
    return res.status(400).json({ error: "Missing user_ids" });
  }

  let updates = [];
  let params = [];

  if (update_data.full_name && validateName(update_data.full_name)) {
    updates.push("full_name=?");
    params.push(update_data.full_name);
  }
  if (update_data.mob_num && validateMobile(update_data.mob_num)) {
    updates.push("mob_num=?");
    params.push(validateMobile(update_data.mob_num));
  }
  if (update_data.pan_num && validatePAN(update_data.pan_num)) {
    updates.push("pan_num=?");
    params.push(validatePAN(update_data.pan_num));
  }
  if (update_data.manager_id) {
    params.push(update_data.manager_id);
    updates.push("manager_id=?");
  }

  if (updates.length === 0) return res.status(400).json({ error: "No valid update fields" });

  const now = new Date().toISOString();
  updates.push("updated_at=?");
  params.push(now);

  user_ids.forEach((id) => {
    db.run(`UPDATE users SET ${updates.join(", ")} WHERE user_id=?`, [...params, id], function (err) {
      if (err) console.error(err.message);
    });
  });

  res.json({ message: "Users updated successfully" });
});

module.exports = router;
