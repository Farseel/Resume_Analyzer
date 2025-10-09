import React, { useState, useContext, createContext } from 'react';
import { Box, Paper, Typography, Button, Chip, Tooltip } from '@mui/material';
import { 
  Analytics,
  Edit, 
  Psychology,
  Search,
  Lightbulb,
  ArrowBack,
  SmartToy
} from '@mui/icons-material';

// Import the actual bot components
// All components restored successfully
import ATSScorer from './Bots/ATSScorer';
import ResumeBuilder from './Bots/ResumeBuilder_AI'; // Updated to use text-based AI Resume Builder
import InterviewCoach from './Bots/InterviewCoach';
import JobFinder from './Bots/JobFinder';
import CareerAdvisor from './Bots/CareerAdvisor';
import ChatInterface from './Chat/ChatInterface'; // Import the real ChatInterface

// Create context for bot management
const BotContext = createContext();

export const useBotContext = () => {
  const context = useContext(BotContext);
  if (!context) {
    throw new Error('useBotContext must be used within a BotProvider');
  }
  return context;
};

// Simple Chat Interface Component
const SimpleChatInterface = () => {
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

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    setSending(true);

    // Simulate bot response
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

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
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

      {/* Bot Options */}
      <Paper sx={{ px: 2, py: 1, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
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

      {/* Chat Messages */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {messages.map((message) => (
          <Box key={message.id} sx={{ 
            display: 'flex', 
            justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
            mb: 2
          }}>
            <Box sx={{ 
              maxWidth: '75%',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 1,
              flexDirection: message.sender === 'user' ? 'row-reverse' : 'row'
            }}>
              <Box sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: message.sender === 'user' ? 'primary.main' : 'secondary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                {message.sender === 'user' ? '👤' : '🤖'}
              </Box>
              <Paper sx={{ 
                px: 2, 
                py: 1, 
                borderRadius: 2,
                borderTopLeftRadius: message.sender === 'user' ? 2 : 0,
                borderTopRightRadius: message.sender === 'user' ? 0 : 2,
                backgroundColor: message.sender === 'user' ? 'primary.main' : 'background.paper',
                color: message.sender === 'user' ? 'white' : 'text.primary'
              }}>
                <Typography variant="body2">
                  {message.text}
                </Typography>
              </Paper>
            </Box>
          </Box>
        ))}
        {sending && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary', mb: 2 }}>
            <Typography variant="caption">🤖 Thinking...</Typography>
          </Box>
        )}
      </Box>

      {/* Input Area */}
      <Paper sx={{ p: 2, borderRadius: 0, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSendMessage();
              }
            }}
            placeholder="Type your message here..."
            disabled={sending}
            style={{
              flex: 1,
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '8px',
              outline: 'none'
            }}
          />
          <Button 
            variant="contained" 
            onClick={handleSendMessage} 
            disabled={!inputValue.trim() || sending}
            sx={{ minWidth: 80 }}
          >
            {sending ? '...' : 'Send'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

// Simple Bot Component
const SimpleBotComponent = ({ botType, onBack }) => {
  const getBotInfo = () => {
    switch (botType) {
      case 'ats-scorer':
        return { icon: <Analytics />, title: 'ATS Scorer', description: 'Analyze your resume\'s ATS compatibility' };
      case 'resume-builder':
        return { icon: <Edit />, title: 'Resume Builder', description: 'Create a professional resume' };
      case 'interview-coach':
        return { icon: <Psychology />, title: 'Interview Coach', description: 'Practice mock interviews' };
      case 'job-finder':
        return { icon: <Search />, title: 'Job Finder', description: 'Search for job opportunities' };
      case 'career-advisor':
        return { icon: <Lightbulb />, title: 'Career Advisor', description: 'Get career guidance' };
      default:
        return { icon: <SmartToy />, title: 'Bot', description: 'Specialized assistant' };
    }
  };

  const botInfo = getBotInfo();

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={onBack}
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
          {botInfo.icon}
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {botInfo.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {botInfo.description}
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Bot Content */}
      <Box sx={{ flex: 1, p: 3, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center', maxWidth: 600 }}>
          {botInfo.icon && React.cloneElement(botInfo.icon, { sx: { fontSize: 64, color: 'primary.main', mb: 2 } })}
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
            {botInfo.title}
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            This is the {botInfo.title} interface. The full functionality will be available soon!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Click "Back to Chat" to return to the main interface.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

const BotRouter = () => {
  const [activeBot, setActiveBot] = useState('main');

  const switchBot = (botKey) => {
    setActiveBot(botKey);
  };

  const goToMain = () => {
    setActiveBot('main');
  };

  const contextValue = {
    activeBot,
    switchBot,
    goToMain
  };

  return (
    <BotContext.Provider value={contextValue}>
      <Box sx={{ 
        height: '100%', 
        display: 'flex', 
        flexDirection: 'column',
        minHeight: 0,
        overflow: 'hidden'
      }}>
        {activeBot === 'main' ? (
          <ChatInterface />
        ) : activeBot === 'ats-scorer' ? (
          <ATSScorer />
        ) : activeBot === 'resume-builder' ? (
          <ResumeBuilder />
        ) : activeBot === 'interview-coach' ? (
          <InterviewCoach />
        ) : activeBot === 'job-finder' ? (
          <JobFinder />
        ) : activeBot === 'career-advisor' ? (
          <CareerAdvisor />
        ) : (
          <SimpleBotComponent botType={activeBot} onBack={goToMain} />
        )}
      </Box>
    </BotContext.Provider>
  );
};

export default BotRouter;