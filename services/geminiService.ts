
import { GoogleGenAI } from "@google/genai";
import { MatchAnalysis, Fixture, BookmakerOdds, FormMatch } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const STATS_DELIMITER_START = "~~~STATS_START~~~";
const STATS_DELIMITER_END = "~~~STATS_END~~~";

export const analyzeMatch = async (
  homeTeam: string,
  awayTeam: string,
  league: string
): Promise<MatchAnalysis> => {
  try {
    const now = new Date();
    const prompt = `
      Current Date & Time: ${now.toLocaleString()}
      
      You are an elite expert football analyst and professional sports bettor.
      Your reputation depends on high-accuracy predictions based on REAL-TIME data.
      
      Perform an EXTREMELY DEEP and CRITICAL analysis for: ${homeTeam} vs ${awayTeam} (${league}).

      EXECUTE A DEEP-DIVE RESEARCH PLAN USING GOOGLE SEARCH:
      1.  **Real-Time Lineup Check (CRITICAL)**: 
          - Check if the "Official Lineup" or "Starting XI" has been announced (usually ~1 hour before kickoff).
          - Search specifically for terms like "Official Lineup ${homeTeam} vs ${awayTeam} twitter" or "confirmed team news ${homeTeam}".
          - **Impact Analysis**: If the lineup is confirmed, compare it to the standard starting XI. Analyze the impact of any key player absences, benchings, or surprise starts.
          - If official lineups are NOT out, find the latest "Predicted Lineups" and "Team News" from the last 6 hours.
      2.  **Recent Form (Last 5)**: Search for the last 5 match results (Win/Draw/Loss) AND exact scores for both ${homeTeam} and ${awayTeam}.
      3.  **Key Player Battle**: Identify the most critical 1v1 matchup on the pitch (e.g., Star Winger vs Fullback) that will decide the game.
      4.  **Latest News from X (Twitter)**: Search for reliable journalists for last-minute warm-up injuries, sickness, or dressing room unrest.
      5.  **Advanced Metrics**: Look for recent xG (Expected Goals) performance, xGA, and possession trends.
      6.  **Motivation & Context**: Relegation fights, title races, or "new manager bounce".
      7.  **Market Movement & Odds**: 
          - Look for CURRENT betting odds from major bookmakers.
          - CRITICAL: Try to find OPENING odds to see the "Market Movement" (e.g., did Home Team open at 2.10 and drop to 1.90?). This indicates where the smart money is going.

      Based on this deep research, formulate a prediction. Do not be afraid to predict an upset if the live data supports it.
      
      OUTPUT REQUIREMENTS:
      
      Part 1: **Narrative Report**: A professional, markdown-formatted detailed analysis. 
      **IMPORTANT**: Start the report by explicitly stating if you are analyzing based on "Official Confirmed Lineups" or "Predicted Lineups".
      
      Part 2: **Data Block**: Strictly follow this format at the very end of your response:
      ${STATS_DELIMITER_START}
      LINEUP_STATUS: [Text, either "Official" or "Predicted"]
      HOME_WIN_PCT: [Number 0-100]
      DRAW_PCT: [Number 0-100]
      AWAY_WIN_PCT: [Number 0-100]
      PREDICTED_SCORE: [e.g. 2-1]
      TOTAL_GOALS: [Text, e.g. "Over 2.5"]
      CARDS: [Text, e.g. "Over 3.5 Cards"]
      BTTS_PCT: [Number 0-100 representing probability of Both Teams To Score]
      CORNERS: [Text, e.g. "Over 9.5"]
      HOME_FORM: [Comma separated list of 5 items "Result Score" e.g. "W 2-1, D 1-1, L 0-3". Order: Oldest to Newest.]
      AWAY_FORM: [Comma separated list of 5 items "Result Score" e.g. "L 0-1, W 3-0, D 2-2". Order: Oldest to Newest.]
      SCORERS: [Comma separated list of 2 likely goalscorers]
      KEY_BATTLE: [Player A vs Player B | Short analysis of why this battle matters]
      SAFE_BET_1: [A high-confidence bet for an accumulator, e.g. "Home Win or Draw"]
      SAFE_BET_2: [Another safe bet, e.g. "Over 1.5 Goals"]
      INSIGHT_1: [Short key tactical insight]
      INSIGHT_2: [Short key player/news insight]
      INSIGHT_3: [Short key stat-backed trend]
      ODDS_1: [Bookmaker|HomeCur|DrawCur|AwayCur|HomeOpen|DrawOpen|AwayOpen] e.g. Bet365|2.10|3.50|3.20|2.30|3.50|3.00 (Decimal odds. If opening not found, use same as current)
      ODDS_2: [Bookmaker|HomeCur|DrawCur|AwayCur|HomeOpen|DrawOpen|AwayOpen]
      ${STATS_DELIMITER_END}
      
      Ensure the probabilities sum to approx 100. For ODDS lines, try to find 2 distinct bookmakers. If not found, output N/A.
    `;

    // Use gemini-3-pro-preview for complex reasoning and deep research
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Extract sources
    const sources = groundingChunks
      .map((chunk: any) => chunk.web ? { title: chunk.web.title, url: chunk.web.uri } : null)
      .filter((s: any) => s !== null);

    // Parse the structured block
    const statsBlockRegex = new RegExp(`${STATS_DELIMITER_START}([\\s\\S]*?)${STATS_DELIMITER_END}`);
    const match = text.match(statsBlockRegex);

    let structuredData: any = {
      lineupStatus: "Predicted",
      homeWin: 33,
      draw: 33,
      awayWin: 33,
      score: "?-?",
      goals: "Unknown",
      cards: "Unknown",
      btts: 50,
      corners: "Unknown",
      homeForm: [],
      awayForm: [],
      scorers: [],
      keyBattle: { players: "Unknown", analysis: "N/A" },
      safeBets: [],
      insights: [],
      odds: []
    };

    let reportText = text;

    if (match && match[1]) {
      const statsText = match[1];
      reportText = text.replace(match[0], "").trim(); // Remove stats block from display text

      const getValue = (key: string) => {
        const line = statsText.split('\n').find(l => l.trim().startsWith(key));
        return line ? line.split(':')[1].trim() : null;
      };

      const getList = (key: string) => {
        const val = getValue(key);
        return val ? val.split(',').map(s => s.trim()) : [];
      };

      const getFormList = (key: string): FormMatch[] => {
        const val = getValue(key);
        if (!val) return [];
        return val.split(',').map(s => {
            const trimmed = s.trim();
            // Regex to robustly capture Result (W/D/L) and Score (d-d), ignoring extra text
            // Expecting format like "W 2-1" or "L 0-3"
            const match = trimmed.match(/^([WDLwdl])\s*(\d+-\d+)?/);
            return {
                result: match ? match[1].toUpperCase() : '?',
                score: (match && match[2]) ? match[2] : ''
            };
        });
      };

      const getOdds = (key: string): BookmakerOdds | null => {
        const val = getValue(key);
        if (!val || val === "N/A" || val.includes("N/A")) return null;
        const parts = val.split('|');
        // Expecting either 4 parts (Old format) or 7 parts (New format with Opening odds)
        if (parts.length >= 4) {
          const home = parseFloat(parts[1]);
          const draw = parseFloat(parts[2]);
          const away = parseFloat(parts[3]);
          
          let openingHome, openingDraw, openingAway;
          if (parts.length >= 7) {
            openingHome = parseFloat(parts[4]);
            openingDraw = parseFloat(parts[5]);
            openingAway = parseFloat(parts[6]);
          }

          if (!isNaN(home) && !isNaN(draw) && !isNaN(away)) {
            return {
              provider: parts[0].trim(),
              home,
              draw,
              away,
              openingHome: !isNaN(openingHome!) ? openingHome : undefined,
              openingDraw: !isNaN(openingDraw!) ? openingDraw : undefined,
              openingAway: !isNaN(openingAway!) ? openingAway : undefined,
            };
          }
        }
        return null;
      };

      const getKeyBattle = () => {
        const val = getValue('KEY_BATTLE');
        if (!val) return { players: "Unknown", analysis: "N/A" };
        const parts = val.split('|');
        return {
          players: parts[0]?.trim() || "Unknown",
          analysis: parts[1]?.trim() || "N/A"
        };
      };

      const homeWin = parseInt(getValue('HOME_WIN_PCT') || '33');
      const draw = parseInt(getValue('DRAW_PCT') || '33');
      const awayWin = parseInt(getValue('AWAY_WIN_PCT') || '33');
      const btts = parseInt(getValue('BTTS_PCT') || '50');
      
      const odds = [getOdds('ODDS_1'), getOdds('ODDS_2')].filter(Boolean) as BookmakerOdds[];

      structuredData = {
        lineupStatus: getValue('LINEUP_STATUS') || "Predicted",
        homeWin,
        draw,
        awayWin,
        score: getValue('PREDICTED_SCORE') || "?-?",
        goals: getValue('TOTAL_GOALS') || "N/A",
        cards: getValue('CARDS') || "N/A",
        btts,
        corners: getValue('CORNERS') || "N/A",
        homeForm: getFormList('HOME_FORM'),
        awayForm: getFormList('AWAY_FORM'),
        scorers: getList('SCORERS'),
        keyBattle: getKeyBattle(),
        safeBets: [
            getValue('SAFE_BET_1'),
            getValue('SAFE_BET_2')
        ].filter(Boolean) as string[],
        insights: [
            getValue('INSIGHT_1'),
            getValue('INSIGHT_2'),
            getValue('INSIGHT_3')
        ].filter(Boolean) as string[],
        odds
      };
    }

    return {
      matchup: `${homeTeam} vs ${awayTeam}`,
      homeTeam,
      awayTeam,
      league,
      probabilities: {
        homeWin: structuredData.homeWin,
        draw: structuredData.draw,
        awayWin: structuredData.awayWin,
      },
      predictedScore: structuredData.score,
      totalGoalsPrediction: structuredData.goals,
      cardsPrediction: structuredData.cards,
      bttsProbability: structuredData.btts,
      cornersPrediction: structuredData.corners,
      safeBets: structuredData.safeBets,
      keyInsights: structuredData.insights,
      fullReport: reportText,
      sources,
      lineupStatus: structuredData.lineupStatus,
      odds: structuredData.odds,
      recentForm: {
        home: structuredData.homeForm,
        away: structuredData.awayForm
      },
      likelyScorers: structuredData.scorers,
      keyBattle: structuredData.keyBattle
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze the match. Please try again.");
  }
};

export const fetchFixtures = async (league: string): Promise<Fixture[]> => {
  try {
    const prompt = `
      Find the upcoming football match fixtures for ${league} for the next 7 days.
      Use Google Search to get the specific dates and times.
      
      IMPORTANT: Convert all match times to Indian Standard Time (IST) (UTC+05:30).
      
      Return a JSON array of objects representing the matches.
      Each object must have these keys:
      - "homeTeam": Name of the home team
      - "awayTeam": Name of the away team
      - "date": Date string (e.g., "Dec 5")
      - "time": Time string (e.g., "19:45 IST")
      
      Example format:
      [
        {"homeTeam": "Arsenal", "awayTeam": "Liverpool", "date": "Dec 4", "time": "23:30 IST"}
      ]
      
      Return ONLY the JSON array inside a markdown code block (e.g., \`\`\`json [ ... ] \`\`\`).
    `;

    // Use Flash for simple extraction tasks to keep it fast
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    
    // Extract JSON from code block
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
      try {
        const fixtures = JSON.parse(jsonMatch[1]);
        if (Array.isArray(fixtures)) {
          return fixtures;
        }
      } catch (e) {
        console.error("Failed to parse fixture JSON", e);
      }
    }
    
    // Fallback if parsing fails or no code block
    return [];
  } catch (error) {
    console.error("Gemini Fixture Fetch Error:", error);
    return [];
  }
};
