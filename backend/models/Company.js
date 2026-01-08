const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  // Company identification
  companyName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  
  // Company details
  industry: {
    type: String,
    required: true
  },
  
  companySize: {
    type: String,
    required: true
  },
  
  // Primary location
  primaryLocation: {
    type: String,
    trim: true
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
  },
  
  // Contact information
  contactInfo: {
    email: {
      type: String,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    website: {
      type: String,
      trim: true
    }
  },
  
  // Metadata
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  
  // Associated surveys
  surveys: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey'
  }]
});

// Update the updatedAt field before saving
companySchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find company by name
companySchema.statics.findByName = function(companyName) {
  return this.findOne({ companyName: new RegExp(companyName, 'i') });
};

// Method to add survey reference
companySchema.methods.addSurvey = function(surveyId) {
  if (!this.surveys.includes(surveyId)) {
    this.surveys.push(surveyId);
    return this.save();
  }
  return Promise.resolve(this);
};

module.exports = mongoose.model('Company', companySchema);
