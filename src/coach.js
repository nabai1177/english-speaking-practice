export const practiceSets = {
  daily: {
    label: "EVERYDAY CONVERSATION",
    prompts: [
      {
        question: "What is something small that made you happy recently?",
        keywords: ["happy", "because", "when"],
        sample: "I felt happy when I found a little bakery near my home. The bread was still warm, and the owner was really kind. It was a small moment, but it made my day better."
      },
      {
        question: "How do you like to spend a quiet Sunday?",
        keywords: ["usually", "like", "relax"],
        sample: "I usually keep my Sunday simple. I like to make coffee, read for a while, and take a walk in the afternoon. It helps me relax before a new week begins."
      },
      {
        question: "Tell me about a meal you really enjoyed.",
        keywords: ["food", "with", "delicious"],
        sample: "Last month, I had delicious ramen with a friend. We found a small shop near the station. The food was comforting, and we talked for hours."
      }
    ]
  },
  work: {
    label: "WORK & INTERVIEWS",
    prompts: [
      {
        question: "What is a skill you are proud of, and how did you build it?",
        keywords: ["skill", "practice", "example"],
        sample: "One skill I am proud of is staying organized. I built it through daily practice: I plan my top priorities each morning and review them at the end of the day."
      },
      {
        question: "Describe a challenge you solved as part of a team.",
        keywords: ["challenge", "team", "result"],
        sample: "Our team once had a very short deadline. I suggested we divide the work into smaller tasks and check in every afternoon. We finished on time and learned to communicate earlier."
      },
      {
        question: "What kind of work environment helps you do your best?",
        keywords: ["environment", "communication", "focus"],
        sample: "I do my best in an environment with clear goals and open communication. I enjoy working with a team, but I also need quiet time to focus on detailed tasks."
      }
    ]
  },
  travel: {
    label: "TRAVEL & EVERYDAY ENGLISH",
    prompts: [
      {
        question: "You are checking in at a hotel. What would you say to the receptionist?",
        keywords: ["reservation", "name", "check in"],
        sample: "Hello, I have a reservation under the name Lee. I would like to check in, please. Could you also tell me what time breakfast starts?"
      },
      {
        question: "What would you ask a local if you needed directions to the station?",
        keywords: ["excuse me", "station", "how"],
        sample: "Excuse me, could you tell me how to get to the nearest station? Is it within walking distance, or would you recommend taking a bus?"
      },
      {
        question: "Describe a place you would like to visit and why.",
        keywords: ["visit", "because", "experience"],
        sample: "I would love to visit a quiet coastal town because I enjoy being near the sea. I would like to try local food and experience the slower pace of life there."
      }
    ]
  }
};

export function getPracticeSet(scenario) {
  return practiceSets[scenario] ?? practiceSets.daily;
}

export function getNextPromptIndex(length, currentIndex, random = Math.random) {
  if (length <= 1) return 0;
  const raw = Math.floor(random() * (length - 1));
  return raw >= currentIndex ? raw + 1 : raw;
}

export function estimateAnswer(text, keywords = []) {
  const normalized = String(text ?? "").toLowerCase();
  const words = normalized.match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
  const fillerMatches = normalized.match(/\b(?:um|uh|erm|you know)\b/g) ?? [];
  const coveredKeywords = keywords.filter((keyword) => {
    const escaped = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(normalized);
  });
  const coverage = keywords.length === 0 ? 0 : coveredKeywords.length / keywords.length;
  let message;
  if (words.length < 8) {
    message = "试着再多说两三句：补充一个细节、原因或小例子，让回答更完整。";
  } else if (coverage >= 0.66) {
    message = "表达得不错！你用到了多个提示词。下一次可以再加一个具体细节，让画面更清楚。";
  } else {
    message = "你已经完成了一次开口练习。可以试试用提示词补充原因、时间或例子；不必照搬参考答案。";
  }
  return { wordCount: words.length, fillerCount: fillerMatches.length, coveredKeywords, keywordCount: keywords.length, message };
}
