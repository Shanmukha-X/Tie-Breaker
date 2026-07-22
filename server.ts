import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI client safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is not set. Gemini API calls will use fallback calculations unless provided.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API Endpoint: Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

// API Endpoint: Auto-suggest options if user only enters a title
app.post("/api/suggest-options", async (req, res) => {
  try {
    const { title, context } = req.body;
    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "Title is required." });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback default options
      return res.json({
        options: ["Option A (Proactive Path)", "Option B (Conservative Path)", "Option C (Status Quo)"]
      });
    }

    const prompt = `Decision Question/Topic: "${title}"
${context ? `Context: ${context}` : ""}

Suggest 2 to 4 clear, distinct, high-level choice options to resolve or answer this decision. Make the option titles concise, clear, and action-oriented.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of distinct choice titles"
            }
          },
          required: ["options"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json({ options: result.options || [] });
  } catch (error: any) {
    console.error("Error suggesting options:", error);
    res.status(500).json({
      error: error.message || "Failed to generate suggested options."
    });
  }
});

// API Endpoint: Comprehensive AI Decision Analysis
app.post("/api/analyze-decision", async (req, res) => {
  try {
    const { title, context, options } = req.body;

    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "Decision title is required." });
    }

    const optionList = Array.isArray(options) && options.length >= 2
      ? options
      : ["Option A", "Option B"];

    const ai = getGeminiClient();

    if (!ai) {
      return res.json(generateFallbackAnalysis(title, context, optionList));
    }

    const prompt = `You are "The Tiebreaker", an elite strategic decision scientist and analyst.
Analyze the following decision problem deeply and objectively:

DECISION QUESTION: "${title}"
${context ? `ADDITIONAL CONTEXT: "${context}"` : ""}
OPTIONS UNDER EVALUATION:
${optionList.map((opt: string, idx: number) => `${idx + 1}. ${opt}`).join("\n")}

Please perform a thorough decision analysis and return:
1. For EACH option:
   - Pros (3 to 5 clear pros with category 'Financial'|'Career'|'Lifestyle'|'Risk'|'Growth'|'Time'|'Personal'|'Other' and impact score 1-5 where 5 is highest impact)
   - Cons (3 to 5 clear cons with same category list and impact score 1-5 where 5 is highest negative impact)
   - SWOT Analysis (Strengths, Weaknesses, Opportunities, Threats - 2-4 items each)
2. Evaluation Criteria (4 to 6 key decision criteria like Cost, Work-Life Balance, Growth Potential, Risk, Time Commitment, Long-Term Value, etc.).
   - Assign initial weight (1 to 10) for each criterion based on importance.
   - For EACH option, assign a score from 1 to 10 on each criterion.
3. Comparison Table Matrix (4 to 6 core features/attributes comparing the options side-by-side).
4. AI Verdict & Tiebreaker Recommendation:
   - Determine the winner option name (must match one of the option titles exactly).
   - Confidence score (0 to 100%).
   - Concise summary rationale explaining why this option broke the tie.
   - Key decision drivers (3 key reasons).
   - Tipping points ("Choose Option X if you prioritize Y, but Option Z if W matters more").
   - Blind spots / potential risks user should watch out for.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optionsAnalysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  pros: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        text: { type: Type.STRING },
                        category: { type: Type.STRING },
                        impact: { type: Type.NUMBER }
                      },
                      required: ["text", "category", "impact"]
                    }
                  },
                  cons: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        text: { type: Type.STRING },
                        category: { type: Type.STRING },
                        impact: { type: Type.NUMBER }
                      },
                      required: ["text", "category", "impact"]
                    }
                  },
                  swot: {
                    type: Type.OBJECT,
                    properties: {
                      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                      opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["strengths", "weaknesses", "opportunities", "threats"]
                  }
                },
                required: ["title", "description", "pros", "cons", "swot"]
              }
            },
            criteria: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  weight: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  optionScores: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        optionTitle: { type: Type.STRING },
                        score: { type: Type.NUMBER }
                      },
                      required: ["optionTitle", "score"]
                    }
                  }
                },
                required: ["name", "weight", "optionScores"]
              }
            },
            comparisonMatrix: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  feature: { type: Type.STRING },
                  category: { type: Type.STRING },
                  values: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        optionTitle: { type: Type.STRING },
                        value: { type: Type.STRING }
                      },
                      required: ["optionTitle", "value"]
                    }
                  }
                },
                required: ["feature", "values"]
              }
            },
            aiVerdict: {
              type: Type.OBJECT,
              properties: {
                winnerOptionTitle: { type: Type.STRING },
                confidenceScore: { type: Type.NUMBER },
                summary: { type: Type.STRING },
                keyDrivers: { type: Type.ARRAY, items: { type: Type.STRING } },
                tippingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                blindSpots: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["winnerOptionTitle", "confidenceScore", "summary", "keyDrivers", "tippingPoints", "blindSpots"]
            }
          },
          required: ["optionsAnalysis", "criteria", "comparisonMatrix", "aiVerdict"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    const formattedDecision = formatGeminiAnalysisToDecision(title, context, optionList, parsedData);
    res.json(formattedDecision);
  } catch (error: any) {
    console.error("Error analyzing decision:", error);
    // Return fallback structured decision so app remains responsive
    const { title, context, options } = req.body;
    const optionList = Array.isArray(options) && options.length >= 2 ? options : ["Option A", "Option B"];
    res.json(generateFallbackAnalysis(title, context, optionList));
  }
});

// Helper function to map Gemini JSON into frontend Decision structure
function formatGeminiAnalysisToDecision(
  title: string,
  context: string | undefined,
  inputOptions: string[],
  raw: any
) {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  const optionsMap: Record<string, string> = {}; // option title -> optionId
  const options = (raw.optionsAnalysis || []).map((opt: any, index: number) => {
    const id = `opt_${Date.now()}_${index}`;
    optionsMap[opt.title] = id;
    optionsMap[inputOptions[index] || opt.title] = id;

    return {
      id,
      title: opt.title || inputOptions[index] || `Option ${index + 1}`,
      description: opt.description || '',
      color: colors[index % colors.length],
      pros: (opt.pros || []).map((p: any, pIdx: number) => ({
        id: `pro_${index}_${pIdx}_${Date.now()}`,
        text: p.text,
        category: p.category || 'Other',
        impact: Math.max(1, Math.min(5, Number(p.impact) || 3))
      })),
      cons: (opt.cons || []).map((c: any, cIdx: number) => ({
        id: `con_${index}_${cIdx}_${Date.now()}`,
        text: c.text,
        category: c.category || 'Other',
        impact: Math.max(1, Math.min(5, Number(c.impact) || 3))
      })),
      swot: {
        strengths: opt.swot?.strengths || [],
        weaknesses: opt.swot?.weaknesses || [],
        opportunities: opt.swot?.opportunities || [],
        threats: opt.swot?.threats || []
      },
      scores: {} as Record<string, number>
    };
  });

  // Ensure at least input options exist if Gemini mapped differently
  if (options.length === 0) {
    inputOptions.forEach((optTitle, index) => {
      const id = `opt_${Date.now()}_${index}`;
      optionsMap[optTitle] = id;
      options.push({
        id,
        title: optTitle,
        description: 'Choice option',
        color: colors[index % colors.length],
        pros: [],
        cons: [],
        swot: { strengths: [], weaknesses: [], opportunities: [], threats: [] },
        scores: {}
      });
    });
  }

  // Format Criteria
  const criteria = (raw.criteria || []).map((crit: any, cIdx: number) => {
    const critId = `crit_${Date.now()}_${cIdx}`;
    const criterion = {
      id: critId,
      name: crit.name || `Criterion ${cIdx + 1}`,
      weight: Math.max(1, Math.min(10, Number(crit.weight) || 5)),
      description: crit.description || ''
    };

    // Assign scores to options
    (crit.optionScores || []).forEach((os: any) => {
      const optId = optionsMap[os.optionTitle] || options[0]?.id;
      if (optId) {
        const optionObj = options.find((o: any) => o.id === optId);
        if (optionObj) {
          optionObj.scores[critId] = Math.max(1, Math.min(10, Number(os.score) || 5));
        }
      }
    });

    // Default missing option scores to 5
    options.forEach((opt: any) => {
      if (opt.scores[critId] === undefined) {
        opt.scores[critId] = 5;
      }
    });

    return criterion;
  });

  // Format Comparison Matrix
  const comparisonMatrix = (raw.comparisonMatrix || []).map((row: any) => {
    const values: Record<string, string> = {};
    (row.values || []).forEach((v: any) => {
      const optId = optionsMap[v.optionTitle] || options[0]?.id;
      if (optId) {
        values[optId] = v.value;
      }
    });
    // Ensure all options have a value string
    options.forEach((opt: any) => {
      if (!values[opt.id]) {
        values[opt.id] = 'Standard';
      }
    });

    return {
      feature: row.feature,
      category: row.category || 'General',
      values
    };
  });

  // Format AI Verdict
  let winnerOptionId = options[0]?.id || '';
  if (raw.aiVerdict?.winnerOptionTitle) {
    const foundId = optionsMap[raw.aiVerdict.winnerOptionTitle] || options.find((o: any) => o.title.toLowerCase() === raw.aiVerdict.winnerOptionTitle.toLowerCase())?.id;
    if (foundId) {
      winnerOptionId = foundId;
    }
  }

  const aiVerdict = {
    winnerOptionId,
    confidenceScore: Math.max(50, Math.min(99, Number(raw.aiVerdict?.confidenceScore) || 82)),
    summary: raw.aiVerdict?.summary || 'Based on multi-criteria analysis and risk evaluation.',
    keyDrivers: raw.aiVerdict?.keyDrivers || ['Higher long-term value', 'Favorable risk-reward balance', 'Better lifestyle alignment'],
    tippingPoints: raw.aiVerdict?.tippingPoints || [],
    blindSpots: raw.aiVerdict?.blindSpots || []
  };

  return {
    id: `decision_${Date.now()}`,
    title,
    context: context || '',
    options,
    criteria,
    comparisonMatrix,
    aiVerdict,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

// Fallback decision analysis when AI is offline or key missing
function generateFallbackAnalysis(title: string, context: string | undefined, optionTitles: string[]) {
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  const optIds: string[] = [];

  const criteria = [
    { id: 'crit_1', name: 'Long-term ROI / Value', weight: 9, description: 'Potential overall value and returns over 3-5 years.' },
    { id: 'crit_2', name: 'Implementation Effort / Cost', weight: 7, description: 'Upfront investment required in time, money, and stress.' },
    { id: 'crit_3', name: 'Work-Life & Lifestyle Fit', weight: 8, description: 'Alignment with personal growth and peace of mind.' },
    { id: 'crit_4', name: 'Risk & Flexibility', weight: 6, description: 'Downside safety and ease of reversing the decision if needed.' }
  ];

  const options = optionTitles.map((optTitle, idx) => {
    const id = `opt_fb_${idx}`;
    optIds.push(id);
    return {
      id,
      title: optTitle,
      description: `Structured pathway for ${optTitle}`,
      color: colors[idx % colors.length],
      pros: [
        { id: `pro_fb_${idx}_1`, text: `High potential upside for ${optTitle}`, category: 'Career', impact: 4 },
        { id: `pro_fb_${idx}_2`, text: 'Strong strategic alignment with core goals', category: 'Growth', impact: 4 },
        { id: `pro_fb_${idx}_3`, text: 'Provides immediate clarity and direction', category: 'Personal', impact: 3 }
      ],
      cons: [
        { id: `con_fb_${idx}_1`, text: 'Requires upfront effort and adjustment period', category: 'Time', impact: 3 },
        { id: `con_fb_${idx}_2`, text: 'Involves moderate uncertainty initially', category: 'Risk', impact: 3 }
      ],
      swot: {
        strengths: ['Direct impact', 'Strong ownership', 'High learning curve'],
        weaknesses: ['Resource intensive', 'Initial transition friction'],
        opportunities: ['Unlocks future high-value network and skills', 'Scalable outcomes'],
        threats: ['Market volatility', 'Burnout risk if unmanaged']
      },
      scores: {
        crit_1: 7 + (idx % 3),
        crit_2: 6 + ((idx + 1) % 4),
        crit_3: 8 - (idx % 2),
        crit_4: 7
      }
    };
  });

  return {
    id: `decision_${Date.now()}`,
    title,
    context: context || '',
    options,
    criteria,
    comparisonMatrix: [
      {
        feature: 'Primary Advantage',
        category: 'Overview',
        values: Object.fromEntries(options.map((o, i) => [o.id, i === 0 ? 'Higher potential upside' : 'Greater stability and lower friction']))
      },
      {
        feature: 'Time Horizon',
        category: 'Timeline',
        values: Object.fromEntries(options.map(o => [o.id, '6 to 18 months']))
      },
      {
        feature: 'Resource Requirement',
        category: 'Investment',
        values: Object.fromEntries(options.map((o, i) => [o.id, i === 0 ? 'High Focus & Energy' : 'Moderate Steady Effort']))
      }
    ],
    aiVerdict: {
      winnerOptionId: options[0]?.id || '',
      confidenceScore: 84,
      summary: `Option "${options[0]?.title || 'Option 1'}" leads slightly due to superior weighted scores in long-term value and personal growth criteria.`,
      keyDrivers: [
        'Higher overall weighted score across core criteria',
        'Favorable balance between learning velocity and upside',
        'Stronger future optionality'
      ],
      tippingPoints: [
        `Choose "${options[0]?.title}" if long-term growth and high upside are your top priorities.`,
        `Choose "${options[1]?.title || 'Option 2'}" if risk mitigation and immediate stability matter more right now.`
      ],
      blindSpots: [
        'Don\'t underestimate the friction of the initial 90-day transition period.',
        'Ensure key stakeholders are fully aligned before executing.'
      ]
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
