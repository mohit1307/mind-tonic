import { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  Trash2,
  RefreshCw,
  AlertCircle,
  Brain,
  Mic,
  MicOff,
  Volume2,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import aiService from '../services/aiService';
import ChatBubble from '../components/ai/ChatBubble';
import SuggestionChips from '../components/ai/SuggestionChips';
import Button from '../components/common/Button';

export default function AIAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setError('');
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join('');
        setInputValue(transcript);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error !== 'no-speech') {
          setError(`Microphone error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setError('');
      try {
        recognitionRef.current?.start();
      } catch (err) {
        console.warn('Speech recognition error:', err);
      }
    }
  };

  // Initialize with welcoming message
  useEffect(() => {
    const initialGreeting = {
      role: 'assistant',
      content: `Hello ${user?.name?.split(' ')[0] || 'there'}! I am your Mind Tonic AI Assistant.\n\nI can organize your timetable, create tasks with deadlines, reschedule sessions, and review your daily deliverables.\n\nTry speaking or typing: "Create my timetable for today" or "Add task: Study Java for 2 hours".`,
      timestamp: new Date().toISOString(),
      action: null,
    };
    setMessages([initialGreeting]);
  }, [user]);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputValue).trim();
    if (!text || loading) return;

    setError('');
    const userMsg = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await aiService.sendMessage(text, conversationId);
      const incomingMsg = response?.message || response?.data?.message;
      const cId = response?.conversationId || response?.data?.conversationId;

      if (cId) {
        setConversationId(cId);
      }
      if (incomingMsg) {
        setMessages((prev) => [...prev, incomingMsg]);
      } else if (response?.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: response.reply,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      setError(err.message || 'Failed to communicate with AI Assistant');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleConfirmAction = async (actionId) => {
    try {
      const result = await aiService.confirmAction(actionId);
      // Dispatch global task and timetable sync
      window.dispatchEvent(
        new CustomEvent('mindtonic:task-sync', { detail: { action: 'ai-action' } })
      );

      // Update local message action status to executed
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.action && msg.action.actionId === actionId) {
            return {
              ...msg,
              action: {
                ...msg.action,
                status: 'executed',
                result: result.data || result,
              },
            };
          }
          return msg;
        })
      );
    } catch (err) {
      setError(err.message || 'Failed to confirm action');
    }
  };

  const handleRejectAction = async (actionId) => {
    try {
      await aiService.rejectAction(actionId);
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.action && msg.action.actionId === actionId) {
            return {
              ...msg,
              action: {
                ...msg.action,
                status: 'rejected',
              },
            };
          }
          return msg;
        })
      );
    } catch (err) {
      setError(err.message || 'Failed to cancel action');
    }
  };

  const handleClearChat = () => {
    setConversationId(null);
    setMessages([
      {
        role: 'assistant',
        content: `Chat cleared. What would you like to work on next, ${user?.name?.split(' ')[0] || 'friend'}?`,
        timestamp: new Date().toISOString(),
        action: null,
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-7rem)] flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Assistant Header */}
      <div className="px-5 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0f172a] text-white flex items-center justify-center">
            <Brain size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
              Mind Tonic AI Assistant
            </h3>
            <p className="text-[11px] text-slate-500">Routine and task coordinator</p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 text-xs flex items-center gap-1 transition-colors duration-150 ease-out"
          title="Clear Conversation"
        >
          <Trash2 size={14} strokeWidth={1.75} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#f4f5f8]/50">
        {messages.map((msg, index) => (
          <ChatBubble
            key={msg._id || index}
            message={msg}
            onConfirmAction={handleConfirmAction}
            onRejectAction={handleRejectAction}
          />
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-600 pl-1">
            <Sparkles size={14} strokeWidth={1.75} className="animate-spin" />
            <span>AI is analyzing your schedule and tasks...</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle size={14} strokeWidth={1.75} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer: Suggestion Chips & Input */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2.5 flex-shrink-0">
        <SuggestionChips onSelect={(text) => handleSendMessage(text)} />

        {/* Listening Indicator */}
        {isListening && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-600" />
              <span className="font-medium">Listening... Speak into your microphone</span>
            </div>
            <button
              onClick={toggleListening}
              className="text-xs font-semibold underline hover:text-rose-900"
            >
              Stop
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Microphone Voice Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-lg border transition-colors duration-150 ease-out ${
              isListening
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
            }`}
            title={isListening ? 'Stop listening' : 'Voice Input'}
          >
            {isListening ? <MicOff size={16} strokeWidth={1.75} /> : <Mic size={16} strokeWidth={1.75} />}
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening to your voice...'
                : "Type or speak: 'Add task: Study Java for 2 hours'..."
            }
            className="flex-1 bg-[#f4f5f8] border border-slate-200 rounded-lg px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors duration-150 ease-out"
          />

          <Button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || loading}
            loading={loading}
            icon={Send}
            size="md"
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
}
