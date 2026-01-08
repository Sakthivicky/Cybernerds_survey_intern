const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const Survey = require('../models/Survey');

// @route   GET /api/companies
// @desc    Get all companies
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, industry } = req.query;
    const query = industry ? { industry: new RegExp(industry, 'i') } : {};

    const companies = await Company.find(query)
      .populate('surveys', 'surveyUrl status totalResponses createdAt')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalCompanies: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/companies/:id
// @desc    Get company by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('surveys', 'surveyUrl status totalResponses createdAt');

    if (!company) {
      return res.status(404).json({
        error: 'Company not found',
        message: 'No company found with the provided ID'
      });
    }

    res.json({ company });

  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/companies/search/:name
// @desc    Search companies by name
// @access  Public
router.get('/search/:name', async (req, res) => {
  try {
    const companies = await Company.find({
      companyName: new RegExp(req.params.name, 'i')
    }).populate('surveys', 'surveyUrl status totalResponses');

    res.json({ companies });

  } catch (error) {
    console.error('Error searching companies:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   PUT /api/companies/:id
// @desc    Update company information
// @access  Public
router.put('/:id', async (req, res) => {
  try {
    const { companyName, industry, companySize, primaryLocation, mainProducts, targetMarket, businessGoals, contactInfo } = req.body;

    const updateData = {
      updatedAt: new Date()
    };

    if (companyName) updateData.companyName = companyName;
    if (industry) updateData.industry = industry;
    if (companySize) updateData.companySize = companySize;
    if (primaryLocation) updateData.primaryLocation = primaryLocation;
    if (mainProducts) updateData.mainProducts = mainProducts;
    if (targetMarket) updateData.targetMarket = targetMarket;
    if (businessGoals) updateData.businessGoals = businessGoals;
    if (contactInfo) updateData.contactInfo = contactInfo;

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('surveys', 'surveyUrl status totalResponses');

    if (!company) {
      return res.status(404).json({
        error: 'Company not found',
        message: 'No company found with the provided ID'
      });
    }

    res.json({
      message: 'Company updated successfully',
      company
    });

  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// @route   GET /api/companies/stats/overview
// @desc    Get company statistics overview
// @access  Public
router.get('/stats/overview', async (req, res) => {
  try {
    const totalCompanies = await Company.countDocuments();
    const totalSurveys = await Survey.countDocuments();
    const totalResponses = await Survey.aggregate([
      { $group: { _id: null, total: { $sum: '$totalResponses' } } }
    ]);

    const industryStats = await Company.aggregate([
      { $group: { _id: '$industry', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const companySizeStats = await Company.aggregate([
      { $group: { _id: '$companySize', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      overview: {
        totalCompanies,
        totalSurveys,
        totalResponses: totalResponses[0]?.total || 0
      },
      industryStats,
      companySizeStats
    });

  } catch (error) {
    console.error('Error fetching company stats:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
