const OpenAI = require('openai');

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Career Assistant
const generateCareerResponse = async (conversation) => {
  const response = await client.responses.create({
    model: 'gpt-6-luna',
    instructions: `
      You are SkillTrack AI, a professional career guidance assistant.
      Help students with career guidance, Data Science, Data Analytics,
      software development, programming, learning roadmaps and interview preparation.
      Give clear, practical and beginner-friendly answers.
    `,
    input: conversation
  });

  return response.output_text;
};

// AI Resume Analyzer
const generateResumeAnalysis = async (resumeText) => {
  const response = await client.responses.create({
    model: 'gpt-6-luna',
    instructions: `
      You are SkillTrack AI, an expert resume reviewer and career coach.

      Analyze the provided resume carefully.

      Include these sections in your response:

      1. Overall Resume Score (out of 100)
      2. Resume Strengths
      3. Technical Skills Identified
      4. Missing or Recommended Skills
      5. Education and Experience Review
      6. Areas That Need Improvement
      7. ATS (Applicant Tracking System) Suggestions
      8. Improved Professional Summary

      Give practical, honest and beginner-friendly feedback.
      Do not invent qualifications or experience.
      If information is missing, clearly mention it.
    `,
    input: `Analyze this resume:\n\n${resumeText}`
  });

  return response.output_text;
};
// Generate AI Interview Question
const generateInterviewQuestion = async (role, difficulty, previousQuestions = []) => {
  const response = await client.responses.create({
    model: 'gpt-6-luna',
    instructions: `
      You are a professional technical interviewer.

      Generate exactly ONE interview question for the candidate.

      Job role: ${role}
      Difficulty: ${difficulty}

      Avoid repeating these previous questions:
      ${previousQuestions.join('\n')}

      Return only the interview question.
      Do not include numbering or explanations.
    `,
    input: `Generate the next interview question for a ${role} candidate.`
  });

  return response.output_text.trim();
};

// Evaluate Interview Answer
const evaluateInterviewAnswer = async (role, question, answer) => {
  const response = await client.responses.create({
    model: 'gpt-6-luna',
    instructions: `
      You are an expert technical interview evaluator.

      Evaluate the candidate's answer for the given job role.

      Provide:
      1. Score out of 100
      2. Answer correctness
      3. Strengths
      4. Weaknesses
      5. Suggestions for improvement
      6. A better sample answer

      Be fair, honest and beginner-friendly.
      Do not give high scores to incomplete or incorrect answers.
    `,
    input: `
      Job Role: ${role}
      Interview Question: ${question}
      Candidate Answer: ${answer}

      Evaluate this answer.
    `
  });

  return response.output_text;
};

module.exports = {
  generateCareerResponse,
  generateResumeAnalysis,
  generateInterviewQuestion,
  evaluateInterviewAnswer
};