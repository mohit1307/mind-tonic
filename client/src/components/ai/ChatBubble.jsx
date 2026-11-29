import { useState } from 'react';
import { Brain, User, Volume2, VolumeX } from 'lucide-react';
import ActionCard from './ActionCard';

export default function ChatBubble({ message, onConfirmAction, onRejectAction }) {
  const isUser = message.role === 'user';
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message.content);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar - Rule 1: One dark accent (#0f172a), no gradients */}
      <div
        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-white ${
          isUser ? 'bg-[#0f172a]' : 'bg-slate-700'
        }`}
      >
        {isUser ? <User size={14} strokeWidth={1.75} /> : <Brain size={14} strokeWidth={1.75} />}
      </div>

      {/* Bubble Content - Rule 1 & Rule 6: nested corners */}
      <div
        className={`max-w-xl rounded-xl px-4 py-3 text-xs leading-relaxed ${
          isUser
            ? 'bg-[#0f172a] text-white'
            : 'bg-white border border-slate-200 text-slate-800'
        }`}
      >
        <div className="whitespace-pre-wrap">{message.content}</div>

        {/* Action Card */}
        {!isUser && message.action && (
          <ActionCard
            action={message.action}
            onConfirm={onConfirmAction}
            onReject={onRejectAction}
          />
        )}

        {/* Footer: Timestamp and TTS Speaker Button */}
        <div
          className={`flex items-center justify-between text-[10px] mt-2 pt-1.5 border-t ${
            isUser ? 'border-white/10 text-slate-300' : 'border-slate-100 text-slate-400'
          }`}
        >
          <span>
            {message.timestamp
              ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : ''}
          </span>

          {!isUser && (
            <button
              onClick={handleSpeak}
              className={`p-1 rounded transition-colors duration-150 ease-out flex items-center gap-1 ${
                isSpeaking
                  ? 'text-[#0f172a] bg-slate-100'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
              title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
            >
              {isSpeaking ? <VolumeX size={12} strokeWidth={1.75} /> : <Volume2 size={12} strokeWidth={1.75} />}
              <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
