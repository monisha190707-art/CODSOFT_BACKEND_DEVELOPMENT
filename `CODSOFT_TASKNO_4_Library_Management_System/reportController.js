const Book = require("../models/Book");
const Member = require("../models/Member");
const Loan = require("../models/Loan");
const asyncHandler = require("../utils/asyncHandler");

exports.summary = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [bookTitles, totalCopies, availableCopies, members, activeIssues, overdueIssues, returnedStats] = await Promise.all([
    Book.countDocuments(),
    Book.aggregate([{ $group: { _id: null, total: { $sum: "$totalCopies" } } }]),
    Book.aggregate([{ $group: { _id: null, total: { $sum: "$availableCopies" } } }]),
    Member.countDocuments(),
    Loan.countDocuments({ status: "issued" }),
    Loan.countDocuments({ status: "issued", dueAt: { $lt: now } }),
    Loan.aggregate([
      { $match: { status: "returned" } },
      { $group: { _id: null, collectedLateFees: { $sum: "$lateFee" }, returnedCount: { $sum: 1 } } }
    ])
  ]);

  res.json({
    success: true,
    generatedAt: now,
    report: {
      bookTitles,
      totalCopies: totalCopies[0]?.total || 0,
      availableCopies: availableCopies[0]?.total || 0,
      registeredMembers: members,
      activeIssues,
      overdueIssues,
      returnedBooks: returnedStats[0]?.returnedCount || 0,
      recordedLateFees: returnedStats[0]?.collectedLateFees || 0,
      currency: process.env.CURRENCY || "INR"
    }
  });
});

exports.overdue = asyncHandler(async (_req, res) => {
  const now = new Date();
  const records = await Loan.find({ status: "issued", dueAt: { $lt: now } })
    .populate("book", "title isbn").populate("member", "name membershipNumber").sort({ dueAt: 1 });
  const feePerDay = Number(process.env.LATE_FEE_PER_DAY || 2);
  const data = records.map(record => {
    const days = Math.ceil((now - record.dueAt) / (1000 * 60 * 60 * 24));
    return {
      loanId: record._id,
      book: record.book,
      member: record.member,
      dueAt: record.dueAt,
      overdueDays: days,
      estimatedLateFee: Number((days * feePerDay).toFixed(2))
    };
  });
  res.json({ success: true, count: data.length, currency: process.env.CURRENCY || "INR", data });
});
