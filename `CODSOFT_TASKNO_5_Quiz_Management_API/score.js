exports.calculateScore = (questions, answers, negativeMarking = 0) => {
  const answerMap = new Map(answers.map((a) => [String(a.questionId), String(a.optionId)]));
  let correct = 0, incorrect = 0, unanswered = 0, score = 0;
  for (const question of questions) {
    const selected = answerMap.get(String(question._id));
    if (!selected) { unanswered++; continue; }
    const option = question.options.id(selected);
    if (!option) throw Object.assign(new Error(`Invalid option for question ${question._id}`), { statusCode: 400 });
    if (option.isCorrect) { correct++; score += question.marks; }
    else { incorrect++; score -= negativeMarking; }
  }
  return { correct, incorrect, unanswered, score: Math.max(0, score) };
};
