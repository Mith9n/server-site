"use strict";

const env = require("../config/env");

const CATEGORIES = ["Fiction", "Science", "History", "Kids", "Others"];

/**
 * Covers are either a file served by the client (`/covers/…`) or a hosted https
 * image. Plain http, `data:` and protocol-relative URLs are rejected so the
 * shelf cannot be pointed at mixed content or inline payloads.
 */
function isImageLocation(value) {
  if (value.startsWith("/")) {
    return !value.startsWith("//") && !/\s/.test(value);
  }

  if (!/^https:\/\/\S+$/i.test(value)) return false;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Validates the payload used by both add-book and edit-book.
 * Returns the normalised values plus a field -> message map.
 */
function validateBookPayload(body, { partial = false } = {}) {
  const input = body && typeof body === "object" ? body : {};
  const errors = {};
  const values = {};

  const has = (field) => Object.prototype.hasOwnProperty.call(input, field);
  const shouldCheck = (field) => !partial || has(field);

  if (shouldCheck("title")) {
    const title = cleanText(input.title);
    if (!title) errors.title = "Book title is required.";
    else if (title.length < 2) errors.title = "Book title must be at least 2 characters.";
    else if (title.length > 120) errors.title = "Book title must be 120 characters or fewer.";
    else values.title = title;
  }

  if (shouldCheck("author")) {
    const author = cleanText(input.author);
    if (!author) errors.author = "Author name is required.";
    else if (author.length < 2) errors.author = "Author name must be at least 2 characters.";
    else if (author.length > 80) errors.author = "Author name must be 80 characters or fewer.";
    else values.author = author;
  }

  if (shouldCheck("category")) {
    const category = cleanText(input.category);
    if (!category) errors.category = "Please choose a category.";
    else if (!CATEGORIES.includes(category)) {
      errors.category = `Category must be one of: ${CATEGORIES.join(", ")}.`;
    } else values.category = category;
  }

  if (shouldCheck("image")) {
    const image = cleanText(input.image);
    if (!image) errors.image = "Book image is required.";
    else if (image.length > 2048) errors.image = "Image URL is too long.";
    else if (!isImageLocation(image)) {
      errors.image = "Use an https:// image URL or a path that starts with /.";
    } else values.image = image;
  }

  if (has("showTitleOnCover")) {
    if (typeof input.showTitleOnCover !== "boolean") {
      errors.showTitleOnCover = "Choose whether the title is printed on the cover.";
    } else {
      values.showTitleOnCover = input.showTitleOnCover;
    }
  }

  if (shouldCheck("description")) {
    const description = cleanText(input.description);
    if (!description) errors.description = "A short description is required.";
    else if (description.length < 10) {
      errors.description = "Description must be at least 10 characters.";
    } else if (description.length > 1000) {
      errors.description = "Description must be 1000 characters or fewer.";
    } else values.description = description;
  }

  if (shouldCheck("totalCopies")) {
    const raw = input.totalCopies;
    const total = Number(raw);
    if (raw === "" || raw === null || raw === undefined) {
      errors.totalCopies = "Total copies is required.";
    } else if (!Number.isInteger(total) || total < 1) {
      errors.totalCopies = "Total copies must be a whole number of at least 1.";
    } else if (total > env.maxCopies) {
      errors.totalCopies = `Total copies cannot exceed ${env.maxCopies}.`;
    } else values.totalCopies = total;
  }

  if (partial && Object.keys(values).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "Provide at least one field to update.";
  }

  return { values, errors };
}

module.exports = { CATEGORIES, validateBookPayload };
