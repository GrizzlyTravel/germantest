import Anthropic from "@anthropic-ai/sdk";
import { A1_TOPICS } from "./exam-config";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function randomTopic(): string {
  return A1_TOPICS[Math.floor(Math.random() * A1_TOPICS.length)];
}

const SYSTEM_PROMPT = `You are a German language exam question generator for the Goethe Institute "Start Deutsch 1" (A1) exam.
Generate questions at A1 level using simple vocabulary and grammar.
All German text should use proper German characters (ä, ö, ü, ß).
Always respond with valid JSON only, no markdown or extra text.`;

export async function generateLesenQuestions() {
  const topic1 = randomTopic();
  const topic2 = randomTopic();
  const topic3 = randomTopic();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Generate a complete Lesen (Reading) section for the A1 German exam with 3 parts. Return JSON in this exact format:

{
  "parts": [
    {
      "title": "Teil 1: Zuordnung",
      "titleDe": "Teil 1",
      "description": "Match each person to the correct notice/sign",
      "questions": [
        {
          "type": "matching",
          "id": "l1-1",
          "instruction": "Read the situations and match each person (1-5) to the correct notice (A-H).",
          "items": [
            {"id": "1", "text": "A situation description about a person looking for something, related to ${topic1}"},
            {"id": "2", "text": "..."},
            {"id": "3", "text": "..."},
            {"id": "4", "text": "..."},
            {"id": "5", "text": "..."}
          ],
          "targets": [
            {"id": "A", "text": "A short notice/sign in German"},
            {"id": "B", "text": "..."},
            {"id": "C", "text": "..."},
            {"id": "D", "text": "..."},
            {"id": "E", "text": "..."},
            {"id": "F", "text": "..."},
            {"id": "G", "text": "..."},
            {"id": "H", "text": "..."}
          ],
          "correctMatches": {"1": "C", "2": "A", "3": "F", "4": "H", "5": "E"}
        }
      ]
    },
    {
      "title": "Teil 2: Richtig oder Falsch",
      "titleDe": "Teil 2",
      "description": "Read the text and decide if each statement is true or false",
      "questions": [
        {
          "type": "true-false",
          "id": "l2-1",
          "statement": "Statement about the text in German",
          "passage": "A short German text (4-6 sentences) about ${topic2}. The text should be at A1 level.",
          "correctAnswer": true
        },
        // ... 4 more true-false questions (l2-2 through l2-5) using the SAME passage
      ]
    },
    {
      "title": "Teil 3: Multiple Choice",
      "titleDe": "Teil 3",
      "description": "Read the notices and choose the correct answer",
      "questions": [
        {
          "type": "multiple-choice",
          "id": "l3-1",
          "question": "What does this notice say?",
          "passage": "A short notice or sign in German about ${topic3}",
          "options": ["Option A", "Option B", "Option C"],
          "correctAnswer": 0
        },
        // ... 4 more multiple-choice questions (l3-2 through l3-5)
      ]
    }
  ]
}

Generate exactly 5 questions for each part (15 total). Part 2 questions should all reference the same passage (only include passage in the first question). Make all content realistic A1-level German.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}

export async function generateHoerenQuestions() {
  const topic1 = randomTopic();
  const topic2 = randomTopic();
  const topic3 = randomTopic();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Generate a complete Hören (Listening) section for the A1 German exam. The "listening" content will be read aloud by text-to-speech, so provide transcripts. Return JSON:

{
  "parts": [
    {
      "title": "Teil 1: Kurze Aussagen",
      "titleDe": "Teil 1",
      "description": "Listen to the short statements and decide if they are true or false",
      "questions": [
        {
          "type": "true-false",
          "id": "h1-1",
          "statement": "A claim about what was said (in German)",
          "passage": "A short spoken statement (1-2 sentences) in German about ${topic1}",
          "correctAnswer": true
        }
        // 5 true-false questions, each with its own short passage/statement
      ]
    },
    {
      "title": "Teil 2: Gespräch",
      "titleDe": "Teil 2",
      "description": "Listen to the conversation and choose the correct answer",
      "questions": [
        {
          "type": "multiple-choice",
          "id": "h2-1",
          "question": "Question about the conversation (in German)",
          "passage": "A dialogue between two people about ${topic2} (4-6 exchanges, use 'Person A:' and 'Person B:' format)",
          "options": ["Option A", "Option B", "Option C"],
          "correctAnswer": 0
        }
        // 5 multiple-choice questions referencing the same dialogue (passage only in first question)
      ]
    },
    {
      "title": "Teil 3: Durchsagen",
      "titleDe": "Teil 3",
      "description": "Listen to the announcements and decide if the statements are true or false",
      "questions": [
        {
          "type": "true-false",
          "id": "h3-1",
          "statement": "A statement about the announcement (in German)",
          "passage": "A public announcement (train station, store, etc.) about ${topic3}",
          "correctAnswer": false
        }
        // 5 true-false questions, each with its own announcement passage
      ]
    }
  ]
}

Generate exactly 5 questions per part (15 total). All content should be A1-level German.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}

export async function generateSchreibenQuestions() {
  const topic1 = randomTopic();
  const topic2 = randomTopic();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Generate a complete Schreiben (Writing) section for the A1 German exam. Return JSON:

{
  "parts": [
    {
      "title": "Teil 1: Formular ausfüllen",
      "titleDe": "Teil 1",
      "description": "Fill in the form based on the information given",
      "questions": [
        {
          "type": "fill-form",
          "id": "s1-1",
          "scenario": "You want to register for a German course. Fill in the form with the following information about Maria Schmidt: born March 15, 1990 in Berlin, lives at Hauptstraße 42, 10115 Berlin, email: maria.schmidt@email.de, phone: 030-12345678. Topic: ${topic1}",
          "fields": [
            {"label": "Vorname", "correctAnswer": "Maria"},
            {"label": "Nachname", "correctAnswer": "Schmidt"},
            {"label": "Geburtsdatum", "correctAnswer": "15.03.1990"},
            {"label": "Adresse", "correctAnswer": "Hauptstraße 42, 10115 Berlin"},
            {"label": "E-Mail", "correctAnswer": "maria.schmidt@email.de"}
          ]
        }
      ]
    },
    {
      "title": "Teil 2: Kurze Mitteilung",
      "titleDe": "Teil 2",
      "description": "Write a short message (about 30 words)",
      "questions": [
        {
          "type": "writing",
          "id": "s2-1",
          "scenario": "A scenario requiring a short German message about ${topic2}. For example: Write an email to a friend about weekend plans, or reply to an invitation.",
          "requirements": [
            "Address the recipient appropriately",
            "Include the required information (3 specific points)",
            "Use appropriate greeting and closing"
          ],
          "minWords": 20,
          "maxPoints": 10
        }
      ]
    }
  ]
}

Make the form scenario realistic with 5 fields. The writing task should clearly state 3 content points to address.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}

export async function generateSprechenQuestions() {
  const topic = randomTopic();

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Generate a complete Sprechen (Speaking) section for the A1 German exam about "${topic}". Return JSON:

{
  "parts": [
    {
      "title": "Teil 1: Sich vorstellen",
      "titleDe": "Teil 1",
      "description": "Introduce yourself by speaking about the given topics",
      "questions": [
        {
          "type": "speaking",
          "id": "sp1-1",
          "part": 1,
          "instruction": "Please introduce yourself. Speak about the following topics:",
          "prompts": ["Name?", "Alter?", "Land?", "Wohnort?", "Sprachen?", "Beruf?", "Hobby?"],
          "maxPoints": 5
        }
      ]
    },
    {
      "title": "Teil 2: Fragen stellen und beantworten",
      "titleDe": "Teil 2",
      "description": "Ask and answer questions using word cards",
      "questions": [
        {
          "type": "speaking",
          "id": "sp2-1",
          "part": 2,
          "instruction": "You receive word cards. Form a question for each word and then answer a question from your partner.",
          "prompts": ["A word card topic related to ${topic}", "Another word card", "A third word card", "A fourth word card", "A fifth word card"],
          "maxPoints": 5
        }
      ]
    },
    {
      "title": "Teil 3: Bitten formulieren",
      "titleDe": "Teil 3",
      "description": "Make polite requests based on everyday situations",
      "questions": [
        {
          "type": "speaking",
          "id": "sp3-1",
          "part": 3,
          "instruction": "Look at the picture/situation cards and make a polite request for each one.",
          "prompts": ["Situation 1 description", "Situation 2 description", "Situation 3 description", "Situation 4 description", "Situation 5 description"],
          "maxPoints": 5
        }
      ]
    }
  ]
}

Make all prompts concrete and A1-appropriate. Word cards in Teil 2 should be single German words or short phrases.`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}

export async function evaluateWriting(
  prompt: string,
  response_text: string,
  requirements: string[]
): Promise<{ score: number; maxScore: number; feedback: string }> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1000,
    system: `You are an A1 German exam evaluator. Evaluate written responses for the Schreiben section.
Score based on: task completion (all points addressed), communicative design (greeting, closing), vocabulary/grammar appropriateness for A1 level.
Always respond with valid JSON only.`,
    messages: [
      {
        role: "user",
        content: `Evaluate this A1 German writing response.

Task: ${prompt}
Requirements: ${requirements.join(", ")}
Student's response: ${response_text}

Return JSON: {"score": <0-10>, "maxScore": 10, "feedback": "Detailed feedback in English about what was good and what could improve"}`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}

export async function evaluateSpeaking(
  instruction: string,
  prompts: string[],
  response_text: string
): Promise<{ score: number; maxScore: number; feedback: string }> {
  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 1000,
    system: `You are an A1 German exam evaluator. Evaluate spoken responses (transcribed to text) for the Sprechen section.
Score based on: task completion, pronunciation hints from text, vocabulary appropriateness, grammatical accuracy for A1 level.
Always respond with valid JSON only.`,
    messages: [
      {
        role: "user",
        content: `Evaluate this A1 German speaking response.

Instruction: ${instruction}
Prompts: ${prompts.join(", ")}
Student's response (transcribed): ${response_text}

Return JSON: {"score": <0-5>, "maxScore": 5, "feedback": "Detailed feedback in English"}`,
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return JSON.parse(text);
}
