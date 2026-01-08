const mongoose = require('mongoose');
const ClientAnswer = require('../models/ClientAnswer');
const Question = require('../models/Question');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/cybernerds';

async function debugData() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    const answers = await ClientAnswer.find({});
    const distinctAnswerIds = [...new Set(answers.map(a => a.questionId))];
    console.log('Distinct ClientAnswer questionIds:', distinctAnswerIds);

    const questions = await Question.find({});
    const distinctQuestionIds = questions.map(q => q.questionId);
    console.log('Distinct Question questionIds:', distinctQuestionIds);

    const problemId = 'primary_location';
    const problemIdCamel = 'primaryLocation';

    const q1 = await Question.findOne({ questionId: problemId });
    if (q1) console.log(`FOUND Question with id ${problemId}:`, q1);
    else console.log(`Question with id ${problemId} NOT FOUND`);

    const q2 = await Question.findOne({ questionId: problemIdCamel });
    if (q2) console.log(`FOUND Question with id ${problemIdCamel}:`, q2);
    else console.log(`Question with id ${problemIdCamel} NOT FOUND`);

    // Check ClientAnswers for these IDs
    const a1 = await ClientAnswer.find({ questionId: problemId });
    console.log(`Found ${a1.length} answers with id ${problemId}`);
    
    const a2 = await ClientAnswer.find({ questionId: problemIdCamel });
    console.log(`Found ${a2.length} answers with id ${problemIdCamel}`);

  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

debugData();
