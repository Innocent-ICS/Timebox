import axios from 'axios';

const OLLAMA_BASE_URL = 'http://localhost:11434/api';
const MODEL = 'deepseek-r1:8b';

export interface AIResponse {
    response: string;
    done: boolean;
}

export const generateCompletion = async (prompt: string): Promise<string> => {
    try {
        const response = await axios.post(`${OLLAMA_BASE_URL}/generate`, {
            model: MODEL,
            prompt: prompt,
            stream: false,
        });
        return response.data.response;
    } catch (error) {
        console.error('Error generating completion from Ollama:', error);
        return '';
    }
};

export const estimateTaskTime = async (taskDescription: string): Promise<number> => {
    const prompt = `You are a project planning expert. Analyze this task and estimate the total time required to complete it.

Task: ${taskDescription}

Consider:
- Implementation complexity
- Testing and debugging time
- Documentation
- Deployment/setup time

Respond with ONLY a number representing the total minutes needed. No explanation, just the number.

Example: For "Build a login page with authentication" respond with: 240

Your estimate in minutes:`;

    const response = await generateCompletion(prompt);
    const minutes = parseInt(response.trim().match(/\d+/)?.[0] || '60');
    return isNaN(minutes) ? 60 : Math.min(minutes, 10000); // Cap at ~1 week
}

export const breakdownTask = async (taskDescription: string): Promise<string[]> => {
    const prompt = `You are a project planning expert. Break down this task into specific, actionable subtasks.

Task: ${taskDescription}

Requirements:
- Each subtask should be concrete and actionable
- Order subtasks logically
- Include setup, implementation, testing, and deployment steps
- Be specific about what needs to be done

Format: Return ONLY a numbered list, one subtask per line.

Example format:
1. Setup project environment
2. Design database schema
3. Implement user authentication

Your breakdown:`;

    const response = await generateCompletion(prompt);

    // Parse numbered list (1., 2., etc.) or bullet points (-, *)
    const lines = response.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

    const subtasks = lines
        .map(line => {
            // Remove numbering (1., 2., etc.) or bullets (-, *, •)
            return line.replace(/^\d+[\.\)]\s*/, '')
                .replace(/^[-*•]\s*/, '')
                .trim();
        })
        .filter(task => task.length > 5); // Filter out very short/empty entries

    return subtasks.length > 0 ? subtasks : ['Complete the task'];
}
