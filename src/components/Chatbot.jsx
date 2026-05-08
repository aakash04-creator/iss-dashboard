import { useState, useEffect, useRef, useCallback } from 'react';
import { lsGet, lsSet } from '../utils/helpers';

const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const HF_MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';

function buildSystemPrompt(issData, newsData) {
  const pos = issData?.position;
  const people = issData?.people;

  let context = '=== DASHBOARD DATA (ONLY USE THIS TO ANSWER) ===\n\n';

  // ISS data
  context += '## ISS Status\n';
  if (pos) {
    context += `- Latitude: ${pos.latitude?.toFixed(4)}°\n`;
    context += `- Longitude: ${pos.longitude?.toFixed(4)}°\n`;
    context += `- Speed: ~${Math.round(pos.speed || 27600).toLocaleString()} km/h\n`;
    context += `- Tracked positions: ${issData.positionsCount}\n`;
  } else {
    context += '- ISS position data not available\n';
  }

  if (people) {
    context += `- People in space: ${people.number}\n`;
    if (people.people?.length > 0) {
      context += `- Astronauts: ${people.people.map(p => `${p.name} (${p.craft})`).join(', ')}\n`;
    }
  }

  // News data
  context += '\n## News Articles\n';
  let articleCount = 0;
  for (const [cat, articles] of Object.entries(newsData || {})) {
    if (!articles || articles.length === 0) continue;
    context += `\n### ${cat.toUpperCase()} (${articles.length} articles)\n`;
    articles.slice(0, 5).forEach((a, i) => {
      context += `${i + 1}. "${a.title}" - ${a.source?.name || 'Unknown'} (${a.publishedAt?.slice(0, 10) || 'N/A'})\n`;
      if (a.description) context += `   Summary: ${a.description?.slice(0, 150)}\n`;
    });
    articleCount += articles.length;
  }
  context += `\nTotal news articles in dashboard: ${articleCount}\n`;

  context += '\n=== END OF DASHBOARD DATA ===\n\n';
  context += 'IMPORTANT: You MUST ONLY answer questions based on the dashboard data above. ';
  context += 'Do NOT use any outside knowledge. If information is not in the dashboard, say "That information is not in my dashboard data." ';
  context += 'Keep answers concise and helpful.';

  return context;
}

export default function Chatbot({ issData, newsData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => lsGet('chat_messages') || [
    { role: 'bot', text: '👋 Hi! I\'m your dashboard AI. I can only answer questions about the current ISS position, speed, astronauts, and news articles shown in this dashboard. What would you like to know?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const trimmed = messages.slice(-30);
    lsSet('chat_messages', trimmed);
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text) return;

    setInput('');
    const userMsg = { role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const systemPrompt = buildSystemPrompt(issData, newsData);

      // Build conversation history for Mistral format
      const history = messages.slice(-8).map(m =>
        m.role === 'user'
          ? `[INST] ${m.text} [/INST]`
          : m.text
      ).join('\n');

      const prompt = `<s>[INST] <<SYS>>\n${systemPrompt}\n<</SYS>>\n\n${history}\n[INST] ${text} [/INST]`;

      const response = await fetch(
        `https://api-inference.huggingface.co/models/${HF_MODEL}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              max_new_tokens: 300,
              temperature: 0.3,
              return_full_text: false,
            },
          }),
        }
      );

      if (!response.ok) throw new Error(`HF API error: ${response.status}`);
      const data = await response.json();

      let botText = '';
      if (Array.isArray(data) && data[0]?.generated_text) {
        botText = data[0].generated_text.trim();
      } else if (data.error) {
        botText = `⚠️ Model error: ${data.error}. Please check your HF token.`;
      } else {
        botText = 'Sorry, I could not process that request.';
      }

      // Clean up any repeated instruction tags
      botText = botText.replace(/\[INST\].*?\[\/INST\]/gs, '').trim();

      setMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'bot',
        text: `⚠️ Error: ${err.message}. Make sure your VITE_AI_TOKEN is set correctly.`
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [input, messages, issData, newsData]);

  function clearChat() {
    setMessages([{
      role: 'bot',
      text: '🗑️ Chat cleared! Ask me anything about the dashboard data.'
    }]);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <>
      {/* Floating button */}
      <button className="chat-fab" onClick={() => setIsOpen(o => !o)} title="Open AI Chat">
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div>
              <div className="chat-title">🤖 Dashboard AI</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                Mistral-7B • Dashboard data only
              </div>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className="btn btn-icon"
                onClick={clearChat}
                title="Clear chat"
                style={{ fontSize: '0.75rem' }}
              >
                🗑️
              </button>
              <button
                className="btn btn-icon"
                onClick={() => setIsOpen(false)}
                style={{ fontSize: '0.75rem' }}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="typing-indicator">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <textarea
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about ISS or news..."
              rows={2}
            />
            <button
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={!input.trim() || isTyping}
              style={{ alignSelf: 'flex-end' }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
