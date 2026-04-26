import mammoth from "mammoth";
import { generateDayTitle, summarizeContent } from "./aiService";

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const parseStartDate = (text) => {
  const monthPattern = monthNames.join('|');
  const patterns = [
    new RegExp(`\\b(${monthPattern})\\s+(\\d{1,2})\\s*[–-]\\s*(${monthPattern})\\s+(\\d{1,2}),\\s*(\\d{4})`, 'i'),
    new RegExp(`\\b(${monthPattern})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,\\s*(\\d{4}))?`, 'i'),
    new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthPattern})(?:,\\s*(\\d{4}))?`, 'i'),
    /\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      if (match[1] && monthNames.some((month) => month.toLowerCase() === match[1].toLowerCase())) {
        const month = monthNames.findIndex((month) => month.toLowerCase() === match[1].toLowerCase());
        const day = parseInt(match[2], 10);
        const year = match[5] ? parseInt(match[5], 10) : (match[3] ? parseInt(match[3], 10) : new Date().getFullYear());
        const date = new Date(year, month, day);
        if (!Number.isNaN(date.getTime())) return date;
      } else if (match[2] && monthNames.some((month) => month.toLowerCase() === match[2].toLowerCase())) {
        const day = parseInt(match[1], 10);
        const month = monthNames.findIndex((month) => month.toLowerCase() === match[2].toLowerCase());
        const year = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
        const date = new Date(year, month, day);
        if (!Number.isNaN(date.getTime())) return date;
      } else if (match[1] && match[2]) {
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1;
        const year = match[3] ? parseInt(match[3], 10) : new Date().getFullYear();
        const date = new Date(year, month, day);
        if (!Number.isNaN(date.getTime())) return date;
      }
    }
  }

  return null;
};

export const parseRoadmap = async (file) => {
  const reader = new FileReader();

  return new Promise((resolve) => {
    reader.onload = async (e) => {
      const arrayBuffer = e.target.result;
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value;

      // Find the start of the daily roadmap (skip motivational section)
      const roadmapStartPattern = /(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+\w+\s+\d{1,2},\s+\d{4}|\w+\s+\d{1,2}\s*[–-]\s*\w+\s+\d{1,2},\s+\d{4}/i;
      const startMatch = text.match(roadmapStartPattern);
      if (!startMatch) {
        resolve({ roadmap: [], roadmapStartDate: null });
        return;
      }

      const roadmapText = text.substring(startMatch.index);

      // Split into days based on day name and date pattern
      const dayPattern = /(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+\w+\s+\d{1,2},\s+\d{4}/gi;
      const daySections = roadmapText.split(dayPattern).filter(section => section.trim().length > 0);

      const roadmap = [];
      let currentDate = null;

      for (let i = 0; i < daySections.length; i += 2) {
        const dateHeader = daySections[i];
        const content = daySections[i + 1] || '';

        // Parse date from header
        const dateMatch = dateHeader.match(/(\w+),\s+(\w+)\s+(\d{1,2}),\s+(\d{4})/);
        if (dateMatch) {
          const [, , monthName, day, year] = dateMatch;
          const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
          if (monthIndex !== -1) {
            currentDate = new Date(parseInt(year), monthIndex, parseInt(day));
          }
        }

        // Extract topic, goal, expected outcome, connection, project
        const topicMatch = content.match(/Topic\s*:\s*(.+?)(?:\r?\n|$)/i);
        const goalMatch = content.match(/Daily Goal\s*:\s*(.+?)(?:\r?\n|$)/i);
        const outcomeMatch = content.match(/Expected Outcome\s*:\s*(.+?)(?:\r?\n|$)/i);
        const connectionMatch = content.match(/Connection\s*:\s*(.+?)(?:\r?\n|$)/i);
        const projectMatch = content.match(/Project\s*:\s*(.+?)(?:\r?\n|$)/i);

        const topic = topicMatch ? topicMatch[1].trim() : '';
        const goal = goalMatch ? goalMatch[1].trim() : '';
        const expectedOutcome = outcomeMatch ? outcomeMatch[1].trim() : '';
        const connection = connectionMatch ? connectionMatch[1].trim() : '';
        const project = projectMatch ? projectMatch[1].trim() : '';

        // Use topic as title, or first meaningful line, or generate if needed
        const rawLines = content.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
        const firstMeaningfulLine = rawLines.find(line => !line.toLowerCase().startsWith('topic') && !line.toLowerCase().startsWith('daily goal') && !line.toLowerCase().startsWith('expected outcome') && !line.toLowerCase().startsWith('connection') && !line.toLowerCase().startsWith('project')) || '';
        const title = topic || firstMeaningfulLine || generateDayTitle(content);

        // Create summary from goal and expected outcome
        const summary = summarizeContent(goal, expectedOutcome, connection);

        roadmap.push({
          day: roadmap.length + 1,
          date: currentDate,
          title,
          topic,
          goal,
          expectedOutcome,
          connection,
          project,
          summary,
          content: `${title}: ${content}`
        });
      }

      const roadmapStartDate = roadmap.length > 0 && roadmap[0].date ? roadmap[0].date : parseStartDate(text);
      resolve({ roadmap, roadmapStartDate });
    };

    reader.readAsArrayBuffer(file);
  });
};