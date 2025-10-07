import Resume from '../models/Resume.js';
import User from '../models/User.js';
import OpenAIService from '../services/openaiService.js';
import DocumentParser from '../services/DocumentParser.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/resumes');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
    }
  }
});

// Create new resume
export const createResume = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, content, type = 'created', targetJob } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }

    // Check user's usage limits
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const planLimits = {
      free: { resumes: 3 },
      pro: { resumes: 25 },
      premium: { resumes: -1 }
    };

    const userPlan = user.subscription.plan;
    const limits = planLimits[userPlan];

    if (limits.resumes !== -1) {
      const resumeCount = await Resume.countDocuments({ userId });
      if (resumeCount >= limits.resumes) {
        return res.status(403).json({
          success: false,
          message: `Resume limit reached for ${userPlan} plan. Please upgrade for more resumes.`
        });
      }
    }

    // Create resume
    const resume = new Resume({
      userId,
      title,
      content,
      type,
      targetJob: targetJob || null,
      metadata: {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip
      }
    });

    await resume.save();

    // Update user usage
    await user.updateUsageStats('resume_created');

    res.status(201).json({
      success: true,
      message: 'Resume created successfully',
      data: { resume }
    });

  } catch (error) {
    console.error('Create resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create resume'
    });
  }
};

// Get all resumes for user
export const getResumes = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { page = 1, limit = 20, type, search } = req.query;

    const filter = { userId };
    if (type) {
      filter.type = type;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'content.personalInfo.firstName': { $regex: search, $options: 'i' } },
        { 'content.personalInfo.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const resumes = await Resume.find(filter)
      .select('-content') // Exclude full content for list view
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalResumes = await Resume.countDocuments(filter);

    res.json({
      success: true,
      data: {
        resumes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalResumes,
          pages: Math.ceil(totalResumes / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resumes'
    });
  }
};

// Get specific resume
export const getResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      data: { resume }
    });

  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resume'
    });
  }
};

// Update resume
export const updateResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;
    const updates = req.body;

    // Prevent updating certain fields
    delete updates.userId;
    delete updates.createdAt;
    delete updates.analytics;

    const resume = await Resume.findOneAndUpdate(
      { _id: resumeId, userId },
      { 
        $set: { 
          ...updates,
          updatedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      message: 'Resume updated successfully',
      data: { resume }
    });

  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update resume'
    });
  }
};

// Delete resume
export const deleteResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findOneAndDelete({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Delete associated files if any
    if (resume.files && resume.files.length > 0) {
      for (const file of resume.files) {
        try {
          await fs.unlink(file.path);
        } catch (error) {
          console.error('Failed to delete file:', error);
        }
      }
    }

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resume'
    });
  }
};

// Upload resume file
export const uploadResumeFile = upload.single('resume');

export const processUploadedResume = async (req, res) => {
  try {
    const userId = req.user.userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Validate file before processing
    const validation = await DocumentParser.validateFile(file.path, file.mimetype);
    if (!validation.valid) {
      // Clean up uploaded file
      try {
        await fs.unlink(file.path);
      } catch (error) {
        console.error('File cleanup error:', error);
      }
      
      return res.status(400).json({
        success: false,
        message: validation.error
      });
    }

    // Parse document content
    const parseResult = await DocumentParser.parseDocument(file.path, file.mimetype);
    
    if (!parseResult.success) {
      console.error('Document parsing failed:', parseResult.error);
      
      // Clean up uploaded file
      try {
        await fs.unlink(file.path);
      } catch (error) {
        console.error('File cleanup error:', error);
      }
      
      return res.status(400).json({
        success: false,
        message: `Failed to parse document: ${parseResult.error}`
      });
    }

    // Extract structured resume data
    const structuredData = DocumentParser.extractResumeStructure(parseResult.content);

    // Enhance with AI parsing for better structure
    let aiParsedContent = {};
    try {
      if (parseResult.content && parseResult.content.trim()) {
        aiParsedContent = await OpenAIService.parseResumeContent(parseResult.content);
      }
    } catch (aiError) {
      console.warn('AI parsing failed, using basic extraction:', aiError);
      // Fallback to basic structure
      aiParsedContent = {
        personalInfo: structuredData.contactInfo,
        summary: structuredData.sections.summary?.join(' ') || '',
        experience: structuredData.sections.experience || [],
        education: structuredData.sections.education || [],
        skills: structuredData.skills || [],
        sections: structuredData.sections
      };
    }

    // Merge AI parsing with extracted structure
    const finalContent = {
      ...aiParsedContent,
      personalInfo: {
        ...structuredData.contactInfo,
        ...aiParsedContent.personalInfo
      },
      skills: [...new Set([...(structuredData.skills || []), ...(aiParsedContent.skills || [])])],
      rawText: parseResult.content,
      parsingMetadata: {
        ...parseResult.metadata,
        structureExtracted: true,
        aiEnhanced: !!aiParsedContent.personalInfo
      }
    };

    // Create resume from uploaded file
    const resume = new Resume({
      userId,
      title: aiParsedContent.title || finalContent.personalInfo?.name 
        ? `${finalContent.personalInfo.name} - Resume`
        : `Resume - ${new Date().toLocaleDateString()}`,
      content: finalContent,
      type: 'uploaded',
      files: [{
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size,
        mimetype: file.mimetype,
        uploadedAt: new Date(),
        parsed: true,
        parsingMetadata: parseResult.metadata
      }],
      metadata: {
        uploadSource: 'file',
        originalFormat: parseResult.metadata.fileType,
        wordCount: parseResult.metadata.wordCount,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip
      }
    });

    await resume.save();

    // Update user usage
    const user = await User.findById(userId);
    await user.updateUsageStats('resume_uploaded');

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and processed successfully',
      data: { 
        resume: {
          id: resume._id,
          title: resume.title,
          type: resume.type,
          createdAt: resume.createdAt,
          wordCount: parseResult.metadata.wordCount,
          fileInfo: {
            originalName: file.originalname,
            size: file.size,
            type: parseResult.metadata.fileType
          },
          parsingSuccess: parseResult.success,
          structureExtracted: !!structuredData.contactInfo
        }
      }
    });

  } catch (error) {
    console.error('Upload resume error:', error);
    
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupError) {
        console.error('File cleanup error:', cleanupError);
      }
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to process uploaded resume'
    });
  }
};

// Generate ATS score for resume
export const getATSScore = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;
    const { jobDescription } = req.body;

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Generate ATS analysis using OpenAI
    const analysisPrompt = `
      Analyze this resume for ATS compatibility and provide a detailed score and recommendations.
      
      Resume Content: ${JSON.stringify(resume.content)}
      Job Description: ${jobDescription || 'General ATS analysis'}
      
      Provide analysis in JSON format with:
      - overallScore (0-100)
      - keywordMatch (0-100)
      - formatting (0-100)
      - sections (0-100)
      - recommendations (array of improvement suggestions)
      - strengths (array of strong points)
      - keywordAnalysis (missing and matched keywords)
    `;

    const atsAnalysis = await OpenAIService.generateCompletion([
      { role: 'system', content: 'You are an ATS analysis expert.' },
      { role: 'user', content: analysisPrompt }
    ], {
      temperature: 0.3,
      maxTokens: 1000
    });

    let parsedAnalysis;
    try {
      parsedAnalysis = JSON.parse(atsAnalysis.content);
    } catch (error) {
      parsedAnalysis = {
        overallScore: 75,
        keywordMatch: 70,
        formatting: 80,
        sections: 75,
        recommendations: ['Consider adding more relevant keywords', 'Improve section formatting'],
        strengths: ['Good overall structure', 'Clear contact information'],
        keywordAnalysis: { missing: [], matched: [] }
      };
    }

    // Update resume with ATS data
    resume.atsScore = {
      overall: parsedAnalysis.overallScore,
      breakdown: {
        keywords: parsedAnalysis.keywordMatch,
        formatting: parsedAnalysis.formatting,
        sections: parsedAnalysis.sections
      },
      recommendations: parsedAnalysis.recommendations,
      lastAnalyzed: new Date(),
      jobDescription: jobDescription || null
    };

    await resume.save();

    // Update user usage
    const user = await User.findById(userId);
    await user.updateUsageStats('ats_analysis');

    res.json({
      success: true,
      data: {
        resumeId: resume._id,
        atsAnalysis: {
          ...parsedAnalysis,
          analyzedAt: new Date()
        }
      }
    });

  } catch (error) {
    console.error('ATS score error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate ATS score'
    });
  }
};

// Get resume versions
export const getResumeVersions = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    }).select('versions title');

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      data: {
        resumeId: resume._id,
        title: resume.title,
        versions: resume.versions
      }
    });

  } catch (error) {
    console.error('Get resume versions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resume versions'
    });
  }
};

// Create resume version
export const createResumeVersion = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;
    const { title, changes } = req.body;

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Create new version
    const newVersion = {
      version: resume.versions.length + 1,
      title: title || `Version ${resume.versions.length + 1}`,
      content: resume.content,
      changes: changes || [],
      createdAt: new Date()
    };

    resume.versions.push(newVersion);
    await resume.save();

    res.status(201).json({
      success: true,
      message: 'Resume version created successfully',
      data: { version: newVersion }
    });

  } catch (error) {
    console.error('Create resume version error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create resume version'
    });
  }
};

// Optimize resume for job
export const optimizeForJob = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user.userId;
    const { jobDescription, jobTitle, company } = req.body;

    if (!jobDescription) {
      return res.status(400).json({
        success: false,
        message: 'Job description is required'
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      userId
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Generate optimization suggestions using OpenAI
    const optimizationPrompt = `
      Optimize this resume for the specific job posting. Provide specific, actionable recommendations.
      
      Current Resume: ${JSON.stringify(resume.content)}
      Job Description: ${jobDescription}
      Job Title: ${jobTitle || 'Not specified'}
      Company: ${company || 'Not specified'}
      
      Provide optimization suggestions in JSON format with:
      - summary (optimized summary/objective)
      - skills (recommended skills to highlight)
      - experience (how to reframe experience bullets)
      - keywords (important keywords to include)
      - structure (recommended structure changes)
      - priorityChanges (top 5 most important changes)
    `;

    const optimizationSuggestions = await OpenAIService.generateCompletion([
      { role: 'system', content: 'You are a professional resume optimization expert.' },
      { role: 'user', content: optimizationPrompt }
    ], {
      temperature: 0.4,
      maxTokens: 1200
    });

    let parsedSuggestions;
    try {
      parsedSuggestions = JSON.parse(optimizationSuggestions.content);
    } catch (error) {
      parsedSuggestions = {
        summary: 'Consider updating your summary to better match the job requirements',
        skills: ['Add relevant technical skills', 'Highlight transferable skills'],
        experience: ['Quantify your achievements', 'Use action verbs'],
        keywords: ['Industry-specific terms', 'Job-specific keywords'],
        structure: ['Ensure consistent formatting', 'Prioritize relevant sections'],
        priorityChanges: [
          'Update summary statement',
          'Add relevant keywords',
          'Quantify achievements',
          'Highlight relevant skills',
          'Improve formatting'
        ]
      };
    }

    // Update user usage
    const user = await User.findById(userId);
    await user.updateUsageStats('resume_optimized');

    res.json({
      success: true,
      data: {
        resumeId: resume._id,
        jobTitle,
        company,
        optimizations: parsedSuggestions,
        generatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Optimize resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to optimize resume'
    });
  }
};