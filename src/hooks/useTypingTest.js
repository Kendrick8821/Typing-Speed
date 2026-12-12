// src/hooks/useTypingTest.js
import { useState, useEffect, useRef } from 'react';

const WORDS = ["the", "be", "to", "of", "and", "a", "in", "that", "have", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", "this"];
const CODE_SNIPPETS = [
  "const App = () => { return <div>Hello</div> }",
  "function calculateWPM(chars, time) { return (chars / 5) / (time / 60) }",
  "if (isActive && timeLeft > 0) { timerRef.current = setInterval(...) }",
  "export default function TypingSpeed() { const [text, setText] = useState('') }"
];

const STORAGE_KEY = 'typing-speed-history';

export function useTypingTest(mode = 'words') {
  const [text, setText] = useState("");
  const [userInput, setUserInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [history, setHistory] = useState([]);
  
  // State Kumulatif (Gak ke-reset pas continueTest)
  const [totalCorrectChars, setTotalCorrectChars] = useState(0);
  const [totalTypedChars, setTotalTypedChars] = useState(0);
  
  const timerRef = useRef(null);

  // Load history & generate text awal
  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem(STORAGE_KEY)) || []);
    } catch (e) { console.error(e); }
    generateText();
    return () => clearInterval(timerRef.current);
  }, [mode]); 

  // Timer logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft(p => p - 1), 1000);
    } else if (timeLeft === 0) finishTest();
    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft]);

  const generateText = () => {
    if (mode === 'code') {
      setText(CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)]);
    } else {
      const randomWords = Array.from({ length: 30 }, () => WORDS[Math.floor(Math.random() * WORDS.length)]);
      setText(randomWords.join(" "));
    }
    setUserInput(""); 
    setTotalCorrectChars(0);   // Reset HANYA saat restart penuh
    setTotalTypedChars(0);     // Reset HANYA saat restart penuh
    setTimeLeft(60); 
    setIsActive(false); 
    setIsFinished(false);
  };

  // Auto-continue: Update total kumulatif, JANGAN save history
  const continueTest = () => {
    let correctInThisSession = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] === text[i]) correctInThisSession++;
    }
    
    setTotalCorrectChars(prev => prev + correctInThisSession);
    setTotalTypedChars(prev => prev + userInput.length);
    
    let newText = "";
    if (mode === 'code') {
      newText = CODE_SNIPPETS[Math.floor(Math.random() * CODE_SNIPPETS.length)];
    } else {
      const randomWords = Array.from({ length: 30 }, () => 
        WORDS[Math.floor(Math.random() * WORDS.length)]
      );
      newText = randomWords.join(" ");
    }
    
    setText(newText);
    setUserInput(""); 
  };

  // Finish Test: Save HANYA DI SINI (Sekali per test selesai)
  const finishTest = () => {
    setIsActive(false); 
    setIsFinished(true); 
    clearInterval(timerRef.current);
    
    // Hitung sisa sesi terakhir
    let correctInLastSession = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] === text[i]) correctInLastSession++;
    }
    
    const finalTotalCorrect = totalCorrectChars + correctInLastSession;
    const finalTotalTyped = totalTypedChars + userInput.length;
    const elapsed = 60 - timeLeft;
    
    const wpm = elapsed > 0 
      ? Math.round((finalTotalCorrect / 5) / (elapsed / 60)) 
      : Math.round(finalTotalCorrect / 5);
      
    const accuracy = finalTotalTyped > 0 
      ? Math.round((finalTotalCorrect / finalTotalTyped) * 100) 
      : 0;

    const result = { 
      wpm, 
      accuracy, 
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }), 
      mode 
    };
    
    try {
      const hist = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      
      // ANTI-DUPLIKAT: Cek apakah entry terakhir punya waktu & WPM sama persis
      const lastEntry = hist[0];
      const isDuplicate = lastEntry && lastEntry.date === result.date && lastEntry.wpm === result.wpm;
      
      if (!isDuplicate) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([result, ...hist].slice(0, 50)));
        setHistory(JSON.parse(localStorage.getItem(STORAGE_KEY)));
      }
    } catch (e) { console.error(e); }
  };

  const handleInputChange = (e) => {
    if (!isActive && !isFinished && e.target.value.length > 0) setIsActive(true);
    if (e.target.value.length <= text.length && !isFinished) setUserInput(e.target.value);
  };

  // Stats Real-time (Pakai Total Kumulatif)
  const calculateStats = () => {
    let correctInCurrentSession = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] === text[i]) correctInCurrentSession++;
    }
    
    const currentTotalCorrect = totalCorrectChars + correctInCurrentSession;
    const currentTotalTyped = totalTypedChars + userInput.length;
    
    if (currentTotalTyped === 0) return { wpm: 0, accuracy: 0 };
    
    const accuracy = Math.round((currentTotalCorrect / currentTotalTyped) * 100);
    const elapsed = 60 - timeLeft;
    const wpm = elapsed > 0 ? Math.round((currentTotalCorrect / 5) / (elapsed / 60)) : 0;
    
    return { wpm, accuracy };
  };

  return { 
    text, userInput, timeLeft, isActive, isFinished, history, 
    generateText, handleInputChange, calculateStats, stats: calculateStats(),
    continueTest
  };
}