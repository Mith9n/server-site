"use strict";

const express = require("express");
const controller = require("../controllers/borrows.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, controller.listBorrows);
router.post("/", requireAuth, controller.createBorrow);
router.delete("/:id", requireAuth, controller.returnBorrow);

module.exports = router;
