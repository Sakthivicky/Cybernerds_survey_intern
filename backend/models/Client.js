const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  // WorkOS integration
  workosUserId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  workosOrganizationId: {
    type: String,
    required: true,
    index: true
  },
  
  // Client profile information
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  
  firstName: {
    type: String,
    required: false,
    trim: true
  },
  
  lastName: {
    type: String,
    required: false,
    trim: true
  },
  
  // Focus areas selected by client (dynamic, from Domain collection)
  focusAreas: [{
    type: String,
    trim: true
  }],
  
  // Onboarding status
  onboardingStatus: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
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
  
  // First time login flag
  isFirstTime: {
    type: Boolean,
    default: true
  },
  
  // Last login
  lastLogin: {
    type: Date,
    default: Date.now
  }
  ,
  isAdmin: {
    type: Boolean,
    default: false
  }
});

// Update the updatedAt field before saving
clientSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find or create client by WorkOS ID
clientSchema.statics.findOrCreateByWorkOS = async function(workosUserId, workosOrganizationId, userInfo) {
  let client = await this.findOne({ workosUserId });
  
  if (!client) {
    client = new this({
      workosUserId,
      workosOrganizationId,
      email: userInfo.email,
      firstName: userInfo.firstName,
      lastName: userInfo.lastName,
      isFirstTime: true
    });
    await client.save();
  } else {
    // Update last login and mark as not first time
    client.lastLogin = new Date();
    client.isFirstTime = false;
    if (!['pending', 'completed'].includes(client.onboardingStatus)) {
      client.onboardingStatus = 'pending';
    }
    await client.save();
  }
  
  return client;
};

// Method to update focus areas
clientSchema.methods.updateFocusAreas = function(focusAreas) {
  this.focusAreas = focusAreas;
  this.onboardingStatus = 'pending';
  return this.save();
};

// Method to mark questions as answered
clientSchema.methods.markQuestionsAnswered = function() {
  this.onboardingStatus = 'pending';
  return this.save();
};

// Method to complete onboarding
clientSchema.methods.completeOnboarding = function() {
  this.onboardingStatus = 'completed';
  return this.save();
};

module.exports = mongoose.model('Client', clientSchema);
