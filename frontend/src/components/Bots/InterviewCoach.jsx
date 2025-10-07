import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Chip,
  LinearProgress,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Psychology,
  PlayArrow,
  Stop,
  Refresh,
  AccessTime,
  QuestionAnswer,
  TrendingUp,
  Lightbulb,
  Assessment,
  Code,
  People,
  School,
  Work,
  CheckCircle,
  Warning,
  Error,
  Mic,
  MicOff,
  Videocam,
  VideocamOff,
  VolumeUp,
  ArrowBack
} from '@mui/icons-material';
import { useBotContext } from '../BotRouter';

const InterviewCoach = () => {
  const { goToMain } = useBotContext();
  const [activeTab, setActiveTab] = useState(0);
  const [selectedType, setSelectedType] = useState('behavioral');
  const [selectedLevel, setSelectedLevel] = useState('entry');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [sessionActive, setSessionActive] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [recording, setRecording] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const timerRef = useRef(null);

  const interviewTypes = [
    { value: 'behavioral', label: 'Behavioral', icon: <People /> },
    { value: 'technical', label: 'Technical', icon: <Code /> },
    { value: 'case-study', label: 'Case Study', icon: <Assessment /> },
    { value: 'leadership', label: 'Leadership', icon: <School /> }
  ];

  const experienceLevels = [
    { value: 'entry', label: 'Entry Level (0-2 years)' },
    { value: 'mid', label: 'Mid Level (3-5 years)' },
    { value: 'senior', label: 'Senior Level (6+ years)' },
    { value: 'executive', label: 'Executive Level' }
  ];

  const sampleQuestions = {
    behavioral: {
      entry: [
        "Tell me about a time when you had to work with a difficult team member.",
        "Describe a situation where you had to learn something new quickly.",
        "Give me an example of a goal you set and how you achieved it.",
        "Tell me about a time when you made a mistake and how you handled it."
      ],
      mid: [
        "Describe a time when you had to lead a project without formal authority.",
        "Tell me about a challenging decision you had to make with limited information.",
        "Give me an example of how you handled conflicting priorities.",
        "Describe a time when you had to influence others to accept your idea."
      ],
      senior: [
        "Tell me about a time when you had to restructure a team or process.",
        "Describe how you've mentored junior team members.",
        "Give me an example of how you've driven innovation in your organization.",
        "Tell me about a time when you had to deliver bad news to stakeholders."
      ]
    },
    technical: {
      entry: [
        "Explain the difference between a process and a thread.",
        "What is the time complexity of searching in a binary search tree?",
        "How would you implement a simple cache?",
        "Explain what happens when you type a URL in a browser."
      ],
      mid: [
        "Design a system to handle 1 million concurrent users.",
        "How would you optimize a slow database query?",
        "Explain microservices architecture and its trade-offs.",
        "How would you implement a rate limiting system?"
      ],
      senior: [
        "Design a distributed cache system like Redis.",
        "How would you architect a real-time messaging system?",
        "Explain your approach to system monitoring and alerting.",
        "How do you ensure data consistency in a distributed system?"
      ]
    }
  };

  useEffect(() => {
    if (sessionActive && !timerRef.current) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else if (!sessionActive && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [sessionActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getRandomQuestion = () => {
    const questions = sampleQuestions[selectedType]?.[selectedLevel] || sampleQuestions.behavioral.entry;
    return questions[Math.floor(Math.random() * questions.length)];
  };

  const startSession = () => {
    const question = getRandomQuestion();
    setCurrentQuestion(question);
    setSessionActive(true);
    setTimeElapsed(0);
    setUserAnswer('');
    setFeedback(null);
  };

  const endSession = async () => {
    setSessionActive(false);
    setAnalyzing(true);

    // Simulate API call for feedback analysis
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockFeedback = {
      overall: Math.floor(Math.random() * 30) + 70, // 70-100
      breakdown: {
        clarity: Math.floor(Math.random() * 30) + 70,
        relevance: Math.floor(Math.random() * 30) + 70,
        structure: Math.floor(Math.random() * 30) + 70,
        confidence: Math.floor(Math.random() * 30) + 70
      },
      strengths: [
        'Clear communication and well-structured response',
        'Good use of specific examples',
        'Demonstrated problem-solving approach'
      ],
      improvements: [
        'Could provide more quantifiable results',
        'Consider using the STAR method more explicitly',
        'Add more detail about lessons learned'
      ],
      suggestions: [
        'Practice using the STAR method (Situation, Task, Action, Result)',
        'Prepare specific metrics and outcomes for your examples',
        'Work on maintaining eye contact and confident body language'
      ]
    };

    setFeedback(mockFeedback);
    setAnalyzing(false);
    setShowFeedback(true);

    // Add to session history
    const newSession = {
      id: Date.now(),
      date: new Date().toLocaleDateString(),
      type: selectedType,
      level: selectedLevel,
      question: currentQuestion,
      answer: userAnswer,
      duration: timeElapsed,
      score: mockFeedback.overall
    };
    setSessionHistory(prev => [newSession, ...prev]);
  };

  const nextQuestion = () => {
    const question = getRandomQuestion();
    setCurrentQuestion(question);
    setUserAnswer('');
    setTimeElapsed(0);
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

  const renderPracticeTab = () => (
    <Grid container spacing={3}>
      {/* Settings */}
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Interview Setup
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Interview Type</InputLabel>
              <Select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                disabled={sessionActive}
              >
                {interviewTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {type.icon}
                      {type.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Experience Level</InputLabel>
              <Select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                disabled={sessionActive}
              >
                {experienceLevels.map((level) => (
                  <MenuItem key={level.value} value={level.value}>
                    {level.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {!sessionActive ? (
              <Button
                variant="contained"
                size="large"
                fullWidth
                startIcon={<PlayArrow />}
                onClick={startSession}
              >
                Start Practice Session
              </Button>
            ) : (
              <Box sx={{ display: 'flex', gap: 1, flexDirection: 'column' }}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<Refresh />}
                  onClick={nextQuestion}
                >
                  Next Question
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  startIcon={<Stop />}
                  onClick={endSession}
                  disabled={!userAnswer.trim()}
                >
                  End Session
                </Button>
              </Box>
            )}

            {sessionActive && (
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Chip
                  icon={<AccessTime />}
                  label={`Time: ${formatTime(timeElapsed)}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Recording Controls */}
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Recording Options
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Button
                variant={recording ? "contained" : "outlined"}
                startIcon={recording ? <MicOff /> : <Mic />}
                onClick={() => setRecording(!recording)}
                disabled={!sessionActive}
                color={recording ? "error" : "primary"}
              >
                {recording ? 'Stop Recording' : 'Record Audio'}
              </Button>
            </Box>
            
            <Typography variant="body2" color="text.secondary">
              Recording helps provide more detailed feedback on your verbal communication
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Question & Answer */}
      <Grid item xs={12} md={8}>
        <Card sx={{ minHeight: 400 }}>
          <CardContent>
            {!sessionActive ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Psychology sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  Ready to Practice?
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Select your interview type and experience level, then start your practice session.
                </Typography>
              </Box>
            ) : (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">Interview Question</Typography>
                  <Chip
                    label={`${selectedType} - ${selectedLevel}`}
                    size="small"
                    variant="outlined"
                  />
                </Box>
                
                <Paper sx={{ p: 3, mb: 3, bgcolor: 'action.hover' }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    <QuestionAnswer sx={{ mr: 1, verticalAlign: 'middle' }} />
                    Question:
                  </Typography>
                  <Typography variant="body1">
                    {currentQuestion}
                  </Typography>
                </Paper>

                <Typography variant="h6" gutterBottom>
                  Your Answer:
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={8}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here... Use the STAR method: Situation, Task, Action, Result"
                  variant="outlined"
                />

                <Box sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    💡 Tip: Use specific examples and quantify your results when possible
                  </Typography>
                </Box>
              </>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderHistoryTab = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Practice History
      </Typography>
      
      {sessionHistory.length === 0 ? (
        <Alert severity="info">
          No practice sessions yet. Start practicing to see your progress!
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {sessionHistory.map((session) => (
            <Grid item xs={12} md={6} key={session.id}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {session.type} Interview
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {session.date} • {session.level} • {formatTime(session.duration)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getScoreIcon(session.score)}
                      <Typography variant="h6" color={`${getScoreColor(session.score)}.main`}>
                        {session.score}%
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Typography variant="body2" sx={{ mb: 1, fontWeight: 'medium' }}>
                    Question:
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {session.question}
                  </Typography>
                  
                  <LinearProgress
                    variant="determinate"
                    value={session.score}
                    color={getScoreColor(session.score)}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  const renderTipsTab = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <Lightbulb sx={{ mr: 1, verticalAlign: 'middle' }} />
              General Tips
            </Typography>
            
            <List>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Use the STAR Method"
                  secondary="Structure your answers with Situation, Task, Action, Result"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Be Specific"
                  secondary="Include concrete examples and quantifiable results"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Practice Active Listening"
                  secondary="Make sure you understand the question before answering"
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <CheckCircle color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Show Growth Mindset"
                  secondary="Demonstrate how you learn from challenges and failures"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <TrendingUp sx={{ mr: 1, verticalAlign: 'middle' }} />
              Behavioral Interview Tips
            </Typography>
            
            <List>
              <ListItem>
                <ListItemText
                  primary="Prepare Your Stories"
                  secondary="Have 5-7 detailed examples ready that showcase different skills"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Focus on Your Role"
                  secondary="Emphasize what YOU did, not what the team accomplished"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Include Challenges"
                  secondary="Don't shy away from discussing obstacles and how you overcame them"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="End with Impact"
                  secondary="Always conclude with the positive result or lesson learned"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>

        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <Code sx={{ mr: 1, verticalAlign: 'middle' }} />
              Technical Interview Tips
            </Typography>
            
            <List>
              <ListItem>
                <ListItemText
                  primary="Think Out Loud"
                  secondary="Verbalize your thought process as you work through problems"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Ask Clarifying Questions"
                  secondary="Make sure you understand the requirements before coding"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Start with Brute Force"
                  secondary="Get a working solution first, then optimize"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Test Your Code"
                  secondary="Walk through your solution with example inputs"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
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
          <Psychology color="primary" />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Interview Coach
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Practice interviews and get AI-powered feedback
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
          <Tab label="Practice" />
          <Tab label="History" />
          <Tab label="Tips" />
        </Tabs>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {activeTab === 0 && renderPracticeTab()}
        {activeTab === 1 && renderHistoryTab()}
        {activeTab === 2 && renderTipsTab()}
      </Box>

      {/* Feedback Dialog */}
      <Dialog
        open={showFeedback}
        onClose={() => setShowFeedback(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Assessment color="primary" />
            Interview Feedback
          </Box>
        </DialogTitle>
        <DialogContent>
          {analyzing ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <LinearProgress sx={{ mb: 2 }} />
              <Typography>Analyzing your response...</Typography>
            </Box>
          ) : feedback ? (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  {getScoreIcon(feedback.overall)}
                  <Typography variant="h4" color={`${getScoreColor(feedback.overall)}.main`}>
                    {feedback.overall}%
                  </Typography>
                  <Typography variant="h6">Overall Score</Typography>
                </Box>
                
                <Grid container spacing={2}>
                  {Object.entries(feedback.breakdown).map(([category, score]) => (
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
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom color="success.main">
                  <CheckCircle sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Strengths
                </Typography>
                <List dense>
                  {feedback.strengths.map((strength, index) => (
                    <ListItem key={index}>
                      <ListItemText primary={strength} />
                    </ListItem>
                  ))}
                </List>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom color="warning.main">
                  <TrendingUp sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Areas for Improvement
                </Typography>
                <List dense>
                  {feedback.improvements.map((improvement, index) => (
                    <ListItem key={index}>
                      <ListItemText primary={improvement} />
                    </ListItem>
                  ))}
                </List>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom color="info.main">
                  <Lightbulb sx={{ mr: 1, verticalAlign: 'middle' }} />
                  Suggestions for Next Time
                </Typography>
                <List dense>
                  {feedback.suggestions.map((suggestion, index) => (
                    <ListItem key={index}>
                      <ListItemText 
                        primary={`${index + 1}. ${suggestion}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </Grid>
            </Grid>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowFeedback(false)}>Close</Button>
          <Button variant="contained" onClick={() => {
            setShowFeedback(false);
            startSession();
          }}>
            Practice Again
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default InterviewCoach;