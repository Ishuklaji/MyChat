import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { loadChatSettings, saveChatSettings } from "../config/chatTheme";

const ChatContext = createContext();

const ChatProvider = ({ children }) => {
    const [selectedChat, setSelectedChat] = useState();
    const [user, setUser] = useState();
    const [notification, setNotification] = useState([]);
    const [chats, setChats] = useState();
    const [chatSettings, setChatSettings] = useState(loadChatSettings);
    // Always holds the latest settings, so two quick changes in a row merge
    // instead of the second one overwriting the first with a stale copy.
    const latestSettings = useRef(chatSettings);

    const history = useNavigate();

    // Merges a partial change, applies it immediately and saves it.
    // Returns false if it could not be saved (e.g. storage is full).
    const updateChatSettings = (changes) => {
        const next = { ...latestSettings.current, ...changes };
        latestSettings.current = next;
        setChatSettings(next);
        return saveChatSettings(next);
    };

    useEffect(() => {
        const userInfo = JSON.parse(localStorage.getItem("userInfo"));
        setUser(userInfo);

        if (!userInfo)
            history("/");
    }, [history]);

    return (
        <ChatContext.Provider
            value={{
                selectedChat,
                setSelectedChat,
                user,
                setUser,
                notification,
                setNotification,
                chats,
                setChats,
                chatSettings,
                updateChatSettings,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const ChatState = () => {
    return useContext(ChatContext);
};

export default ChatProvider;