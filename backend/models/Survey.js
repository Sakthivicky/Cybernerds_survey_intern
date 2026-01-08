const mongoose = require('mongoose');

const surveySchema = new mongoose.Schema({
  // Survey URL and identification
  surveyUrl: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // Company information
  companyInfo: {
    companyName: {
      type: String,
      required: true
    },
    industry: {
      type: String,
      required: true
    },
    companySize: {
      type: String,
      required: true
    },
    primaryLocation: {
      type: String
    },
    mainProducts: {
      type: String,
      required: true
    },
    targetMarket: {
      type: String,
      required: true
    },
    businessGoals: {
      type: String,
      required: true
    }
  },
  
  // Survey responses
  responses: [{
    questionId: {
      type: String,
      required: true
    },
    question: {
      type: String,
      required: true
    },
    answer: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    responseTime: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Survey status
  status: {
    type: String,
    enum: ['active', 'inactive', 'completed'],
    default: 'active'
  },
  
  // Total responses count
  totalResponses: {
    type: Number,
    default: 0
  }
});

// Update the updatedAt field before saving
surveySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Method to add a response
surveySchema.methods.addResponse = function(questionId, question, answer) {
  this.responses.push({
    questionId,
    question,
    answer,
    responseTime: new Date()
  });
  this.totalResponses = this.responses.length;
  return this.save();
};

// Method to get response statistics
surveySchema.methods.getResponseStats = function() {
  return {
    totalResponses: this.totalResponses,
    averageResponseTime: this.responses.length > 0 
      ? this.responses.reduce((sum, response) => sum + response.responseTime.getTime(), 0) / this.responses.length
      : 0,
    lastResponse: this.responses.length > 0 
      ? this.responses[this.responses.length - 1].responseTime 
      : null
  };
};

module.exports = mongoose.model('Survey', surveySchema);
