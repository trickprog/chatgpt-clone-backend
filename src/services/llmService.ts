/**
 * Simulated LLM Service
 *
 * This service simulates an external LLM API call (like OpenAI's ChatGPT)
 * In a real implementation, this would make HTTP requests to an actual LLM endpoint
 */

interface LLMMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface LLMResponse {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class LLMService {
  private responses: string[] = [
    "I was thinking earlier about how some cities come alive at night in the most unexpected ways. The street vendors, the lights, the energy—it all feels like a completely different world. It’s amazing how the same place can have two totally separate personalities depending on the time of day.",

    "Have you ever noticed how certain songs instantly remind you of specific moments in your life? It’s like your brain stores memories inside melodies. Sometimes a single note can pull you right back into a moment you forgot you even remembered.",

    "I recently came across a fact that octopuses have three hearts, and honestly, that feels unfair. One heart is already too much emotional responsibility. Imagine dealing with three. No wonder they hide in caves.",

    "There’s something magical about watching a sunrise from a high place. The world feels so quiet and untouched, like you’re seeing the earth before everyone else wakes up and starts making noise.",

    "It’s funny how certain foods taste better late at night for no logical reason. A simple sandwich at 2 AM suddenly becomes a gourmet experience. Maybe hunger has a different personality after midnight.",

    "Sometimes I think about how many stories exist on a single street. Every window hides a different world—someone cooking, someone laughing, someone stressed, someone dreaming. It’s like billions of parallel universes all stacked next to each other.",

    "Have you ever had a moment where you meet a random stranger and have a short conversation that somehow sticks with you for years? It’s wild how tiny interactions can leave unexpectedly deep marks.",

    "The sound of rain hitting a window always feels like nature is typing a message you can’t quite read. It’s calming, mysterious, and oddly comforting all at the same time.",

    "Traveling by train has a unique vibe—slow enough to enjoy the scenery, fast enough to feel like you’re going somewhere. It’s the one place where you can think deeply without trying too hard.",

    "There’s something insanely satisfying about organizing your room out of nowhere. One moment you’re living in controlled chaos, and the next you feel like a whole new person just because you folded some shirts.",
  ];

  /**
   * Simulates an LLM API call with realistic delay
   * @param messages - Array of conversation messages
   * @returns Promise<LLMResponse> - Simulated AI response
   */
  async generateResponse(messages: LLMMessage[]): Promise<LLMResponse> {
    // Simulate network latency and processing time (10-20 seconds)
    const delay = Math.floor(Math.random() * 10000) + 10000; // Random between 10-20 seconds

    console.log(`[LLM Service] Simulating API call with ${delay}ms delay...`);

    await new Promise((resolve) => setTimeout(resolve, delay));

    // Select a random response
    const randomResponse =
      this.responses[Math.floor(Math.random() * this.responses.length)];

    // Add context if user mentioned specific topics
    let contextualResponse = randomResponse;


    console.log("[LLM Service] Response generated successfully");

    return {
      content: contextualResponse,
      model: "simulated-gpt-4",
      usage: {
        prompt_tokens: Math.floor(Math.random() * 100) + 100,
        completion_tokens: Math.floor(Math.random() * 200) + 100,
        total_tokens: Math.floor(Math.random() * 300) + 150,
      },
    };
  }

  /**
   * Simulates streaming response (for future implementation)
   * This would be used for real-time token-by-token responses
   */
  async *streamResponse(
    messages: LLMMessage[]
  ): AsyncGenerator<string, void, unknown> {
    const response = await this.generateResponse(messages);
    const words = response.content.split(" ");

    // Stream words with small delays to simulate real-time generation
    for (const word of words) {
      await new Promise((resolve) =>
        setTimeout(resolve, Math.random() * 100 + 50)
      );
      yield word + " ";
    }
  }

  /**
   * Simulates checking if the LLM service is available
   */
  async healthCheck(): Promise<boolean> {
    // Simulate a quick health check
    await new Promise((resolve) => setTimeout(resolve, 100));
    return true;
  }
}

// Export singleton instance
export const llmService = new LLMService();
export default llmService;
