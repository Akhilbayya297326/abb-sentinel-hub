const { GoogleGenerativeAI } = require('@google/generative-ai');

const aiKey = process.env.GEMINI_API_KEY;
// Using the correct GoogleGenerativeAI constructor class
const aiClient = aiKey && aiKey !== 'YOUR_GEMINI_API_KEY_HERE' ? new GoogleGenerativeAI(aiKey) : null;

const summarizeAlarms = async (alarmLogs) => {
    if (!aiClient) {
        return "AI Diagnostic Mode Active (Standby Simulation): Multiple voltage and temperature alarms clustered in Sector 3. Recommended: Isolate Circuit Breaker B-12 and verify cooling pump activation.";
    }

    try {
        const model = aiClient.getGenerativeModel({ model: "gemini-2.5-flash" });
        const prompt = `You are an expert industrial automation engineer. Analyze these factory alarms:
        ${JSON.stringify(alarmLogs)}
        Provide a single-sentence summary of the root cause and specify the exact action the operator should take right now.`;

        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        return `AI Processing Standby Engine: ${error.message}`;
    }
};

module.exports = { summarizeAlarms };