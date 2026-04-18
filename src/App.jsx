import { useState, useRef, useEffect } from 'react'
import './App.css'

function App() {
  const [input, setInput] = useState("");
  const [userMsg, setUserMsg] = useState([]);
  const [lastAIQuestion, setLastAIQuestion] = useState("");
  const inputRef = useRef(null);
  const chatEndRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const API_KEY = import.meta.env.VITE_API_KEY;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ 
      behavior: "smooth",
      block: "end",
     });
  }, [userMsg]);

  const getAIResponse = async (messages) => {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: messages,
      }),
    });

    const data = await res.json();

    if (data.error) {
      return data.error.message;
    }

    return data.choices?.[0]?.message?.content || "No response 😢";
  };

  const handleSuggestion = (text) => {
    setInput("");
    handleClickWithText(text);
  };
  const handleClickWithText = async (text) => {
      if (!text.trim()) return;

      const newMessages = [
        ...userMsg,
        { role: "user", content: text },
      ];

      setUserMsg(newMessages);

      // typing
      setUserMsg((prev) => [
        ...prev,
        { role: "assistant", content: "Typing" },
      ]);

      setLoading(true);
      const aiText = await getAIResponse(newMessages);
      setLoading(false);

      setUserMsg((prev) => {
        const updated = [...prev];
        updated.pop();
        return [...updated, { role: "assistant", content: aiText }];
      });

      inputRef.current?.focus();
    };
  const handleClick = async () => {
    if (!input.trim()) {
      alert("First fill the input");
      return;
    }

    const currentInput = input;
    setInput("");

    const newMessages = [
      ...userMsg,
      { role: "user", content: currentInput },
    ];

    setUserMsg(newMessages);

    // typing show karo
    setUserMsg((prev) => [
      ...prev,
      { role: "assistant", content: "Typing" },
    ]);

    setLoading(true);
    const aiText = await getAIResponse(newMessages);
    setLoading(false);

    // typing remove + real msg add
    setUserMsg((prev) => {
      const updated = [...prev];
      updated.pop();
      return [...updated, { role: "assistant", content: aiText }];
    });
    inputRef.current?.focus();
  };


  return (
    <>
      <section className='myChatbot'>
        <div className='chatBotContainer'>
          <div className='chatBotTopHeader'>
            <img src='https://cdn-icons-png.freepik.com/512/8943/8943377.png' />
            <div className='bot-name'>
              <h3>LeadBot</h3>
              <span> <span className='greenDot'></span>Online Now</span>
            </div>
          </div>
          <div className='chatArea'>
            <div className='chatcontent'>
              {userMsg.length === 0 ? (
                <div className="welcomeScreen">
                  <h3>Hi 👋 I'm your AI Assistant</h3>
                  <p>Ask me anything!</p>

                  {/* 🔥 Suggestions */}
                  <div className="suggestions">
                    <button onClick={() => handleSuggestion("Write a message")}>
                      Write a message
                    </button>

                    <button onClick={() => handleSuggestion("Explain React")}>
                      Explain React
                    </button>

                    <button onClick={() => handleSuggestion("Help me with coding")}>
                      Help me with coding
                    </button>
                  </div>
                </div>
              ) : (
              userMsg.map((msg, index) => (
                <div key={index} className={msg.role === "user" ? "userReply" : "aiReply"} style={{ textAlign: msg.role === "user" ? "right" : "left" }}>
                  <div className='replyTxt'>
                    {msg.content === "Typing" ? (
                      <span className="typingDots">
                        <span>.</span><span>.</span><span>.</span>
                      </span>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))
              )}
               <div ref={chatEndRef}></div>
            </div>
            <form className='chatBotForm' style={{ fontFamily: "Arial", width: "100%" }}>

              <div className='inputContainer' style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0px" }}>
                <input
                  type="text"
                  placeholder="Enter Your Message"
                  value={input}
                  ref={inputRef}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleClick();
                    }
                  }}

                />
                <button onClick={handleClick} type='button' disabled={loading}> {loading ? "..." : "Send"}</button>
              </div>

            </form>

          </div>
         
        </div>
      </section>
    </>
  )
}

export default App
