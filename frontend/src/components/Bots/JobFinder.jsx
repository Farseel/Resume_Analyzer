import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Slider,
  Autocomplete,
  IconButton,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Avatar,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search,
  FilterList,
  Work,
  LocationOn,
  AttachMoney,
  Business,
  Schedule,
  Star,
  StarBorder,
  Bookmark,
  BookmarkBorder,
  Share,
  Delete,
  Visibility,
  Send as ApplyIcon,
  ArrowBack
} from '@mui/icons-material';
import { useBotContext } from '../BotRouter';

const JobFinder = () => {
  const { goToMain } = useBotContext();
  const [activeTab, setActiveTab] = useState(0);
  const [searchCriteria, setSearchCriteria] = useState({
    keywords: '',
    location: '',
    jobType: '',
    experience: '',
    salaryMin: 0,
    salaryMax: 200000,
    remote: false,
    company: ''
  });
  
  const [jobResults, setJobResults] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
  const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];
  const industries = ['Technology', 'Healthcare', 'Finance', 'Education', 'Marketing', 'Design', 'Sales'];

  // Mock job data - replace with actual API calls
  const mockJobs = [
    {
      id: 1,
      title: 'Senior React Developer',
      company: 'TechCorp Inc.',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: { min: 120000, max: 160000 },
      remote: true,
      posted: '2 days ago',
      description: 'We are looking for a Senior React Developer to join our dynamic team...',
      requirements: ['5+ years React experience', 'TypeScript', 'Node.js', 'AWS'],
      benefits: ['Health Insurance', '401k', 'Remote Work', 'Stock Options'],
      matchScore: 92,
      companyLogo: 'TC'
    },
    {
      id: 2,
      title: 'Full Stack Engineer',
      company: 'StartupXYZ',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: { min: 90000, max: 130000 },
      remote: false,
      posted: '1 week ago',
      description: 'Join our fast-growing startup as a Full Stack Engineer...',
      requirements: ['3+ years experience', 'React', 'Python', 'PostgreSQL'],
      benefits: ['Equity', 'Flexible Hours', 'Learning Budget'],
      matchScore: 85,
      companyLogo: 'SX'
    },
    {
      id: 3,
      title: 'Frontend Developer',
      company: 'DesignStudio',
      location: 'New York, NY',
      type: 'Contract',
      salary: { min: 80, max: 120 },
      remote: true,
      posted: '3 days ago',
      description: 'Looking for a talented Frontend Developer to work on exciting projects...',
      requirements: ['React', 'CSS/SASS', 'JavaScript', 'Figma'],
      benefits: ['Flexible Schedule', 'Creative Environment'],
      matchScore: 78,
      companyLogo: 'DS'
    }
  ];

  useEffect(() => {
    // Load saved data from localStorage
    const saved = localStorage.getItem('savedJobs');
    if (saved) setSavedJobs(JSON.parse(saved));
    
    const applied = localStorage.getItem('appliedJobs');
    if (applied) setAppliedJobs(new Set(JSON.parse(applied)));
    
    const history = localStorage.getItem('searchHistory');
    if (history) setSearchHistory(JSON.parse(history));
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Filter mock jobs based on criteria
    let filtered = mockJobs.filter(job => {
      if (searchCriteria.keywords && !job.title.toLowerCase().includes(searchCriteria.keywords.toLowerCase())) return false;
      if (searchCriteria.location && !job.location.toLowerCase().includes(searchCriteria.location.toLowerCase())) return false;
      if (searchCriteria.jobType && job.type !== searchCriteria.jobType) return false;
      if (searchCriteria.remote && !job.remote) return false;
      if (searchCriteria.company && !job.company.toLowerCase().includes(searchCriteria.company.toLowerCase())) return false;
      return true;
    });

    setJobResults(filtered);
    setLoading(false);

    // Add to search history
    const newSearch = {
      id: Date.now(),
      criteria: { ...searchCriteria },
      resultsCount: filtered.length,
      date: new Date().toLocaleDateString()
    };
    const updatedHistory = [newSearch, ...searchHistory.slice(0, 9)];
    setSearchHistory(updatedHistory);
    localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));
  };

  const toggleSaveJob = (job) => {
    let updated;
    if (savedJobs.find(saved => saved.id === job.id)) {
      updated = savedJobs.filter(saved => saved.id !== job.id);
    } else {
      updated = [job, ...savedJobs];
    }
    setSavedJobs(updated);
    localStorage.setItem('savedJobs', JSON.stringify(updated));
  };

  const handleApply = (jobId) => {
    const updated = new Set([...appliedJobs, jobId]);
    setAppliedJobs(updated);
    localStorage.setItem('appliedJobs', JSON.stringify([...updated]));
  };

  const getMatchColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'warning';
    return 'error';
  };

  const formatSalary = (salary) => {
    if (salary.min === salary.max) {
      return `$${salary.min.toLocaleString()}`;
    }
    return `$${salary.min.toLocaleString()} - $${salary.max.toLocaleString()}`;
  };

  const renderSearchTab = () => (
    <Grid container spacing={3}>
      {/* Search Filters */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <FilterList sx={{ mr: 1, verticalAlign: 'middle' }} />
              Search Filters
            </Typography>
            
            <TextField
              fullWidth
              label="Keywords"
              value={searchCriteria.keywords}
              onChange={(e) => setSearchCriteria(prev => ({ ...prev, keywords: e.target.value }))}
              placeholder="e.g., React Developer"
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Location"
              value={searchCriteria.location}
              onChange={(e) => setSearchCriteria(prev => ({ ...prev, location: e.target.value }))}
              placeholder="e.g., San Francisco, CA"
              sx={{ mb: 2 }}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Job Type</InputLabel>
              <Select
                value={searchCriteria.jobType}
                onChange={(e) => setSearchCriteria(prev => ({ ...prev, jobType: e.target.value }))}
              >
                <MenuItem value="">Any</MenuItem>
                {jobTypes.map(type => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Experience Level</InputLabel>
              <Select
                value={searchCriteria.experience}
                onChange={(e) => setSearchCriteria(prev => ({ ...prev, experience: e.target.value }))}
              >
                <MenuItem value="">Any</MenuItem>
                {experienceLevels.map(level => (
                  <MenuItem key={level} value={level}>{level}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <Typography variant="body2" gutterBottom>
              Salary Range: ${searchCriteria.salaryMin.toLocaleString()} - ${searchCriteria.salaryMax.toLocaleString()}
            </Typography>
            <Slider
              value={[searchCriteria.salaryMin, searchCriteria.salaryMax]}
              onChange={(_, newValue) => setSearchCriteria(prev => ({ 
                ...prev, 
                salaryMin: newValue[0], 
                salaryMax: newValue[1] 
              }))}
              valueLabelDisplay="auto"
              min={0}
              max={300000}
              step={5000}
              sx={{ mb: 2 }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={searchCriteria.remote}
                  onChange={(e) => setSearchCriteria(prev => ({ ...prev, remote: e.target.checked }))}
                />
              }
              label="Remote work only"
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Company"
              value={searchCriteria.company}
              onChange={(e) => setSearchCriteria(prev => ({ ...prev, company: e.target.value }))}
              placeholder="e.g., Google"
              sx={{ mb: 3 }}
            />

            <Button
              variant="contained"
              fullWidth
              startIcon={<Search />}
              onClick={handleSearch}
              disabled={loading}
              size="large"
            >
              {loading ? 'Searching...' : 'Search Jobs'}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      {/* Job Results */}
      <Grid item xs={12} md={8}>
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Job Results {jobResults.length > 0 && `(${jobResults.length} found)`}
          </Typography>
          {jobResults.length > 0 && (
            <Button startIcon={<Refresh />} onClick={handleSearch} disabled={loading}>
              Refresh
            </Button>
          )}
        </Box>

        {jobResults.length === 0 && !loading ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Work sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Ready to Find Your Next Job?
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Use the filters on the left to search for jobs that match your criteria.
            </Typography>
          </Paper>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {jobResults.map((job) => (
              <Card key={job.id}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ display: 'flex', gap: 2, flex: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {job.companyLogo}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" gutterBottom>
                          {job.title}
                        </Typography>
                        <Typography variant="subtitle1" color="primary" gutterBottom>
                          {job.company}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
                          <Chip
                            icon={<LocationOn />}
                            label={job.location}
                            size="small"
                            variant="outlined"
                          />
                          <Chip
                            label={job.type}
                            size="small"
                            variant="outlined"
                          />
                          {job.remote && (
                            <Chip
                              label="Remote"
                              size="small"
                              color="success"
                              variant="outlined"
                            />
                          )}
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {formatSalary(job.salary)} • Posted {job.posted}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <Badge
                        badgeContent={`${job.matchScore}%`}
                        color={getMatchColor(job.matchScore)}
                        sx={{ '& .MuiBadge-badge': { fontSize: '0.75rem', fontWeight: 'bold' } }}
                      >
                        <Star color={getMatchColor(job.matchScore)} />
                      </Badge>
                      <Typography variant="caption" color="text.secondary">
                        Match
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {job.description.substring(0, 150)}...
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                    {job.requirements.slice(0, 3).map((req, index) => (
                      <Chip key={index} label={req} size="small" />
                    ))}
                    {job.requirements.length > 3 && (
                      <Chip label={`+${job.requirements.length - 3} more`} size="small" variant="outlined" />
                    )}
                  </Box>
                </CardContent>

                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<ApplyIcon />}
                    onClick={() => handleApply(job.id)}
                    disabled={appliedJobs.has(job.id)}
                  >
                    {appliedJobs.has(job.id) ? 'Applied' : 'Apply'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Visibility />}
                    onClick={() => {
                      setSelectedJob(job);
                      setShowJobDetails(true);
                    }}
                  >
                    View Details
                  </Button>
                  <IconButton
                    onClick={() => toggleSaveJob(job)}
                    color={savedJobs.find(saved => saved.id === job.id) ? 'primary' : 'default'}
                  >
                    {savedJobs.find(saved => saved.id === job.id) ? <Bookmark /> : <BookmarkBorder />}
                  </IconButton>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}
      </Grid>
    </Grid>
  );

  const renderSavedTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Saved Jobs ({savedJobs.length})
      </Typography>
      
      {savedJobs.length === 0 ? (
        <Alert severity="info">
          No saved jobs yet. Save jobs from the search results to access them here.
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {savedJobs.map((job) => (
            <Grid item xs={12} md={6} key={job.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" gutterBottom>
                      {job.title}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => toggleSaveJob(job)}
                      color="primary"
                    >
                      <Bookmark />
                    </IconButton>
                  </Box>
                  <Typography variant="subtitle1" color="primary" gutterBottom>
                    {job.company}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {job.location} • {formatSalary(job.salary)}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<ApplyIcon />}
                      onClick={() => handleApply(job.id)}
                      disabled={appliedJobs.has(job.id)}
                    >
                      {appliedJobs.has(job.id) ? 'Applied' : 'Apply'}
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Launch />}
                      onClick={() => {
                        setSelectedJob(job);
                        setShowJobDetails(true);
                      }}
                    >
                      Details
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  const renderApplicationsTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Applied Jobs ({appliedJobs.size})
      </Typography>
      
      {appliedJobs.size === 0 ? (
        <Alert severity="info">
          No applications yet. Apply to jobs to track them here.
        </Alert>
      ) : (
        <List>
          {jobResults.concat(savedJobs)
            .filter((job, index, arr) => arr.findIndex(j => j.id === job.id) === index)
            .filter(job => appliedJobs.has(job.id))
            .map((job) => (
              <Card key={job.id} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h6">{job.title}</Typography>
                      <Typography variant="subtitle1" color="primary">{job.company}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Applied • Status: Under Review
                      </Typography>
                    </Box>
                    <Chip label="Applied" color="success" />
                  </Box>
                </CardContent>
              </Card>
            ))}
        </List>
      )}
    </Box>
  );

  const renderHistoryTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Search History
      </Typography>
      
      {searchHistory.length === 0 ? (
        <Alert severity="info">
          No search history yet. Your previous searches will appear here.
        </Alert>
      ) : (
        <List>
          {searchHistory.map((search) => (
            <Card key={search.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1">
                      {search.criteria.keywords || 'All Jobs'} 
                      {search.criteria.location && ` in ${search.criteria.location}`}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {search.resultsCount} results • {search.date}
                    </Typography>
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setSearchCriteria(search.criteria);
                      setActiveTab(0);
                    }}
                  >
                    Repeat Search
                  </Button>
                </Box>
              </CardContent>
            </Card>
          ))}
        </List>
      )}
    </Box>
  );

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
          <Search color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Job Finder
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Search and track job opportunities
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab label="Search" />
          <Tab label={`Saved (${savedJobs.length})`} />
          <Tab label={`Applications (${appliedJobs.size})`} />
          <Tab label="History" />
        </Tabs>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {activeTab === 0 && renderSearchTab()}
        {activeTab === 1 && renderSavedTab()}
        {activeTab === 2 && renderApplicationsTab()}
        {activeTab === 3 && renderHistoryTab()}
      </Box>

      {/* Job Details Dialog */}
      <Dialog
        open={showJobDetails}
        onClose={() => setShowJobDetails(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedJob && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  {selectedJob.companyLogo}
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedJob.title}</Typography>
                  <Typography variant="subtitle1" color="primary">
                    {selectedJob.company}
                  </Typography>
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" gutterBottom>Job Description</Typography>
                  <Typography variant="body1" paragraph>
                    {selectedJob.description}
                  </Typography>

                  <Typography variant="h6" gutterBottom>Requirements</Typography>
                  <List dense>
                    {selectedJob.requirements.map((req, index) => (
                      <ListItem key={index}>
                        <ListItemText primary={`• ${req}`} />
                      </ListItem>
                    ))}
                  </List>

                  <Typography variant="h6" gutterBottom>Benefits</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {selectedJob.benefits.map((benefit, index) => (
                      <Chip key={index} label={benefit} variant="outlined" />
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>Job Details</Typography>
                    <Divider sx={{ mb: 2 }} />
                    
                    <Typography variant="body2" gutterBottom>
                      <strong>Location:</strong> {selectedJob.location}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Type:</strong> {selectedJob.type}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Salary:</strong> {formatSalary(selectedJob.salary)}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Remote:</strong> {selectedJob.remote ? 'Yes' : 'No'}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Posted:</strong> {selectedJob.posted}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      <strong>Match Score:</strong> {selectedJob.matchScore}%
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowJobDetails(false)}>Close</Button>
              <Button
                variant="outlined"
                startIcon={savedJobs.find(saved => saved.id === selectedJob.id) ? <Bookmark /> : <BookmarkBorder />}
                onClick={() => toggleSaveJob(selectedJob)}
              >
                {savedJobs.find(saved => saved.id === selectedJob.id) ? 'Saved' : 'Save Job'}
              </Button>
              <Button
                variant="contained"
                startIcon={<ApplyIcon />}
                onClick={() => {
                  handleApply(selectedJob.id);
                  setShowJobDetails(false);
                }}
                disabled={appliedJobs.has(selectedJob.id)}
              >
                {appliedJobs.has(selectedJob.id) ? 'Applied' : 'Apply Now'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default JobFinder;