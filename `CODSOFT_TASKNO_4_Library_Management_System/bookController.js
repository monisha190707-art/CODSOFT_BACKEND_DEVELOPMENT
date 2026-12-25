const Book = require("../models/Book");
const Loan = require("../models/Loan");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, paginatedResponse } = require("../utils/pagination");

exports.create = asyncHandler(async (req, res) => {
  const Author = require("../models/Author");
  if (!(await Author.exists({ _id: req.body.author }))) {
    return res.status(400).json({ success: false, message: "The specified author does not exist." });
  }
  const payload = { ...req.body };
  if (payload.availableCopies === undefined) payload.availableCopies = payload.totalCopies || 1;
  if (payload.availableCopies > (payload.totalCopies || 1)) {
    return res.status(400).json({ success: false, message: "Available copies cannot exceed total copies." });
  }
  const book = await Book.create(payload);
  res.status(201).json({ success: true, message: "Book added to catalogue.", data: book });
});

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.q) filter.$text = { $search: req.query.q };
  if (req.query.category) filter.category = new RegExp(escapeRegex(req.query.category), "i");
  if (req.query.available === "true") filter.availableCopies = { $gt: 0 };
  if (req.query.available === "false") filter.availableCopies = 0;
  const [items, total] = await Promise.all([
    Book.find(filter).populate("author", "name").sort({ title: 1 }).skip(skip).limit(limit),
    Book.countDocuments(filter)
  ]);
  res.status(200).json({ success: true, ...paginatedResponse(items, total, page, limit) });
});

exports.get = asyncHandler(async (req, res) => {
  const item = await Book.findById(req.params.id).populate("author", "name biography");
  if (!item) return res.status(404).json({ success: false, message: "Book not found." });
  res.json({ success: true, data: item });
});

exports.update = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ success: false, message: "Book not found." });
  const activeLoans = await Loan.countDocuments({ book: book._id, status: "issued" });
  const nextTotal = req.body.totalCopies ?? book.totalCopies;
  if (nextTotal < activeLoans) {
    return res.status(409).json({ success: false, message: `Total copies cannot be lower than currently issued copies (${activeLoans}).` });
  }
  if (req.body.author) {
    const Author = require("../models/Author");
    if (!(await Author.exists({ _id: req.body.author }))) {
      return res.status(400).json({ success: false, message: "The specified author does not exist." });
    }
  }
  Object.assign(book, req.body);
  if (req.body.totalCopies !== undefined && req.body.availableCopies === undefined) {
    const currentlyIssued = book.totalCopies - book.availableCopies;
    book.availableCopies = Math.max(0, book.totalCopies - currentlyIssued);
  }
  if (book.availableCopies > book.totalCopies) {
    return res.status(400).json({ success: false, message: "Available copies cannot exceed total copies." });
  }
  await book.save();
  res.json({ success: true, message: "Book updated.", data: book });
});

exports.remove = asyncHandler(async (req, res) => {
  const activeLoan = await Loan.exists({ book: req.params.id, status: "issued" });
  if (activeLoan) return res.status(409).json({ success: false, message: "Cannot delete a book while copies are issued." });
  const item = await Book.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Book not found." });
  res.json({ success: true, message: "Book deleted." });
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
