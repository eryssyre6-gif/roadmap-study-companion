// AI service for generating questions based on roadmap content
const staticQuotes = [
  "The best way to predict the future is to create it.",
  "Success is not final, failure is not fatal: It is the courage to continue that counts.",
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "Your time is limited, so don't waste it living someone else's life.",
  "The way to get started is to quit talking and begin doing.",
  "The best preparation for tomorrow is doing your best today.",
  "You miss 100% of the shots you don't take.",
  "The only impossible journey is the one you never begin."
];

// Generate title for a day's content
export const generateDayTitle = (content) => {
  if (!content || content.trim().length === 0) {
    return 'Learning Module';
  }

  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  const cleanedLines = lines.map((line) => line.replace(/^\s*\d+[.)]?\s*/, '').replace(/^Day\s*\d+[.:]?\s*/i, '').trim()).filter(Boolean);

  const candidate = cleanedLines.find((line) => {
    return !/^day\s*\d+/i.test(line) && !/^(goal|goals|objective|objectives|expectation|task)\b/i.test(line);
  });

  if (candidate) {
    const title = candidate.split(/[.:?-]/)[0].trim();
    if (title.length > 0) {
      return title.length > 50 ? `${title.substring(0, 47)}...` : title;
    }
  }

  const commonTopics = [
    'SQL joins', 'SQL', 'Python', 'Statistics', 'Data Visualization', 'Machine Learning',
    'Data Cleaning', 'ETL', 'Dashboard', 'Tableau', 'Power BI', 'Excel',
    'Regression', 'Clustering', 'Time Series', 'Hypothesis Testing', 'A/B Testing'
  ];

  for (const topic of commonTopics) {
    if (content.toLowerCase().includes(topic.toLowerCase())) {
      return topic;
    }
  }

  const firstLine = cleanedLines[0] || lines[0];
  if (firstLine) {
    const candidateTitle = firstLine.replace(/^\s*[:\-\d.]+\s*/, '').trim();
    if (candidateTitle.length > 0) {
      return candidateTitle.length > 50 ? `${candidateTitle.substring(0, 47)}...` : candidateTitle;
    }
  }

  return 'Learning Module';
};

// Summarize content to maximum 25 words
export const summarizeContent = (goal, objectives, content) => {
  const parts = [];
  
  // Add goal if available
  if (goal && goal.length > 0) {
    parts.push(goal);
  }
  
  // Add objectives if available
  if (objectives && objectives.length > 0) {
    parts.push(objectives);
  }
  
  // Add content if no goal/objectives
  if (parts.length === 0 && content && content.length > 0) {
    parts.push(content);
  }
  
  // Combine all parts
  const combined = parts.join(' ').trim();
  
  // Extract first sentence or meaningful chunk
  const sentences = combined.match(/[^.!?]+[.!?]+/g) || [combined];
  let summary = '';
  
  for (const sentence of sentences) {
    const testSummary = (summary + ' ' + sentence.trim()).trim();
    const wordCount = testSummary.split(/\s+/).filter(w => w.length > 0).length;
    
    if (wordCount <= 25) {
      summary = testSummary;
    } else {
      break;
    }
  }
  
  // If still too long or empty, intelligently truncate
  if (!summary) {
    const words = combined.split(/\s+/).filter(w => w.length > 0).slice(0, 25);
    summary = words.join(' ');
  } else {
    const words = summary.split(/\s+/).filter(w => w.length > 0);
    if (words.length > 25) {
      summary = words.slice(0, 25).join(' ');
    }
  }
  
  // Clean up and ensure it ends properly
  summary = summary.trim();
  if (summary && !summary.match(/[.!?]$/)) {
    summary += '.';
  }
  
  return summary || 'Learning content for this day.';
};

// Generate questions based on roadmap content
const generateQuestionsFromContent = (content, difficulty = 'medium') => {
  if (!content || content.trim().length === 0) {
    return generateFallbackQuestions(difficulty);
  }

  // Parse the content to extract specific learning objectives
  const parsedContent = parseDayContent(content);
  const topics = extractTopicsFromContent(parsedContent);

  // Generate questions based on the parsed content
  const questions = [];

  // Generate different types of questions based on available content
  if (parsedContent.goals && parsedContent.goals.length > 0) {
    questions.push(...generateGoalBasedQuestions(parsedContent.goals, difficulty));
  }

  if (parsedContent.objectives && parsedContent.objectives.length > 0) {
    questions.push(...generateObjectiveBasedQuestions(parsedContent.objectives, difficulty));
  }

  if (parsedContent.projects && parsedContent.projects.length > 0) {
    questions.push(...generateProjectBasedQuestions(parsedContent.projects, difficulty));
  }

  if (parsedContent.topics && parsedContent.topics.length > 0) {
    questions.push(...generateTopicBasedQuestions(parsedContent.topics, difficulty));
  }

  // If we don't have enough questions from specific content, add general questions
  if (questions.length < 10) {
    questions.push(...generateGeneralQuestions(topics, difficulty));
  }

  // Ensure we have at least 15 questions, up to 20
  while (questions.length < 15) {
    questions.push(...generateGeneralQuestions(topics, difficulty));
  }

  // Shuffle and limit to 20 questions
  const shuffled = questions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 20).map((q, index) => ({ ...q, id: index + 1 }));
};

// Parse day content to extract structured information
const parseDayContent = (content) => {
  const result = {
    goals: [],
    objectives: [],
    projects: [],
    topics: [],
    content: content
  };

  if (!content) return result;

  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  lines.forEach(line => {
    const lowerLine = line.toLowerCase();

    // Extract goals
    if (lowerLine.includes('goal') && (lowerLine.startsWith('goal') || lowerLine.includes('learning goal') || lowerLine.includes('main goal'))) {
      const goalText = line.replace(/^(goal|learning goal|main goal)[:.\s]*/i, '').trim();
      if (goalText) result.goals.push(goalText);
    }

    // Extract objectives/outcomes
    if ((lowerLine.includes('objective') || lowerLine.includes('outcome') || lowerLine.includes('expect')) &&
        (lowerLine.startsWith('objective') || lowerLine.startsWith('outcome') || lowerLine.startsWith('expect'))) {
      const objText = line.replace(/^(objective|expected outcome|outcome|expectation)[:.\s]*/i, '').trim();
      if (objText) result.objectives.push(objText);
    }

    // Extract projects
    if (lowerLine.includes('project') && (lowerLine.startsWith('project') || lowerLine.includes('practice project'))) {
      const projectText = line.replace(/^(project|practice project)[:.\s]*/i, '').trim();
      if (projectText) result.projects.push(projectText);
    }

    // Extract topics from content
    const topicPatterns = [
      /\b(SQL|Python|JavaScript|R|Tableau|Power BI|Excel|Pandas|NumPy|Scikit-learn|TensorFlow)\b/gi,
      /\b(Statistics|Machine Learning|Data Mining|Data Visualization|ETL|Database)\b/gi,
      /\b(Regression|Classification|Clustering|Time Series|A\/B Testing|Hypothesis Testing)\b/gi,
      /\b(Data Cleaning|Data Processing|Data Analysis|Predictive Analytics)\b/gi
    ];

    topicPatterns.forEach(pattern => {
      const matches = line.match(pattern);
      if (matches) {
        result.topics.push(...matches);
      }
    });
  });

  // Remove duplicates
  result.topics = [...new Set(result.topics)];

  return result;
};

// Extract topics from parsed content
const extractTopicsFromContent = (parsedContent) => {
  const topics = [...parsedContent.topics];

  // Extract additional topics from goals and objectives
  const allText = [...parsedContent.goals, ...parsedContent.objectives, ...parsedContent.projects].join(' ');

  const commonTopics = [
    'SQL', 'Python', 'Statistics', 'Data Visualization', 'Machine Learning',
    'Data Cleaning', 'ETL', 'Database', 'Pandas', 'NumPy', 'Tableau',
    'Power BI', 'Excel', 'Data Mining', 'Predictive Analytics',
    'Regression', 'Classification', 'Clustering', 'Time Series',
    'A/B Testing', 'Hypothesis Testing', 'Data Warehousing'
  ];

  commonTopics.forEach(topic => {
    if (allText.toLowerCase().includes(topic.toLowerCase()) && !topics.includes(topic)) {
      topics.push(topic);
    }
  });

  // Fallback topics
  if (topics.length === 0) {
    topics.push('Data Analysis', 'Statistics', 'Visualization');
  }

  return topics;
};

// Generate goal-based questions
const generateGoalBasedQuestions = (goals, difficulty) => {
  const questions = [];

  goals.forEach(goal => {
    if (difficulty === 'easy') {
      questions.push({
        prompt: `What is the main goal of this learning module?`,
        type: "text",
        answer: goal
      });
      questions.push({
        prompt: `True or False: "${goal}" is an important learning objective.`,
        type: "multiple",
        options: ["True", "False"],
        answer: "True"
      });
    } else if (difficulty === 'medium') {
      questions.push({
        prompt: `How does achieving "${goal}" contribute to your data analysis skills?`,
        type: "text",
        answer: `Achieving "${goal}" helps build fundamental data analysis competencies and practical skills.`
      });
      questions.push({
        prompt: `What skills will you develop by working towards "${goal}"?`,
        type: "multiple",
        options: ["Technical skills", "Analytical thinking", "Problem-solving", "All of the above"],
        answer: "All of the above"
      });
    } else { // hard
      questions.push({
        prompt: `Explain how "${goal}" integrates with broader data analysis workflows.`,
        type: "text",
        answer: `"${goal}" provides essential foundation skills that integrate with advanced data processing, analysis, and visualization techniques.`
      });
    }
  });

  return questions;
};

// Generate objective-based questions
const generateObjectiveBasedQuestions = (objectives, difficulty) => {
  const questions = [];

  objectives.forEach(objective => {
    if (difficulty === 'easy') {
      questions.push({
        prompt: `What is expected as an outcome of this learning module?`,
        type: "text",
        answer: objective
      });
    } else if (difficulty === 'medium') {
      questions.push({
        prompt: `How will you know you've achieved "${objective}"?`,
        type: "text",
        answer: `You'll know you've achieved "${objective}" when you can successfully apply the concepts in practical scenarios.`
      });
      questions.push({
        prompt: `Which of the following represents successful completion of "${objective}"?`,
        type: "multiple",
        options: ["Understanding the concepts", "Applying them practically", "Teaching others", "All of the above"],
        answer: "All of the above"
      });
    } else { // hard
      questions.push({
        prompt: `What are the measurable indicators of achieving "${objective}"?`,
        type: "text",
        answer: `Measurable indicators include successful project completion, accurate analysis results, and ability to explain concepts clearly.`
      });
    }
  });

  return questions;
};

// Generate project-based questions
const generateProjectBasedQuestions = (projects, difficulty) => {
  const questions = [];

  projects.forEach(project => {
    if (difficulty === 'easy') {
      questions.push({
        prompt: `What project will you work on in this module?`,
        type: "text",
        answer: project
      });
    } else if (difficulty === 'medium') {
      questions.push({
        prompt: `What skills will you practice through "${project}"?`,
        type: "multiple",
        options: ["Data manipulation", "Analysis techniques", "Visualization", "All of the above"],
        answer: "All of the above"
      });
    } else { // hard
      questions.push({
        prompt: `How does "${project}" demonstrate real-world application of the concepts learned?`,
        type: "text",
        answer: `"${project}" demonstrates practical application by requiring you to use learned concepts to solve actual data analysis problems.`
      });
    }
  });

  return questions;
};

// Generate topic-based questions
const generateTopicBasedQuestions = (topics, difficulty) => {
  const questions = [];

  topics.forEach(topic => {
    if (difficulty === 'easy') {
      questions.push({
        prompt: `What is ${topic}?`,
        type: "text",
        answer: `${topic} is a key concept in data analysis that helps with data processing and interpretation.`
      });
      questions.push({
        prompt: `True or False: ${topic} is relevant to data analysis.`,
        type: "multiple",
        options: ["True", "False"],
        answer: "True"
      });
    } else if (difficulty === 'medium') {
      questions.push({
        prompt: `How is ${topic} used in data analysis workflows?`,
        type: "text",
        answer: `${topic} is used to process, analyze, and visualize data effectively in various analytical scenarios.`
      });
      questions.push({
        prompt: `When would you typically use ${topic}?`,
        type: "multiple",
        options: ["Data exploration", "Analysis", "Visualization", "All of the above"],
        answer: "All of the above"
      });
    } else { // hard
      questions.push({
        prompt: `What are the advanced applications of ${topic} in data science?`,
        type: "text",
        answer: `${topic} has advanced applications in predictive modeling, machine learning, and complex data analysis scenarios.`
      });
    }
  });

  return questions;
};

// Generate general questions as fallback
const generateGeneralQuestions = (topics, difficulty) => {
  const questions = [];
  const selectedTopic = topics[Math.floor(Math.random() * topics.length)] || 'Data Analysis';

  if (difficulty === 'easy') {
    questions.push({
      prompt: `What is the importance of ${selectedTopic} in data analysis?`,
      type: "text",
      answer: `${selectedTopic} is crucial for effective data processing and gaining meaningful insights.`
    });
  } else if (difficulty === 'medium') {
    questions.push({
      prompt: `How does ${selectedTopic} contribute to data-driven decision making?`,
      type: "text",
      answer: `${selectedTopic} enables better decision making through accurate data interpretation and analysis.`
    });
  } else { // hard
    questions.push({
      prompt: `What are the potential challenges and solutions when working with ${selectedTopic}?`,
      type: "text",
      answer: `Challenges may include data quality issues and complexity, which can be addressed through proper validation and best practices.`
    });
  }

  return questions;
};

// Generate fallback questions when no content is available
const generateFallbackQuestions = () => {
  const baseQuestions = [
    {
      prompt: "What is data analysis?",
      type: "text",
      answer: "Data analysis is the process of examining, cleaning, transforming, and modeling data to discover useful information and support decision-making."
    },
    {
      prompt: "True or False: Data visualization helps in understanding complex data patterns.",
      type: "multiple",
      options: ["True", "False"],
      answer: "True"
    },
    {
      prompt: "Which of the following is a common data analysis tool?",
      type: "multiple",
      options: ["Python", "Word Processor", "Calculator", "Text Editor"],
      answer: "Python"
    }
  ];

  return baseQuestions.map((q, index) => ({ ...q, id: index + 1 }));
};

export const generateQuestions = async (content, difficulty = 'medium') => {
  // Generate questions based on roadmap content
  return generateQuestionsFromContent(content, difficulty);
};

const buildSkillSet = (topics, difficulty) => {
  const baseSkills = {
    beginner: ['Data Cleaning', 'Excel', 'Data Visualization'],
    intermediate: ['Python', 'Pandas', 'SQL', 'Data Visualization'],
    advanced: ['Machine Learning', 'Feature Engineering', 'Predictive Analytics']
  };

  const selected = [...new Set([...(topics || []), ...baseSkills[difficulty]])];
  return selected.slice(0, 4);
};

const buildDatasetType = (topics, difficulty) => {
  const lowerContent = (topics || []).join(' ').toLowerCase();

  if (lowerContent.includes('tableau') || lowerContent.includes('power bi')) {
    return 'Excel / BI Dashboard Data';
  }

  if (lowerContent.includes('sql') || lowerContent.includes('database')) {
    return 'SQL / CSV';
  }

  if (difficulty === 'advanced') {
    return 'Large CSV';
  }

  return difficulty === 'beginner' ? 'CSV' : 'JSON / CSV';
};

const createProjectIdea = (theme, difficulty, index) => {
  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  const names = {
    beginner: ['Analysis', 'Review', 'Snapshot'],
    intermediate: ['Study', 'Investigation', 'Insight'],
    advanced: ['Forecasting', 'Segmentation', 'Detection']
  };

  const title = `${theme} ${names[difficulty][index % names[difficulty].length]}`;
  const duration = difficulty === 'beginner' ? `${1 + index * 0.5} hours` : difficulty === 'intermediate' ? `${2 + index * 0.5} hours` : `${3.5 + index * 0.5} hours`;

  return {
    title,
    description: `Use ${theme} concepts from your roadmap to build a practical data analysis project and derive actionable insights.`,
    difficulty: label,
    duration,
    skills: [],
    dataset: ''
  };
};

const generateProjectsFromRoadmapContent = (content) => {
  const parsed = parseDayContent(content);
  const topics = extractTopicsFromContent(parsed);
  const themes = parsed.projects.length > 0 ? parsed.projects : parsed.goals.length > 0 ? parsed.goals : topics;
  const uniqueThemes = [...new Set(themes)].slice(0, 6);

  const difficulties = ['beginner', 'intermediate', 'advanced'];
  const projects = [];

  difficulties.forEach((difficulty) => {
    for (let i = 0; i < 3; i += 1) {
      const theme = uniqueThemes[i] || topics[i] || 'Data Analysis';
      const project = createProjectIdea(theme, difficulty, i);
      project.skills = buildSkillSet([theme, ...topics], difficulty);
      project.dataset = buildDatasetType([theme, ...topics], difficulty);
      project.description = `Apply the roadmap topic "${theme}" in a ${difficulty} project that emphasizes ${project.skills.join(', ')}.`;
      project.id = `${difficulty}-${i + 1}`;
      projects.push(project);
    }
  });

  return projects;
};

export const generateProjectsFromRoadmap = async (content) => {
  if (!content || content.trim().length === 0) {
    return generateProjectsFromRoadmapContent('Data Analysis fundamentals with SQL, Python, and visualization.');
  }

  return generateProjectsFromRoadmapContent(content);
};

export const generateMotivationalQuote = async () => {
  // Return a random static quote
  const randomIndex = Math.floor(Math.random() * staticQuotes.length);
  return staticQuotes[randomIndex];
};


