const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  // Unique Question Identifier
  questionId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },

  // Question text
  question: {
    type: String,
    required: true
  },

  // Type of question input
  questionType: {
    type: String,
    enum: [
      'text',
      'textarea',
      'select',
      'multiselect',
      'radio',
      'checkbox',
      'number',
      'email',
      'url'
    ],
    required: true
  },

  // Focus areas (domains) — dynamically managed by admin
  focusAreas: [
    {
      type: String,
      required: true,
      trim: true
      // ❌ removed enum to allow future additions
    }
  ],

  // Options for dropdown, radio, checkbox, etc.
  options: [
    {
      value: String,
      label: String
    }
  ],

  // Description field for tooltips/help in UI
  description: {
    type: String,
    default: ''
  },

  // Validation rules
  validation: {
    required: {
      type: Boolean,
      default: false
    },
    minLength: Number,
    maxLength: Number,
    min: Number,
    max: Number,
    pattern: String // regex pattern
  },

  // Category — helps group questions under topics
  category: {
    type: String,
    required: true
  },

  // Priority — determines order of importance
  priority: {
    type: Number,
    default: 1 // 1 = high, 2 = medium, 3 = low
  },

  // Display order within the same category/focus area
  displayOrder: {
    type: Number,
    default: 0
  },

  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },

  // Status (active/inactive)
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
});

// Middleware — update `updatedAt` automatically
questionSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Static method — get questions by focus area(s)
questionSchema.statics.getByFocusAreas = function (focusAreas) {
  return this.find({
    focusAreas: { $in: focusAreas },
    status: 'active'
  }).sort({ priority: 1, displayOrder: 1 });
};

// Static method — exclude answered questions
questionSchema.statics.getUnansweredQuestions = async function (
  focusAreas,
  answeredQuestionIds
) {
  return this.find({
    focusAreas: { $in: focusAreas },
    questionId: { $nin: answeredQuestionIds },
    status: 'active'
  }).sort({ priority: 1, displayOrder: 1 });
};

module.exports = mongoose.model('Question', questionSchema);
