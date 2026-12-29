
import { useState, useEffect } from "react";
import "./App.css";

const readStorage = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(() =>
    readStorage("vantor_messages")
  );
  const [savedChats, setSavedChats] = useState(() =>
    readStorage("vantor_chats")
  );
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("vantor_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("vantor_chats", JSON.stringify(savedChats));
  }, [savedChats]);

  function startNewChat() {
    if (messages.length > 0) {
      const firstMessage = messages.find(
        (item) => item.role === "user"
      );

      setSavedChats((prev) => [
        {
          id: Date.now(),
          title: firstMessage
            ? firstMessage.content.slice(0, 25)
            : "새 대화",
          messages
        },
        ...prev
      ]);
    }

    setMessages([]);
    setMessage("");
    setSidebarOpen(false);
  }

  function openChat(chat) {
    setMessages(chat.messages);
    setMessage("");
    setSidebarOpen(false);
  }

  async function sendMessage() {
    const userMessage = message.trim();

    if (!userMessage || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.reply ||
          data.error ||
          "서버 요청에 실패했습니다."
        );
      }

      if (!data.reply) {
        throw new Error("AI 응답이 비어 있습니다.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `오류: ${error.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  const quickActions = [
    ["📊", "데이터 분석", "다음 업무를 분석해줘: "],
    ["📝", "보고서 작성", "다음 내용을 보고서로 작성해줘: "],
    ["💼", "사업 전략", "다음 사업의 전략을 수립해줘: "],
    ["✉️", "이메일 작성", "다음 내용을 이메일로 작성해줘: "],
    ["⚙️", "업무 자동화", "다음 업무의 자동화 방법을 설계해줘: "]
  ];

  return (
    <div className="app">

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="메뉴 닫기"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <h2>VANTOR AI</h2>
            <p>INTELLIGENT WORKSPACE</p>
          </div>
          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="메뉴 닫기"
          >
            ×
          </button>
        </div>

        <button className="new-chat" onClick={startNewChat}>
          <span>＋</span> 새 대화
        </button>

        <div className="menu">
          <p className="section-label">WORKSPACE</p>

          <button className="menu-active" onClick={() => setSidebarOpen(false)}>
            ✦ AI 어시스턴트
          </button>

          <button onClick={() => {
            setMessage("다음 내용을 보고서로 작성해줘: ");
            setSidebarOpen(false);
          }}>
            ▤ 문서 작성
          </button>

          <button onClick={() => {
            setMessage("다음 데이터를 분석해줘: ");
            setSidebarOpen(false);
          }}>
            ▥ 데이터 분석
          </button>

          <button onClick={() => {
            setMessage("업무 계획을 만들어줘: ");
            setSidebarOpen(false);
          }}>
            ◉ 업무 관리
          </button>

          <button onClick={() => {
            setMessage("업무 자동화를 설계해줘: ");
            setSidebarOpen(false);
          }}>
            ↗ 자동화
          </button>
        </div>

        <div className="chat-history">
          <p className="section-label">CHAT HISTORY</p>

          {savedChats.length === 0 ? (
            <p className="history-empty">아직 저장된 대화가 없습니다.</p>
          ) : (
            savedChats.map((chat) => (
              <button
                key={chat.id}
                onClick={() => openChat(chat)}
              >
                💬 {chat.title}
              </button>
            ))
          )}
        </div>

        <div className="profile">
          <div className="avatar">V</div>
          <div>
            <strong>VANTOR USER</strong>
            <small>Personal Workspace</small>
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="메뉴 열기"
          >
            ☰
          </button>

          <div className="topbar-title">
            VANTOR AI <span>/ WORKSPACE</span>
          </div>

          <div className="system-status">
            <span className="status-dot" />
            SYSTEM ONLINE
          </div>
        </header>

        <section className="workspace">

          <div className="welcome">
            <span className="eyebrow">INTELLIGENT WORKSPACE</span>

            <h1>무엇을 도와드릴까요?</h1>

            <p>업무를 더 간단하게. 가능성을 더 크게.</p>
          </div>

          <div className="chat">

            {messages.length === 0 && (
              <div className="empty-chat">
                <div className="empty-icon">✦</div>
                <h3>무엇이든 시작해 보세요.</h3>
                <p>VANTOR AI가 업무를 도와드립니다.</p>
              </div>
            )}

            {messages.map((item, index) => (
              <div
                className={`chat-message ${item.role}`}
                key={index}
              >
                <div className="message-avatar">
                  {item.role === "user" ? "나" : "V"}
                </div>

                <div className="message-content">
                  <strong>
                    {item.role === "user" ? "나" : "VANTOR AI"}
                  </strong>
                  <p>{item.content}</p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="loading-message">
                <div className="loading-dots">
                  <span />
                  <span />
                  <span />
                </div>
                VANTOR AI가 답변을 작성하고 있습니다.
              </div>
            )}

          </div>

          <div className="composer">

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="VANTOR AI에게 업무를 요청하세요..."
              disabled={loading}
              rows={2}
            />

            <button
              className="send-button"
              onClick={sendMessage}
              disabled={loading || !message.trim()}
            >
              {loading ? "처리 중..." : "보내기 ↑"}
            </button>

            <div className="composer-hint">
              Enter로 전송 · Shift + Enter로 줄바꿈
            </div>

          </div>

          <div className="quick-actions">
            {quickActions.map(([icon, label, prompt]) => (
              <button
                key={label}
                onClick={() => setMessage(prompt)}
              >
                <span>{icon}</span>
                {label}
              </button>
            ))}
          </div>

        </section>

        <footer>
          VANTOR AI © 2026 · BUILT FOR BETTER WORK
        </footer>

      </main>
    </div>
  );
}

export default App;
