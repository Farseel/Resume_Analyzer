import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  LinearProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Edit,
  CloudUpload,
  CheckCircle,
  AutoFixHigh,
  Download,
  FilePresent,
  TrendingUp,
  ArrowBack,
  ExpandMore,
  Work,
  Code,
  School,
  EmojiEvents,
  Language
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useBotContext } from '../BotRouter';

const ResumeBuilderAI = () => {
  const { goToMain } = useBotContext();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [originalResume, setOriginalResume] = useState(null);
  const [optimizedResume, setOptimizedResume] = useState(null);
  const [error, setError] = useState('');
  
  // User input for optimization
  const [targetRole, setTargetRole] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [industry, setIndustry] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadedFile(file);
      setError('');
      setOriginalResume(null);
      setOptimizedResume(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: false
  });

  const handleBuildWithAI = async () => {
    if (!uploadedFile) {
      setError('Please upload a resume file');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', uploadedFile);
      if (targetRole) formData.append('targetRole', targetRole);
      if (yearsExperience) formData.append('yearsExperience', yearsExperience);
      if (industry) formData.append('industry', industry);

      console.log('🤖 Building resume with AI...');

      const response = await fetch('http://localhost:5002/api/v1/resumes/build-with-ai', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to build resume' }));
        throw new window.Error(errorData.message || 'Failed to build resume');
      }

      const data = await response.json();
      console.log('✅ Resume built successfully:', data);

      if (data.success) {
        setOriginalResume(data.data.originalResume);
        setOptimizedResume(data.data.optimizedResume);
      } else {
        throw new window.Error('Invalid response format');
      }

    } catch (err) {
      console.error('Build error:', err);
      setError(`Failed to build resume: ${err.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!optimizedResume) return;

    try {
      // Create FormData with optimized resume data
      const formData = new FormData();
      
      // Create a temporary file from the original
      const blob = new Blob([JSON.stringify(optimizedResume)], { type: 'application/json' });
      const tempFile = new File([blob], 'resume.json', { type: 'application/json' });
      formData.append('resume', tempFile);

      console.log('📥 Generating PDF...');

      const response = await fetch('http://localhost:5002/api/v1/resumes/generate-ats-pdf', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new window.Error('Failed to generate PDF');
      }

      // Download the PDF
      const blob2 = await response.blob();
      const url = window.URL.createObjectURL(blob2);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${optimizedResume.personalInfo?.name?.replace(/\s+/g, '_') || 'optimized'}_resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ PDF downloaded!');

    } catch (err) {
      console.error('Download error:', err);
      setError(`Failed to download PDF: ${err.message}`);
    }
  };

  const handleStartOver = () => {
    setUploadedFile(null);
    setOriginalResume(null);
    setOptimizedResume(null);
    setError('');
    setTargetRole('');
    setYearsExperience('');
    setIndustry('');
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ 
        p: 2, 
        borderRadius: 0, 
        borderBottom: '1px solid', 
        borderColor: 'divider',
        background: (t) => (t.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255,255,255,0.8)'),
        backdropFilter: 'saturate(180%) blur(8px)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={goToMain}
            variant="outlined"
            size="small"
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Back to Chat
          </Button>
          <Edit color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              AI Resume Builder
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Upload your resume and let AI create a professional, optimized version
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        {!optimizedResume ? (
          <Grid container spacing={3}>
            {/* Upload Section */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Upload Your Resume
                  </Typography>
                  
                  <Paper
                    {...getRootProps()}
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      border: '2px dashed',
                      borderColor: isDragActive ? 'primary.main' : 'divider',
                      bgcolor: isDragActive ? 'action.hover' : 'background.default',
                      cursor: 'pointer',
                      mb: 2,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input {...getInputProps()} />
                    <CloudUpload sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                    <Typography variant="body1" gutterBottom>
                      {isDragActive ? 'Drop here...' : 'Drag & drop your resume or click'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      PDF, DOC, DOCX (max 10MB)
                    </Typography>
                  </Paper>

                  {uploadedFile && (
                    <Alert severity="success" icon={<FilePresent />} sx={{ mb: 2 }}>
                      <Typography variant="body2">
                        <strong>{uploadedFile.name}</strong> ({(uploadedFile.size / 1024 / 1024).toFixed(1)} MB)
                      </Typography>
                    </Alert>
                  )}

                  {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {error}
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Optimization Options */}
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Optimization Options (Optional)
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom sx={{ mb: 2 }}>
                    Help AI tailor your resume for specific roles
                  </Typography>
                  
                  <TextField
                    fullWidth
                    label="Target Role"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Senior Software Engineer"
                    sx={{ mb: 2 }}
                  />

                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Years of Experience</InputLabel>
                    <Select
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      label="Years of Experience"
                    >
                      <MenuItem value="">Not specified</MenuItem>
                      <MenuItem value="0-2">0-2 years</MenuItem>
                      <MenuItem value="3-5">3-5 years</MenuItem>
                      <MenuItem value="5-10">5-10 years</MenuItem>
                      <MenuItem value="10+">10+ years</MenuItem>
                    </Select>
                  </FormControl>

                  <TextField
                    fullWidth
                    label="Industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g., Technology, Finance, Healthcare"
                    sx={{ mb: 3 }}
                  />

                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleBuildWithAI}
                    disabled={!uploadedFile || processing}
                    startIcon={processing ? null : <AutoFixHigh />}
                    sx={{ py: 1.5 }}
                  >
                    {processing ? 'Building with AI...' : 'Build Optimized Resume'}
                  </Button>

                  {processing && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary" align="center" gutterBottom>
                        AI is analyzing and optimizing your resume...
                      </Typography>
                      <LinearProgress />
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        ) : (
          <Grid container spacing={3}>
            {/* Optimizations Summary */}
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUp color="success" />
                    AI Improvements
                  </Typography>
                  
                  {optimizedResume.optimizationsSummary && (
                    <List dense>
                      {optimizedResume.optimizationsSummary.map((opt, index) => (
                        <ListItem key={index} sx={{ pl: 0 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <CheckCircle color="success" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText 
                            primary={opt}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}

                  <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Button
                      variant="contained"
                      startIcon={<Download />}
                      onClick={handleDownloadPDF}
                      fullWidth
                    >
                      Download PDF
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={handleStartOver}
                      fullWidth
                    >
                      Start Over
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Optimized Resume Preview */}
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                    Your Optimized Resume
                  </Typography>

                  {/* Personal Info */}
                  {optimizedResume.personalInfo && (
                    <Box sx={{ mb: 3, pb: 2, borderBottom: '2px solid', borderColor: 'divider' }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                        {optimizedResume.personalInfo.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {optimizedResume.personalInfo.email} | {optimizedResume.personalInfo.phone}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {optimizedResume.personalInfo.location}
                        {optimizedResume.personalInfo.linkedin && ` | ${optimizedResume.personalInfo.linkedin}`}
                      </Typography>
                    </Box>
                  )}

                  {/* Summary */}
                  {optimizedResume.summary && (
                    <Accordion defaultExpanded>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Professional Summary
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Typography variant="body2">
                          {optimizedResume.summary}
                        </Typography>
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Experience */}
                  {optimizedResume.experience && optimizedResume.experience.length > 0 && (
                    <Accordion defaultExpanded>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Work fontSize="small" />
                          Experience
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {optimizedResume.experience.map((exp, index) => (
                          <Box key={index} sx={{ mb: 3 }}>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {exp.position} | {exp.company}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                              {exp.startDate} - {exp.endDate} • {exp.location}
                            </Typography>
                            <List dense sx={{ mt: 1 }}>
                              {exp.achievements?.map((achievement, idx) => (
                                <ListItem key={idx} sx={{ pl: 0, py: 0.5 }}>
                                  <Typography variant="body2">• {achievement}</Typography>
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Skills */}
                  {optimizedResume.skills && (
                    <Accordion defaultExpanded>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Code fontSize="small" />
                          Skills
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {typeof optimizedResume.skills === 'object' && !Array.isArray(optimizedResume.skills) ? (
                          Object.entries(optimizedResume.skills).map(([category, skills]) => (
                            <Box key={category} sx={{ mb: 2 }}>
                              <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'capitalize', display: 'block', mb: 0.5 }}>
                                {category}:
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                {Array.isArray(skills) && skills.map((skill, idx) => (
                                  <Chip key={idx} label={skill} size="small" variant="outlined" />
                                ))}
                              </Box>
                            </Box>
                          ))
                        ) : (
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                            {Array.isArray(optimizedResume.skills) && optimizedResume.skills.map((skill, idx) => (
                              <Chip key={idx} label={skill} size="small" variant="outlined" />
                            ))}
                          </Box>
                        )}
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Education */}
                  {optimizedResume.education && optimizedResume.education.length > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <School fontSize="small" />
                          Education
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {optimizedResume.education.map((edu, index) => (
                          <Box key={index} sx={{ mb: 2 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {edu.institution} • {edu.graduationDate}
                            </Typography>
                            {edu.gpa && (
                              <Typography variant="caption" color="text.secondary">
                                GPA: {edu.gpa}
                              </Typography>
                            )}
                          </Box>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Certifications */}
                  {optimizedResume.certifications && optimizedResume.certifications.length > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <EmojiEvents fontSize="small" />
                          Certifications
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {optimizedResume.certifications.map((cert, index) => (
                          <Typography key={index} variant="body2" sx={{ mb: 1 }}>
                            <strong>{cert.name}</strong> - {cert.issuer} ({cert.date})
                          </Typography>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Projects */}
                  {optimizedResume.projects && optimizedResume.projects.length > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Projects
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {optimizedResume.projects.map((project, index) => (
                          <Box key={index} sx={{ mb: 2 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {project.name}
                            </Typography>
                            <Typography variant="caption" color="primary" display="block" gutterBottom>
                              {Array.isArray(project.technologies) ? project.technologies.join(', ') : project.technologies}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {project.description}
                            </Typography>
                          </Box>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  )}

                  {/* Languages */}
                  {optimizedResume.languages && optimizedResume.languages.length > 0 && (
                    <Accordion>
                      <AccordionSummary expandIcon={<ExpandMore />}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Language fontSize="small" />
                          Languages
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        {optimizedResume.languages.map((lang, index) => (
                          <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                            {lang.name} - {lang.proficiency}
                          </Typography>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default ResumeBuilderAI;
