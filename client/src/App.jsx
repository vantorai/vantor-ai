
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
  }

  function openChat(chat) {
    setMessages(chat.messages);
    setMessage("");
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
      // 배포 후에는 현재 사이트의 서버로 자동 연결
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.reply || data.error || "서버 요청에 실패했습니다."
        );
      }

      if (!data.reply) {
        throw new Error("AI 응답이 비어 있습니다.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply }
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
    ["📊 데이터 분석", "다음 업무를 분석해줘: "],
    ["📝 보고서 작성", "다음 내용을 보고서로 작성해줘: "],
    ["💼 사업 전략", "다음 사업의 전략을 수립해줘: "],
    ["✉️ 이메일 작성", "다음 내용을 이메일로 작성해줘: "],
    ["⚙️ 업무 자동화", "다음 업무의 자동화 방법을 설계해줘: "]
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>VANTOR AI</h2>
        <p className="sub">YOUR AI WORKSPACE</p>

        <button className="new-chat" onClick={startNewChat}>
          + 새 대화
        </button>

        <div className="menu">
          <p>WORKSPACE</p>
          <button>✦ AI 어시스턴트</button>
          <button onClick={() => setMessage("보고서를 작성해줘: ")}>
            ▤ 문서 작성
          </button>
          <button onClick={() => setMessage("데이터를 분석해줘: ")}>
            ▥ 데이터 분석
          </button>
          <button onClick={() => setMessage("업무 계획을 만들어줘: ")}>
            ◉ 업무 관리
          </button>
          <button onClick={() => setMessage("업무 자동화를 설계해줘: ")}>
            ↗ 자동화
          </button>
        </div>

        <div className="chat-history">
          <p>CHAT HISTORY</p>
          {savedChats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => openChat(chat)}
            >
              💬 {chat.title}
            </button>
          ))}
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
        <header>
          VANTOR AI / WORKSPACE
          <span>● SYSTEM ONLINE</span>
        </header>

        <section className="workspace">
          <div className="welcome">
            <span>INTELLIGENT WORKSPACE</span>
            <h1>무엇을 도와드릴까요?</h1>
            <p>업무를 더 간단하게. 가능성을 더 크게.</p>
          </div>

          <div className="chat">
            {messages.length === 0 && (
              <p className="empty-chat">
                VANTOR AI에게 무엇이든 질문하세요.
              </p>
            )}

            {messages.map((item, index) => (
              <div className="chat-message" key={index}>
                <strong>
                  {item.role === "user" ? "나" : "VANTOR AI"}
                </strong>
                <p>{item.content}</p>
              </div>
            ))}

            {loading && (
              <p>VANTOR AI가 답변을 작성하고 있습니다...</p>
            )}
          </div>

          <div className="input-area">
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
            />

            <button
              onClick={sendMessage}
              disabled={loading || !message.trim()}
            >
              {loading ? "처리 중..." : "보내기 ↑"}
            </button>
          </div>

          <div className="quick-actions">
            {quickActions.map(([label, prompt]) => (
              <button
                key={label}
                onClick={() => setMessage(prompt)}
              >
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
