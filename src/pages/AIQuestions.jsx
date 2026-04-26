import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs, doc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { generateQuestions } from '../services/aiService';

export default function AIQuestions() {
  const { user } = useAuth();
  const [questions, setQuestions] = useState('');

  const generate = async () => {
    if (!user?.uid) {
      setQuestions('Please log in to generate questions.');
      return;
    }

    const roadmapRef = collection(doc(db, 'users', user.uid), 'roadmap');
    const snap = await getDocs(roadmapRef);
    if (snap.empty) {
      setQuestions('No roadmap found. Upload your roadmap first.');
      return;
    }

    const roadmapItems = snap.docs.map((d) => d.data());
    const roadmapText = roadmapItems
      .map((item, index) => `Day ${index + 1}: ${item.title || item.content || JSON.stringify(item)}`)
      .join('\n');

    const q = await generateQuestions(roadmapText);
    setQuestions(q);
  };

  return (
    <div>
      <button onClick={generate}>Generate Questions</button>
      <pre>{questions}</pre>
    </div>
  );
}