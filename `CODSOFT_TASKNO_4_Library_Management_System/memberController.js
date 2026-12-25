const Member = require("../models/Member");
const Loan = require("../models/Loan");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, paginatedResponse } = require("../utils/pagination");

exports.create = asyncHandler(async (req, res) => {
  const item = await Member.create(req.body);
  res.status(201).json({ success: true, message: "Member registered.", data: item });
});

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.q) filter.$text = { $search: req.query.q };
  if (req.query.active !== undefined) filter.active = req.query.active === "true";
  const [items, total] = await Promise.all([
    Member.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Member.countDocuments(filter)
  ]);
  res.json({ success: true, ...paginatedResponse(items, total, page, limit) });
});

exports.get = asyncHandler(async (req, res) => {
  const item = await Member.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Member not found." });
  const history = await Loan.find({ member: item._id }).populate("book", "title isbn").sort({ issuedAt: -1 });
  res.json({ success: true, data: item, borrowingHistory: history });
});

exports.update = asyncHandler(async (req, res) => {
  const item = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ success: false, message: "Member not found." });
  res.json({ success: true, message: "Member updated.", data: item });
});

exports.remove = asyncHandler(async (req, res) => {
  if (await Loan.exists({ member: req.params.id, status: "issued" })) {
    return res.status(409).json({ success: false, message: "Cannot delete a member with books currently issued." });
  }
  const item = await Member.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Member not found." });
  res.json({ success: true, message: "Member deleted." });
});
