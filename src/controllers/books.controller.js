"use strict";

const { ObjectId } = require("mongodb");
const { books, borrows } = require("../db/mongo");
const ApiError = require("../utils/ApiError");
const { validateBookPayload } = require("../utils/validation");
const { serializeBook } = require("../utils/serialize");

const MAX_PAGE_SIZE = 100;
const MAX_OFFSET = 100000;

function parseBookId(id) {
  if (!ObjectId.isValid(id)) {
    throw new ApiError(404, "That book could not be found.");
  }
  return new ObjectId(id);
}

function readInteger(value, fallback, min, max) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

async function listBooks(req, res) {
  const limit = readInteger(req.query.limit, 60, 1, MAX_PAGE_SIZE);
  const offset = readInteger(req.query.offset, 0, 0, MAX_OFFSET);

  const collection = books();
  const [documents, total] = await Promise.all([
    collection.find({}).sort({ createdAt: -1 }).skip(offset).limit(limit).toArray(),
    collection.countDocuments({}),
  ]);

  res.json({
    books: documents.map(serializeBook),
    total,
    limit,
    offset,
    hasMore: offset + documents.length < total,
  });
}

async function getBook(req, res) {
  const id = parseBookId(req.params.id);
  const book = await books().findOne({ _id: id });

  if (!book) throw new ApiError(404, "That book could not be found.");

  res.json({ book: serializeBook(book) });
}

async function createBook(req, res) {
  const { values, errors } = validateBookPayload(req.body);
  if (Object.keys(errors).length > 0) {
    throw new ApiError(422, "Please fix the highlighted fields.", errors);
  }

  const now = new Date();
  const document = {
    ...values,
    availableCopies: values.totalCopies,
    addedBy: {
      userId: req.user.id,
      name: req.user.name,
      email: req.user.email,
    },
    createdAt: now,
    updatedAt: now,
  };

  const result = await books().insertOne(document);

  res.status(201).json({ book: serializeBook({ ...document, _id: result.insertedId }) });
}

async function updateBook(req, res) {
  const id = parseBookId(req.params.id);
  const existing = await books().findOne({ _id: id });

  if (!existing) throw new ApiError(404, "That book could not be found.");
  if (existing.addedBy?.userId !== req.user.id) {
    throw new ApiError(403, "You can only edit books that you added.");
  }

  const { values, errors } = validateBookPayload(req.body, { partial: true });
  if (Object.keys(errors).length > 0) {
    throw new ApiError(422, "Please fix the highlighted fields.", errors);
  }

  const set = { ...values, updatedAt: new Date() };
  const update = { $set: set };

  if (values.totalCopies !== undefined) {
    const borrowedCount = Math.max(existing.totalCopies - existing.availableCopies, 0);
    if (values.totalCopies < borrowedCount) {
      throw new ApiError(
        422,
        `At least ${borrowedCount} ${borrowedCount === 1 ? "copy is" : "copies are"} currently borrowed.`,
        { totalCopies: `Total copies cannot be less than ${borrowedCount}.` }
      );
    }

    // Move both counters by the same delta so a concurrent borrow is not overwritten.
    delete set.totalCopies;
    const delta = values.totalCopies - existing.totalCopies;
    if (delta !== 0) {
      update.$inc = { totalCopies: delta, availableCopies: delta };
    }
  }

  await books().updateOne({ _id: id }, update);

  if (values.totalCopies !== undefined) {
    // Keep availableCopies inside 0..totalCopies even if a borrow landed in between.
    await books().updateOne({ _id: id }, [
      {
        $set: {
          availableCopies: { $max: [{ $min: ["$availableCopies", "$totalCopies"] }, 0] },
        },
      },
    ]);
  }

  const updated = await books().findOne({ _id: id });

  res.json({ book: serializeBook(updated) });
}

async function deleteBook(req, res) {
  const id = parseBookId(req.params.id);
  const existing = await books().findOne({ _id: id });

  if (!existing) throw new ApiError(404, "That book could not be found.");
  if (existing.addedBy?.userId !== req.user.id) {
    throw new ApiError(403, "You can only delete books that you added.");
  }

  // Remove the loans first and put them back if the book delete fails, so a
  // half-finished delete never leaves borrow rows pointing at a missing book.
  const loans = await borrows().find({ bookId: String(id) }).toArray();
  await borrows().deleteMany({ bookId: String(id) });

  try {
    const removed = await books().deleteOne({ _id: id });
    if (removed.deletedCount === 0) {
      throw new ApiError(404, "That book could not be found.");
    }
  } catch (error) {
    if (loans.length > 0) {
      await borrows().insertMany(loans).catch((restoreError) => {
        console.error(
          `[bookclub] could not restore ${loans.length} borrow(s) after a failed delete of ${id}:`,
          restoreError.message
        );
      });
    }
    throw error;
  }

  res.json({ message: "Book deleted successfully.", id: String(id) });
}

module.exports = {
  listBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
};
