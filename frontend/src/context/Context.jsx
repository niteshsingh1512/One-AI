import { createContext, useState, useEffect } from "react";
import chatCompletion_response from "../config/Response";

import models from "../../model";
export const Context = createContext();

const ContextProvider = (props) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompt, setPrevPrompt] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");
  const [chooseAI, setChooseAI] = useState("meta-llama");
  const [chatHistory, setChatHistory] = useState([]);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const storedHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
    setChatHistory(storedHistory);
  }, []);

  const delayPara = (index, nextWord) => {
    setTimeout(() => {
      setResultData((prev) => prev + nextWord);
    }, 75 * index);
  };


  const newChat = () => {
    setLoading(false);
    setShowResult(false);
    setResultData("");
    setChatHistory([]);
    localStorage.removeItem("chatHistory"); // Clear stored history
  };
  //testing alternate way
  const getAIResponse = async (prompt) => {
    const model=models.find((m)=>m.key===chooseAI);
    return await chatCompletion_response(model,prompt); //prompt :{query,model,provider}
    }


  const onSent = async (prompt) => {
    setResultData("");
    setLoading(true);
    setShowResult(true);

    let query = prompt !== undefined ? prompt : input; //prompt.query instead of prompt
    // let query = prompt.query !== undefined ? prompt : input;
    setRecentPrompt(query);


    
    // Store in search history
    let searchHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];
    searchHistory.unshift(query);
    localStorage.setItem("searchHistory", JSON.stringify(searchHistory));



    let responseText = await getAIResponse(query); //pass prompt here
    if (!responseText) {
      setResultData("Error: No response received.");
      setLoading(false);
      return;
    }

    let responseArray = responseText.split(" ");
    for (let i = 0; i < responseArray.length; i++) {
      delayPara(i, responseArray[i] + " ");
    }

    // Store chat message in history
    const newChatHistory = [
      ...chatHistory,
      { role: "user", content: query },
      { role: "ai", content: responseText },
    ];
    setChatHistory(newChatHistory);
    localStorage.setItem("chatHistory", JSON.stringify(newChatHistory));

    setLoading(false);
  };

  const contextValue = {
    input,
    setInput,
    recentPrompt,
    setRecentPrompt,
    prevPrompt,
    setPrevPrompt,
    showResult,
    loading,
    resultData,
    onSent,
    newChat,
    chooseAI,
    setChooseAI,
    chatHistory,
    setChatHistory,
  };

  return (
    <Context.Provider value={contextValue}>{props.children}</Context.Provider>
  );
};

export default ContextProvider;
