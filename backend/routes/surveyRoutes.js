const express = require('express');
const router = express.Router();
const Survey = require('../models/Survey');
const Company = require('../models/Company');

// @route   POST /api/surveys
// @desc    Create a new survey
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { surveyUrl, companyInfo } = req.body;

    // Validate required fields
    if (!surveyUrl || !companyInfo) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'surveyUrl and companyInfo are required'
      });
    }

    // Check if survey URL already exists
    const existingSurvey = await Survey.findOne({ surveyUrl });
    if (existingSurvey) {
      return res.status(409).json({
        error: 'Survey already exists',
        message: 'A survey with this URL already exists'
      });
    }

    // Create new survey
    const survey = new Survey({
      surveyUrl,
      companyInfo,
      responses: [],
      totalResponses: 0
    });

    await survey.save();

    // Create or update company record
    let company = await Company.findByName(companyInfo.companyName);
    if (!company) {
      company = new Company({
        companyName: companyInfo.companyName,
        industry: companyInfo.industry,
        companySize: companyInfo.companySize,
        primaryLocation: companyInfo.primaryLocation,
        mainProducts: companyInfo.mainProducts,
        targetMarket: companyInfo.targetMarket,
        businessGoals: companyInfo.businessGoals
      });
    } else {
      // Update existing company info
      company.industry = companyInfo.industry;
      company.companySize = companyInfo.companySize;
      company.primaryLocation = companyInfo.primaryLocation || company.primaryLocation;
      company.mainProducts = companyInfo.mainProducts;
      company.targetMarket = companyInfo.targetMarket;
      company.businessGoals = companyInfo.businessGoals;
    }

    await company.addSurvey(survey._id);
    await company.save();

    res.status(201).json({
      message: 'Survey created successfully',
      survey: {
        id: survey._id,
        surveyUrl: survey.surveyUrl,
        companyInfo: survey.companyInfo,
        createdAt: survey.createdAt,
        status: survey.status
      }
    });

  } catch (error) {
    console.error('Error creating survey:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/surveys
// @desc    Get all surveys
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = status ? { status } : {};

    const surveys = await Survey.find(query)
      .select('-responses') // Exclude responses for list view
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Survey.countDocuments(query);

    res.json({
      surveys,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalSurveys: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching surveys:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/surveys/:id
// @desc    Get survey by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);
    
    if (!survey) {
      return res.status(404).json({
        error: 'Survey not found',
        message: 'No survey found with the provided ID'
      });
    }

    res.json({
      survey: {
        id: survey._id,
        surveyUrl: survey.surveyUrl,
        companyInfo: survey.companyInfo,
        responses: survey.responses,
        totalResponses: survey.totalResponses,
        createdAt: survey.createdAt,
        updatedAt: survey.updatedAt,
        status: survey.status,
        stats: survey.getResponseStats()
      }
    });

  } catch (error) {
    console.error('Error fetching survey:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/surveys/url/:surveyUrl
// @desc    Get survey by URL
// @access  Public
router.get('/url/:surveyUrl', async (req, res) => {
  try {
    const survey = await Survey.findOne({ surveyUrl: req.params.surveyUrl });
    
    if (!survey) {
      return res.status(404).json({
        error: 'Survey not found',
        message: 'No survey found with the provided URL'
      });
    }

    res.json({
      survey: {
        id: survey._id,
        surveyUrl: survey.surveyUrl,
        companyInfo: survey.companyInfo,
        responses: survey.responses,
        totalResponses: survey.totalResponses,
        createdAt: survey.createdAt,
        updatedAt: survey.updatedAt,
        status: survey.status,
        stats: survey.getResponseStats()
      }
    });

  } catch (error) {
    console.error('Error fetching survey by URL:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   POST /api/surveys/:id/responses
// @desc    Add response to survey
// @access  Public
router.post('/:id/responses', async (req, res) => {
  try {
    const { questionId, question, answer } = req.body;

    if (!questionId || !question || answer === undefined) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'questionId, question, and answer are required'
      });
    }

    const survey = await Survey.findById(req.params.id);
    
    if (!survey) {
      return res.status(404).json({
        error: 'Survey not found',
        message: 'No survey found with the provided ID'
      });
    }

    await survey.addResponse(questionId, question, answer);

    res.status(201).json({
      message: 'Response added successfully',
      totalResponses: survey.totalResponses
    });

  } catch (error) {
    console.error('Error adding response:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   PUT /api/surveys/:id/status
// @desc    Update survey status
// @access  Public
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!['active', 'inactive', 'completed'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid status',
        message: 'Status must be one of: active, inactive, completed'
      });
    }

    const survey = await Survey.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    );

    if (!survey) {
      return res.status(404).json({
        error: 'Survey not found',
        message: 'No survey found with the provided ID'
      });
    }

    res.json({
      message: 'Survey status updated successfully',
      survey: {
        id: survey._id,
        status: survey.status,
        updatedAt: survey.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating survey status:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   DELETE /api/surveys/:id
// @desc    Delete survey
// @access  Public
router.delete('/:id', async (req, res) => {
  try {
    const survey = await Survey.findByIdAndDelete(req.params.id);

    if (!survey) {
      return res.status(404).json({
        error: 'Survey not found',
        message: 'No survey found with the provided ID'
      });
    }

    res.json({
      message: 'Survey deleted successfully',
      deletedSurvey: {
        id: survey._id,
        surveyUrl: survey.surveyUrl
      }
    });

  } catch (error) {
    console.error('Error deleting survey:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
