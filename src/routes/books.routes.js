"use strict";

const express = require("express");
const controller = require("../controllers/books.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", controller.listBooks);
router.get("/:id", controller.getBook);
router.post("/", requireAuth, controller.createBook);
router.patch("/:id", requireAuth, controller.updateBook);
router.delete("/:id", requireAuth, controller.deleteBook);

module.exports = router;
