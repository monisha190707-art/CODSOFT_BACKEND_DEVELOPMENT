const Book = require("../models/Book");
const Member = require("../models/Member");
const Loan = require("../models/Loan");
const asyncHandler = require("../utils/asyncHandler");

const loanPeriodDays = Number(process.env.LOAN_PERIOD_DAYS || 14);
const feePerDay = Number(process.env.LATE_FEE_PER_DAY || 2);

exports.issue = asyncHandler(async (req, res) => {
  const { bookId, memberId } = req.body;
  const [book, member] = await Promise.all([Book.findById(bookId), Member.findById(memberId)]);
  if (!book) return res.status(404).json({ success: false, message: "Book not found." });
  if (!member) return res.status(404).json({ success: false, message: "Member not found." });
  if (!member.active) return res.status(400).json({ success: false, message: "Inactive members cannot borrow books." });
  if (book.availableCopies < 1) return res.status(409).json({ success: false, message: "No copies are currently available." });
  if (await Loan.exists({ book: bookId, member: memberId, status: "issued" })) {
    return res.status(409).json({ success: false, message: "This member already has an active issue for this book." });
  }

  // Conditional decrement prevents issuing the final copy twice during concurrent requests.
  const updatedBook = await Book.findOneAndUpdate(
    { _id: bookId, availableCopies: { $gt: 0 } },
    { $inc: { availableCopies: -1 } },
    { new: true }
  );
  if (!updatedBook) return res.status(409).json({ success: false, message: "No copies are currently available." });

  try {
    const issuedAt = new Date();
    const dueAt = new Date(issuedAt);
    dueAt.setDate(dueAt.getDate() + loanPeriodDays);
    const loan = await Loan.create({ book: bookId, member: memberId, issuedAt, dueAt });
    return res.status(201).json({ success: true, message: "Book issued successfully.", data: loan });
  } catch (error) {
    await Book.updateOne({ _id: bookId }, { $inc: { availableCopies: 1 } });
    throw error;
  }
});

exports.returnBook = asyncHandler(async (req, res) => {
  const loan = await Loan.findOne({ _id: req.params.id, status: "issued" });
  if (!loan) return res.status(404).json({ success: false, message: "Active issue record not found." });

  const returnedAt = new Date();
  const lateDays = Math.max(0, Math.ceil((returnedAt - loan.dueAt) / (1000 * 60 * 60 * 24)));
  loan.returnedAt = returnedAt;
  loan.status = "returned";
  loan.lateDays = lateDays;
  loan.lateFee = Number((lateDays * feePerDay).toFixed(2));
  await loan.save();

  await Book.updateOne({ _id: loan.book }, { $inc: { availableCopies: 1 } });
  res.json({
    success: true,
    message: "Book returned successfully.",
    data: loan,
    overdue: { days: lateDays, fee: loan.lateFee, currency: process.env.CURRENCY || "INR" }
  });
});

exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
  const filter = {};
  if (req.query.status && ["issued", "returned"].includes(req.query.status)) filter.status = req.query.status;
  const [items, total] = await Promise.all([
    Loan.find(filter).populate("book", "title isbn").populate("member", "name membershipNumber")
      .sort({ issuedAt: -1 }).skip((page - 1) * limit).limit(limit),
    Loan.countDocuments(filter)
  ]);
  res.json({
    success: true, data: items,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) }
  });
});
