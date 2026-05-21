// import React, { useState, useRef, useEffect } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { addMessage, setLoading } from "../store/chatSlice";

// export default function ChatPanel({ onFillForm }) {
//   const dispatch = useDispatch();
//   const { messages, loading } = useSelector((state) => state.chat);
//   const { interactionId } = useSelector((state) => state.interaction);
//   const [input, setInput] = useState("");
//   const bottomRef = useRef(null);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages, loading]);

//   const sendMessage = async () => {
//     const text = input.trim();
//     if (!text || loading) return;

//     dispatch(addMessage({ role: "user", content: text }));
//     setInput("");
//     dispatch(setLoading(true));

//     try {
//       const res = await fetch("http://localhost:8000/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ message: text, interaction_id: interactionId }),
//       });
//       const data = await res.json();

//       if (data.tool_data) {
//         onFillForm(data.tool_data);
//       }

//       dispatch(
//         addMessage({
//           role: "ai",
//           content: data.response || "Done.",
//           toolData: data.tool_data,
//         })
//       );
//     } catch (err) {
//       dispatch(
//         addMessage({
//           role: "ai",
//           content: "⚠️ Error connecting to backend. Please make sure the server is running.",
//         })
//       );
//     } finally {
//       dispatch(setLoading(false));
//     }
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   };

//   return (
//     <div className="chat-panel">
//       <div className="chat-header">
//         <span className="chat-icon">🤖</span>
//         <div>
//           <div className="chat-title">AI Assistant</div>
//           <div className="chat-subtitle">Log interaction details via chat</div>
//         </div>
//       </div>

//       <div className="chat-messages">
//         {messages.map((msg, i) => (
//           <div key={i} className={`chat-bubble ${msg.role === "user" ? "user" : "ai"}`}>
//             {msg.content.split("\n").map((line, j) => (
//               <span key={j}>
//                 {line}
//                 {j < msg.content.split("\n").length - 1 && <br />}
//               </span>
//             ))}
//           </div>
//         ))}
//         {loading && (
//           <div className="chat-bubble ai loading">
//             <span className="dot" /><span className="dot" /><span className="dot" />
//           </div>
//         )}
//         <div ref={bottomRef} />
//       </div>

//       <div className="chat-input-row">
//         <textarea
//           className="chat-input"
//           placeholder="Describe interaction..."
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           onKeyDown={handleKeyDown}
//           rows={2}
//           disabled={loading}
//         />
//         <button
//           className="chat-send-btn"
//           onClick={sendMessage}
//           disabled={loading || !input.trim()}
//         >
//           <span>Log</span>
//         </button>
//       </div>
//     </div>
//   );
// }

import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addMessage, setLoading } from "../store/chatSlice";

export default function ChatPanel({ onFillForm }) {
  const dispatch = useDispatch();
  const { messages, loading } = useSelector((state) => state.chat);
  const formData = useSelector((state) => state.interaction);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    dispatch(addMessage({ role: "user", content: text }));
    setInput("");
    dispatch(setLoading(true));

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          interaction_id: formData.interactionId || null,
          current_form_data: formData,
        }),
      });
      const data = await res.json();

      if (data.tool_data) {
        onFillForm(data.tool_data);
      }

      dispatch(addMessage({
        role: "ai",
        content: data.response || "Done.",
      }));
    } catch (err) {
      dispatch(addMessage({
        role: "ai",
        content: "⚠️ Error connecting to backend. Please make sure the server is running.",
      }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span className="chat-icon">🤖</span>
        <div>
          <div className="chat-title">AI Assistant</div>
          <div className="chat-subtitle">Log interaction details via chat</div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role === "user" ? "user" : "ai"}`}>
            {msg.content.split("\n").map((line, j) => (
              <span key={j}>
                {line}
                {j < msg.content.split("\n").length - 1 && <br />}
              </span>
            ))}
          </div>
        ))}
        {loading && (
          <div className="chat-bubble ai loading">
            <span className="dot" /><span className="dot" /><span className="dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-row">
        <textarea
          className="chat-input"
          placeholder="Describe interaction..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          disabled={loading}
        />
        <button
          className="chat-send-btn"
          onClick={sendMessage}
          disabled={loading || !input.trim()}
        >
          Log
        </button>
      </div>
    </div>
  );
}