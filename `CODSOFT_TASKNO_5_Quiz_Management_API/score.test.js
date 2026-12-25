const { calculateScore } = require("../src/utils/score");
const mongoose = require("mongoose");
describe("calculateScore", () => {
  test("awards marks, applies negative marking and counts unanswered questions", () => {
    const questions = [
      {_id:new mongoose.Types.ObjectId(),marks:2,options:new mongoose.Types.DocumentArray([{_id:new mongoose.Types.ObjectId(),isCorrect:true},{_id:new mongoose.Types.ObjectId(),isCorrect:false}])},
      {_id:new mongoose.Types.ObjectId(),marks:1,options:new mongoose.Types.DocumentArray([{_id:new mongoose.Types.ObjectId(),isCorrect:true},{_id:new mongoose.Types.ObjectId(),isCorrect:false}])}
    ];
    const result=calculateScore(questions,[{questionId:questions[0]._id,optionId:questions[0].options[0]._id},{questionId:questions[1]._id,optionId:questions[1].options[1]._id}],0.5);
    expect(result).toMatchObject({correct:1,incorrect:1,unanswered:0,score:1.5});
  });
});
