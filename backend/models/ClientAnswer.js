const mongoose = require('mongoose');

const clientAnswerSchema = new mongoose.Schema({
  // Client reference
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true,
    index: true
  },
  
  // Question reference
  questionId: {
    type: String,
    required: true,
    index: true
  },
  
  // Answer content
  answer: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  
  // Answer metadata
  answeredAt: {
    type: Date,
    default: Date.now
  },
  
  // Session information
  sessionId: {
    type: String,
    index: true
  },
  
  // Answer validation status
  isValid: {
    type: Boolean,
    default: true
  },
  
  // Validation errors if any
  validationErrors: [String],
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
clientAnswerSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Compound index to ensure unique per session
clientAnswerSchema.index({ clientId: 1, sessionId: 1, questionId: 1 }, { unique: true });

// Static method to upsert answer (prevent duplicates)
clientAnswerSchema.statics.upsertAnswer = async function(clientId, questionId, answer, sessionId = null) {
  return this.findOneAndUpdate(
    { clientId, sessionId, questionId },
    { 
      answer, 
      answeredAt: new Date(),
      sessionId,
      isValid: true,
      validationErrors: []
    },
    { 
      upsert: true, 
      new: true,
      setDefaultsOnInsert: true
    }
  );
};

// Static method to get client's answered question IDs
clientAnswerSchema.statics.getAnsweredQuestionIds = function(clientId) {
  return this.find({ clientId }).distinct('questionId');
};

// Static method to get client's answers
clientAnswerSchema.statics.getClientAnswers = function(clientId) {
  return this.find({ clientId }).populate('clientId', 'firstName lastName email');
};

// Method to mark answer as invalid
clientAnswerSchema.methods.markInvalid = function(errors) {
  this.isValid = false;
  this.validationErrors = errors;
  return this.save();
};

module.exports = mongoose.model('ClientAnswer', clientAnswerSchema);
