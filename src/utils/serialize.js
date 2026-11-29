"use strict";

function serializeBook(doc) {
  if (!doc) return null;

  return {
    id: String(doc._id),
    title: doc.title,
    author: doc.author,
    category: doc.category,
    image: doc.image,
    // Books added before this flag existed keep the title off the built-in
    // artwork covers (which already print it) and on uploaded covers.
    showTitleOnCover:
      typeof doc.showTitleOnCover === "boolean"
        ? doc.showTitleOnCover
        : !String(doc.image ?? "").startsWith("/covers/"),
    description: doc.description,
    totalCopies: doc.totalCopies,
    availableCopies: doc.availableCopies,
    // The owner's email stays private: only the id and display name are public.
    addedBy: {
      userId: doc.addedBy?.userId ?? "",
      name: doc.addedBy?.name ?? "",
    },
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
}

function serializeBorrow(doc) {
  if (!doc) return null;

  return {
    id: String(doc._id),
    bookId: doc.bookId,
    bookTitle: doc.bookTitle,
    bookImage: doc.bookImage,
    userEmail: doc.userEmail,
    userName: doc.userName,
    borrowDate: doc.borrowDate instanceof Date ? doc.borrowDate.toISOString() : doc.borrowDate,
    returnDate: doc.returnDate instanceof Date ? doc.returnDate.toISOString() : doc.returnDate,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : doc.createdAt,
  };
}

module.exports = { serializeBook, serializeBorrow };
