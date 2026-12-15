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
  },
  finance: {
    label: "FINANCE & BUSINESS PARTNERING",
    prompts: [
      {
        question: "A business unit is 8% over budget this month. How would you explain the variance and agree actions with the business leader?",
        keywords: ["unfavorable variance", "key driver", "financial impact", "next step"],
        structure: "先给结论 → 解释 1–2 个驱动因素 → 说明影响 → 提出下一步",
        sample: "The unfavorable variance is mainly due to contractor costs and higher freight rates. The key driver is a temporary demand spike, which has a financial impact of about 8% against plan. My next step is to validate whether it will continue, update the forecast, and agree a practical action with the team."
      },
      {
        question: "How would you challenge an optimistic revenue forecast while maintaining a constructive relationship with the sales leader?",
        keywords: ["assumptions", "evidence", "scenario", "leading indicators"],
        structure: "先对齐目标 → 追问假设与证据 → 对比情景 → 约定跟踪指标",
        sample: "I would start by aligning on the growth ambition, then ask what evidence supports the key assumptions. We can compare a base case with a downside scenario, quantify the gap, and agree which leading indicators will trigger a forecast update."
      },
      {
        question: "A department head requests permanent headcount above budget. How would you assess the business case and discuss options?",
        keywords: ["business case", "capacity", "total cost", "trade-off"],
        structure: "明确业务需求 → 评估收益与风险 → 看全年成本 → 比较可选方案",
        sample: "First, I would clarify the capacity gap and the outcome the team needs. Then I would compare the total employment cost with the expected benefit, test the assumptions, and discuss alternatives such as phased hiring or temporary support. The decision should reflect the trade-off between delivery risk and cost."
      },
      {
        question: "How would you summarize a monthly P&L for senior leaders and turn the numbers into a decision?",
        keywords: ["headline", "driver", "outlook", "decision"],
        structure: "一句话结论 → 关键驱动 → 对全年展望的影响 → 需要的决定",
        sample: "The headline is that revenue is on plan, but margin is under pressure. The main driver is a less favorable product mix. If the trend continues, it could affect the full-year outlook, so I recommend reviewing pricing and mix actions before the next forecast."
      },
      {
        question: "Profit is stable, but cash flow has weakened. How would you explain the possible drivers to a non-finance stakeholder?",
        keywords: ["working capital", "receivables", "timing", "cash flow"],
        structure: "区分利润与现金 → 点出营运资本或时点因素 → 说明影响 → 提出核查动作",
        sample: "Profit and cash flow can move differently because they reflect different timing. I would first check working capital, especially receivables and inventory, and separate timing effects from a structural change. Then I would quantify the cash impact and agree who will investigate the main drivers."
      },
      {
        question: "How would you evaluate an investment proposal and communicate a clear recommendation?",
        keywords: ["return", "payback", "sensitivity", "recommendation"],
        structure: "战略目标 → 回报与回收期 → 敏感性假设 → 建议和条件",
        sample: "I would connect the proposal to the business objective, then assess the expected return and payback period. I would test the most sensitive assumptions, including volume and implementation timing, and present a recommendation with the key risks and conditions for approval."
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
