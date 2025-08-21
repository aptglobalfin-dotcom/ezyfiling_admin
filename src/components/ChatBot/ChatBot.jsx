import React, { useState } from "react";
import { Icon } from "@iconify/react";
import { GoogleGenerativeAI } from "@google/generative-ai";

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      hitRequest();
    }
  };

  const hitRequest = async () => {
    if (message.trim()) {
      setIsSending(true); // Set sending state to true

      // Append user's message
      const userMessage = { type: "userMsg", text: message };
      setMessages((prevMessages) => [...prevMessages, userMessage]);
      setMessage("");

      try {
        // Simulate sending the request and receiving a response
        const genAI = new GoogleGenerativeAI(
          "AIzaSyAIyt1jfGHsPgygEm8WsNUBDPc3njD2PVQ"
        ); // Replace with your actual API key
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        setIsSending(false); // Sending is done
        setIsReceiving(true); // Receiving is now in progress

        const result = await model.generateContent(message);
        const aiResponse = result.response.text(); // Ensure this extracts the text correctly

        const botMessage = { type: "responseMsg", text: aiResponse };
        setMessages((prevMessages) => [...prevMessages, botMessage]);
      } catch (error) {
        console.error("Error generating response:", error);
        const errorMessage = {
          type: "responseMsg",
          text: "Sorry, I couldn't generate a response.",
        };
        setMessages((prevMessages) => [...prevMessages, errorMessage]);
      } finally {
        setIsReceiving(false); // Receiving is done
      }
    } else {
      alert("You must write something...!");
    }
  };

  return (
    <div className="fixed bottom-4 right-4">
      <button
        onClick={toggleChat}
        className="p-3 bg-blue-500 rounded-full text-white shadow-lg hover:bg-blue-600 focus:outline-none"
      >
        <Icon icon="tabler:message-chatbot-filled" />
      </button>

      {isOpen && (
        <div className="mt-4 bg-white rounded-lg shadow-lg p-4 w-80 h-96 border border-gray-200">
          <h2 className="text-xl font-bold mb-2">AI Chat</h2>
          <div className="h-64 overflow-y-auto border-t border-b py-2 mb-2">
            {/* Display chat messages */}
            {messages?.map((msg, index) => (
              <div
                key={index}
                className={`mb-2 ${
                  msg.type === "userMsg" ? "text-right" : "text-left"
                }`}
              >
                <p
                  className={`${
                    msg.type === "userMsg" ? "bg-blue-100" : "bg-gray-100"
                  } p-2 rounded text-sm inline-block`}
                >
                  {msg.text}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center">
            <input
              type="text"
              value={message}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="flex-grow border rounded px-2 py-1 text-sm"
              disabled={isSending || isReceiving}
            />
            <button
              onClick={hitRequest}
              className={`ml-2 px-4 py-1 text-white rounded ${
                isSending || isReceiving
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
              disabled={isSending || isReceiving}
            >
              {isSending ? (
                <Icon icon="hugeicons:mail-send-02" />
              ) : isReceiving ? (
                <Icon icon="hugeicons:mail-receive-02" />
              ) : (
                <Icon icon="mynaui:send-solid" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
