const Author = require("../models/Author");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, paginatedResponse } = require("../utils/pagination");

exports.create = asyncHandler(async (req, res) => {
  const author = await Author.create(req.body);
  res.status(201).json({ success: true, message: "Author created successfully.", data: author });
});

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = req.query.q ? { $text: { $search: req.query.q } } : {};
  const [items, total] = await Promise.all([
    Author.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Author.countDocuments(filter)
  ]);
  res.status(200).json({ success: true, ...paginatedResponse(items, total, page, limit) });
});

exports.get = asyncHandler(async (req, res) => {
  const item = await Author.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Author not found." });
  res.json({ success: true, data: item });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await Author.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Author not found." });
  res.json({ success: true, message: "Author updated.", data: item });
});

exports.remove = asyncHandler(async (req, res) => {
  const Book = require("../models/Book");
  if (await Book.exists({ author: req.params.id })) {
    return res.status(409).json({ success: false, message: "Cannot delete an author who has books in the catalogue." });
  }
  const item = await Author.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Author not found." });
  res.json({ success: true, message: "Author deleted." });
});
