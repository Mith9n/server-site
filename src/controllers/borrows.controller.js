"use strict";

const { ObjectId } = require("mongodb");
const { books, borrows } = require("../db/mongo");
const ApiError = require("../utils/ApiError");
const { serializeBorrow } = require("../utils/serialize");
const env = require("../config/env");

function parseId(id, message) {
  if (!ObjectId.isValid(id)) throw new ApiError(404, message);
  return new ObjectId(id);
}

function dueDateFrom(now) {
  const due = new Date(now);
  due.setDate(due.getDate() + env.borrowDays);
  return due;
}

async function listBorrows(req, res) {
  const documents = await borrows()
    .find({ userId: req.user.id })
    .sort({ borrowDate: -1 })
    .toArray();

  res.json({ borrows: documents.map(serializeBorrow), total: documents.length });
}

async function createBorrow(req, res) {
  const bookId = String(req.body?.bookId ?? "").trim();
  if (!bookId) throw new ApiError(422, "Book id is required.", { bookId: "Book id is required." });

  const objectId = parseId(bookId, "That book could not be found.");
  const book = await books().findOne({ _id: objectId });
  if (!book) throw new ApiError(404, "That book could not be found.");
  if (book.availableCopies < 1) {
    throw new ApiError(409, "Not available — every copy of this book is currently borrowed.");
  }

  const now = new Date();
  const borrow = {
    bookId,
    bookTitle: book.title,
    bookImage: book.image,
    userId: req.user.id,
    userEmail: req.user.email,
    userName: req.user.name,
    borrowDate: now,
    returnDate: dueDateFrom(now),
    createdAt: now,
  };

  let insertedId;
  try {
    // The unique { userId, bookId } index prevents borrowing the same book twice.
    const result = await borrows().insertOne(borrow);
    insertedId = result.insertedId;
  } catch (error) {
    if (error?.code === 11000) {
      throw new ApiError(409, "You have already borrowed this book. Return it before borrowing again.");
    }
    throw error;
  }

  const claimed = await books().updateOne(
    { _id: objectId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 }, $set: { updatedAt: now } }
  );

  if (claimed.modifiedCount === 0) {
    await borrows().deleteOne({ _id: insertedId });
    throw new ApiError(409, "Not available — every copy of this book is currently borrowed.");
  }

  res.status(201).json({ borrow: serializeBorrow({ ...borrow, _id: insertedId }) });
}

async function returnBorrow(req, res) {
  const id = parseId(req.params.id, "That borrow could not be found.");

  // Claim the loan first: two concurrent returns can never both put a copy back.
  const borrow = await borrows().findOneAndDelete({ _id: id, userId: req.user.id });

  if (!borrow) throw new ApiError(404, "That borrow could not be found.");

  if (ObjectId.isValid(borrow.bookId)) {
    try {
      await books().updateOne(
        { _id: new ObjectId(borrow.bookId) },
        [
          {
            $set: {
              availableCopies: {
                $min: [{ $add: ["$availableCopies", 1] }, "$totalCopies"],
              },
              updatedAt: new Date(),
            },
          },
        ]
      );
    } catch (error) {
      // Put the loan back so the reader can retry instead of losing the copy.
      try {
        await borrows().insertOne(borrow);
      } catch {
        console.error("[bookclub] could not restore borrow after a failed return", borrow._id);
      }
      throw error;
    }
  }

  res.json({ message: "Book returned successfully.", id: String(id) });
}

module.exports = { listBorrows, createBorrow, returnBorrow };
