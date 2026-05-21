import { useState, useRef, useEffect } from 'react';
import { sendMessageToBot, type Message } from '../api/chat';
import './Chatbot.css';

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Send all conversation history to maintain context
      const botReply = await sendMessageToBot([...messages, userMessage]);
      setMessages((prev) => [...prev, botReply]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '죄송합니다. 오류가 발생했습니다. 잠시 후 다시 시도해주세요.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-wrapper">
      <div className="chatbot-container">
        <div className="chatbot-header">
          <h2>📚 영어 단어 퀴즈 챗봇</h2>
          <p>원하시는 주제나 난이도를 알려주시면 단어와 퀴즈를 제공합니다.</p>
        </div>
        
        <div className="chatbot-messages">
          {messages.length === 0 && (
            <div className="chatbot-empty-state">
              <div className="bot-avatar-large">🤖</div>
              <p className="welcome-text">안녕하세요!<br/>어떤 주제나 난이도로 영어 단어를 배우고 싶으신가요?</p>
              <div className="suggestion-chips">
                <button onClick={() => setInput('초급 비즈니스 영어')}>초급 비즈니스 영어</button>
                <button onClick={() => setInput('여행갈 때 쓰는 필수 단어')}>여행 필수 단어</button>
                <button onClick={() => setInput('토익 고급 단어')}>토익 고급 단어</button>
              </div>
            </div>
          )}
          
          {messages.map((msg, idx) => (
            <div key={idx} className={`message-row ${msg.role}`}>
              {msg.role === 'assistant' && <div className="bot-avatar">🤖</div>}
              <div className={`message-bubble ${msg.role}`}>
                {msg.content.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="message-row assistant">
              <div className="bot-avatar">🤖</div>
              <div className="message-bubble loading">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-input-form" onSubmit={handleSend}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="예: 스포츠 관련 기초 단어 알려줘"
            disabled={loading}
          />
          <button type="submit" disabled={!input.trim() || loading} className={input.trim() ? 'active' : ''}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor"/>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
