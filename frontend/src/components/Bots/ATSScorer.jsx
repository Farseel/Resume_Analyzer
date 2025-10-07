import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Divider,
  Grid,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField
} from '@mui/material';
import {
  CloudUpload,
  Assignment,
  CheckCircle,
  Warning,
  Error,
  TrendingUp,
  TrendingDown,
  KeyboardArrowDown,
  Search,
  FilePresent,
  Analytics,
  ArrowBack
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useBotContext } from '../BotRouter';

const ATSScorer = () => {
  const { goToMain } = useBotContext();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadedFile(file);
      setError('');
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt']
    },
    multiple: false
  });

  const handleAnalyze = async () => {
    if (!uploadedFile) {
      setError('Please upload a resume file');
      return;
    }

    setAnalyzing(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('resume', uploadedFile);
      if (jobDescription) {
        formData.append('jobDescription', jobDescription);
      }

      // Simulate API call - replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock results - replace with actual API response
      const mockResults = {
        overall: 78,
        breakdown: {
          keywords: 85,
          formatting: 72,
          content: 80,
          skills: 75
        },
        keywordMatches: [
          { keyword: 'JavaScript', found: true, frequency: 3 },
          { keyword: 'React', found: true, frequency: 2 },
          { keyword: 'Node.js', found: true, frequency: 1 },
          { keyword: 'Python', found: false, frequency: 0 },
          { keyword: 'AWS', found: false, frequency: 0 }
        ],
        suggestions: [
          'Add more technical keywords from the job description',
          'Include specific project achievements with metrics',
          'Use consistent formatting throughout the document',
          'Add missing skills: Python, AWS, Docker',
          'Include more action verbs in experience descriptions'
        ],
        strengths: [
          'Good use of technical keywords',
          'Clear professional experience section',
          'Proper formatting and structure'
        ],
        improvements: [
          'Missing key technologies mentioned in job description',
          'Could include more quantifiable achievements',
          'Education section could be more detailed'
        ]
      };

      setResults(mockResults);
    } catch (err) {
      setError('Failed to analyze resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return <CheckCircle color="success" />;
    if (score >= 60) return <Warning color="warning" />;
    return <Error color="error" />;
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider',
        background: (t) => (t.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255,255,255,0.8)'),
        backdropFilter: 'saturate(180%) blur(8px)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={goToMain}
            variant="outlined"
            size="small"
            sx={{ 
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Back to Chat
          </Button>
          <Analytics color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              ATS Scorer
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Analyze your resume's ATS compatibility and get optimization suggestions
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        <Grid container spacing={3}>
          {/* File Upload Section */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Upload Resume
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
                    {isDragActive ? 'Drop your resume here...' : 'Drag & drop your resume or click to browse'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Supports PDF, DOC, DOCX, TXT (max 10MB)
                  </Typography>
                </Paper>

                {uploadedFile && (
                  <Alert severity="success" icon={<FilePresent />}>
                    <Typography variant="body2">
                      <strong>{uploadedFile.name}</strong> ({(uploadedFile.size / 1024 / 1024).toFixed(1)} MB)
                    </Typography>
                  </Alert>
                )}

                {error && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {error}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Job Description Section */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Job Description (Optional)
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Paste the job description for more accurate ATS analysis
                </Typography>
                
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste job description here for targeted analysis..."
                  variant="outlined"
                />

                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleAnalyze}
                    disabled={!uploadedFile || analyzing}
                    startIcon={analyzing ? <CircularProgress size={20} /> : <Search />}
                    sx={{ px: 4 }}
                  >
                    {analyzing ? 'Analyzing...' : 'Analyze Resume'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Results Section */}
          {results && (
            <>
              {/* Overall Score */}
              <Grid item xs={12}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      ATS Compatibility Score
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      {getScoreIcon(results.overall)}
                      <Typography variant="h3" color={`${getScoreColor(results.overall)}.main`}>
                        {results.overall}%
                      </Typography>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={results.overall}
                          color={getScoreColor(results.overall)}
                          sx={{ height: 8, borderRadius: 4 }}
                        />
                      </Box>
                    </Box>

                    <Grid container spacing={2}>
                      {Object.entries(results.breakdown).map(([category, score]) => (
                        <Grid item xs={6} md={3} key={category}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                              {category}
                            </Typography>
                            <Typography variant="h6" color={`${getScoreColor(score)}.main`}>
                              {score}%
                            </Typography>
                            <LinearProgress
                              variant="determinate"
                              value={score}
                              color={getScoreColor(score)}
                              sx={{ height: 4, borderRadius: 2, mt: 0.5 }}
                            />
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>

              {/* Keyword Analysis */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Keyword Analysis
                    </Typography>
                    
                    <List dense>
                      {results.keywordMatches.map((keyword, index) => (
                        <ListItem key={index} disableGutters>
                          <ListItemIcon>
                            {keyword.found ? 
                              <CheckCircle color="success" fontSize="small" /> : 
                              <Error color="error" fontSize="small" />
                            }
                          </ListItemIcon>
                          <ListItemText
                            primary={keyword.keyword}
                            secondary={keyword.found ? `Found ${keyword.frequency} times` : 'Not found'}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>

              {/* Suggestions */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Improvement Suggestions
                    </Typography>
                    
                    <Accordion>
                      <AccordionSummary expandIcon={<KeyboardArrowDown />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TrendingUp color="success" />
                          <Typography>Strengths ({results.strengths.length})</Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense>
                          {results.strengths.map((strength, index) => (
                            <ListItem key={index} disableGutters>
                              <ListItemIcon>
                                <CheckCircle color="success" fontSize="small" />
                              </ListItemIcon>
                              <ListItemText primary={strength} />
                            </ListItem>
                          ))}
                        </List>
                      </AccordionDetails>
                    </Accordion>

                    <Accordion>
                      <AccordionSummary expandIcon={<KeyboardArrowDown />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <TrendingDown color="warning" />
                          <Typography>Areas for Improvement ({results.improvements.length})</Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense>
                          {results.improvements.map((improvement, index) => (
                            <ListItem key={index} disableGutters>
                              <ListItemIcon>
                                <Warning color="warning" fontSize="small" />
                              </ListItemIcon>
                              <ListItemText primary={improvement} />
                            </ListItem>
                          ))}
                        </List>
                      </AccordionDetails>
                    </Accordion>

                    <Accordion>
                      <AccordionSummary expandIcon={<KeyboardArrowDown />}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Assignment color="info" />
                          <Typography>Action Items ({results.suggestions.length})</Typography>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <List dense>
                          {results.suggestions.map((suggestion, index) => (
                            <ListItem key={index} disableGutters>
                              <ListItemIcon>
                                <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold' }}>
                                  {index + 1}.
                                </Typography>
                              </ListItemIcon>
                              <ListItemText primary={suggestion} />
                            </ListItem>
                          ))}
                        </List>
                      </AccordionDetails>
                    </Accordion>
                  </CardContent>
                </Card>
              </Grid>
            </>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

export default ATSScorer;