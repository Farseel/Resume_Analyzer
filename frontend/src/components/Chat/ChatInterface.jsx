import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  TextField, 
  Button, 
  Paper,
  Typography,
  List,
  ListItem,
  Avatar,
  Chip,
  IconButton,
  InputAdornment,
  Tooltip,
  Divider,
  CircularProgress
} from '@mui/material';
import { 
  Send, 
  SmartToy,
  Person,
  UploadFile,
  ContentCopy,
  RestartAlt,
  Analytics,
  Edit,
  Psychology,
  Search,
  Lightbulb
} from '@mui/icons-material';
import { useBotContext } from '../BotRouter';

const ChatInterface = () => {
  const { switchBot } = useBotContext();
  
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your AI Resume Assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const botOptions = [
    { 
      key: 'ats-scorer', 
      label: 'ATS Scorer', 
      icon: <Analytics />,
      description: 'Check your resume\'s ATS compatibility'
    },
    { 
      key: 'resume-builder', 
      label: 'Resume Builder', 
      icon: <Edit />,
      description: 'Build a professional resume'
    },
    { 
      key: 'interview-coach', 
      label: 'Interview Coach', 
      icon: <Psychology />,
      description: 'Practice mock interviews'
    },
    { 
      key: 'job-finder', 
      label: 'Job Finder', 
      icon: <Search />,
      description: 'Find relevant job opportunities'
    },
    { 
      key: 'career-advisor', 
      label: 'Career Advisor', 
      icon: <Lightbulb />,
      description: 'Get career guidance and advice'
    }
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(), // Use timestamp for unique ID
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setSending(true);

    // Simulate bot response with more varied responses
    setTimeout(() => {
      const responses = [
        "I'd be happy to help you with that! Let me know more details about what you need.",
        "That's a great question! I can assist you with resume optimization, job search strategies, or interview preparation.",
        "I understand you're looking for career assistance. Would you like to use one of my specialized tools? Try clicking on the bot chips above!",
        "Thanks for your message! I can help with ATS scoring, resume building, interview coaching, job finding, or career advice. What interests you most?",
        "Let me help you with that! You can also try my specialized features using the buttons above for more focused assistance."
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const botResponse = {
        id: Date.now() + 1,
        text: randomResponse,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setSending(false);
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Box sx={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: 0 // This is important for flex children
    }}>
      <Paper sx={{ p: 2, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider',
        background: (t) => (t.palette.mode === 'dark' ? 'rgba(15, 23, 42, 0.6)' : 'rgba(255,255,255,0.8)'),
        backdropFilter: 'saturate(180%) blur(8px)',
        flexShrink: 0 // Prevent this from shrinking
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <SmartToy color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            AI Resume Assistant
          </Typography>
          <Chip 
            label="LIVE CHAT" 
            color="success" 
            size="small" 
            variant="outlined"
            sx={{ ml: 'auto' }}
          />
        </Box>
        <Typography variant="body2" color="text.secondary">
          Your intelligent career companion - Ask me anything about resumes, jobs, or career advice!
        </Typography>
      </Paper>

      <Paper sx={{ px: 2, py: 1, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {botOptions.map((bot) => (
            <Tooltip key={bot.key} title={bot.description}>
              <Chip 
                icon={bot.icon}
                label={bot.label} 
                variant="outlined" 
                size="small"
                clickable
                onClick={() => switchBot(bot.key)}
                sx={{
                  '&:hover': {
                    backgroundColor: 'primary.light',
                    color: 'primary.contrastText'
                  }
                }}
              />
            </Tooltip>
          ))}
        </Box>
      </Paper>

      <Box ref={scrollRef} sx={{ 
        flex: 1, 
        overflow: 'auto', 
        p: 2,
        minHeight: 0, // Important for proper scrolling
        display: 'flex',
        flexDirection: 'column'
      }}>
        <List sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {messages.map((message) => (
            <ListItem key={message.id} disableGutters sx={{ display: 'flex', justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start' }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1, maxWidth: '75%', flexDirection: message.sender === 'user' ? 'row-reverse' : 'row' }}>
                <Avatar sx={{ bgcolor: message.sender === 'user' ? 'primary.main' : 'secondary.main', width: 32, height: 32 }}>
                  {message.sender === 'user' ? <Person fontSize="small" /> : <SmartToy fontSize="small" />}
                </Avatar>
                <Paper sx={{ px: 1.5, py: 1, borderRadius: 2, borderTopLeftRadius: message.sender === 'user' ? 2 : 0, borderTopRightRadius: message.sender === 'user' ? 0 : 2,
                  bgcolor: message.sender === 'user' ? 'primary.main' : 'background.paper', color: message.sender === 'user' ? 'white' : 'text.primary',
                  border: '1px solid', borderColor: message.sender === 'user' ? 'transparent' : 'divider'
                }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {message.text}
                  </Typography>
                </Paper>
              </Box>
            </ListItem>
          ))}
          {sending && (
            <ListItem disableGutters>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                <CircularProgress size={16} />
                <Typography variant="caption">Thinking...</Typography>
              </Box>
            </ListItem>
          )}
        </List>
      </Box>

      <Paper sx={{ 
        px: 2, 
        py: 1.5, 
        borderRadius: 0, 
        borderTop: '1px solid', 
        borderColor: 'divider',
        flexShrink: 0, // Prevent this from shrinking
        backgroundColor: 'background.paper'
      }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type your message here... Ask about resumes, interviews, jobs, or career advice!"
            variant="outlined"
            size="small"
            disabled={sending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              }
            }}
          />
          <Button 
            variant="contained" 
            onClick={handleSendMessage} 
            disabled={!inputValue.trim() || sending}
            startIcon={sending ? <CircularProgress size={16} /> : <Send />}
            sx={{ 
              minWidth: 100,
              height: 40,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            {sending ? 'Sending...' : 'Send'}
          </Button>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          <Typography variant="caption" color="text.secondary">
            💡 Quick actions:
          </Typography>
          <Button size="small" variant="text" onClick={() => setInputValue("Analyze my resume for ATS compatibility")}>
            Analyze Resume
          </Button>
          <Button size="small" variant="text" onClick={() => setInputValue("Help me find relevant jobs")}>
            Find Jobs
          </Button>
          <Button size="small" variant="text" onClick={() => setInputValue("Practice interview questions")}>
            Mock Interview
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatInterface;
