
class InferenceEngine {
    constructor() {
        this.rules = [];
    }

    async loadKnowledgeBase() {
        try {
            const response = await fetch("kb.json");

            if (!response.ok) {
                throw new Error("Could not load kb.json");
            }

            const data = await response.json();

            this.rules = Array.isArray(data)
                ? data
                : data.rules;

            if (!Array.isArray(this.rules)) {
                throw new Error("Invalid knowledge base structure.");
            }

            console.log("Loaded", this.rules.length, "business rules.");

            return true;

        } catch (error) {
            console.error("Knowledge base error:", error);
            return false;
        }
    }

    normalizeAspect(aspect) {
        const mapping = {
            "Network Speed": "network_speed",
            "Transaction Fees": "transaction_fees",
            "Customer Support": "support",
            "Delivery": "delivery"
        };

        return mapping[aspect] ||
            aspect.toLowerCase().replace(/\s+/g, "_");
    }

    evaluateBatch(analyses) {
        const statistics = {};

        // Count positive, negative and neutral reviews per aspect
        for (const analysis of analyses) {
            for (const [aspect, result] of Object.entries(analysis.aspects)) {
                const key = this.normalizeAspect(aspect);

                if (!statistics[key]) {
                    statistics[key] = {
                        positive: 0,
                        negative: 0,
                        neutral: 0,
                        totalScore: 0
                    };
                }

                statistics[key][result.sentiment.toLowerCase()]++;
                statistics[key].totalScore += result.score;
            }
        }

        const alerts = [];

        // Apply all knowledge-base rules
        for (const rule of this.rules) {
            const aspect = this.normalizeAspect(rule.aspect);
            const sentiment = rule.sentiment;
            const requiredCount = Number(rule.minCount || 1);

            const stats = statistics[aspect];

            if (!stats) continue;

            const actualCount = stats[sentiment] || 0;

            if (actualCount >= requiredCount) {
                alerts.push({
                    ruleId: rule.id,
                    name: rule.alert || rule.id,
                    aspect: aspect,
                    sentiment: sentiment,
                    count: actualCount,
                    requiredCount: requiredCount,
                    action: rule.action,
                    confidence: rule.cf,
                    explanation:
                        `${actualCount} reviews reported ${sentiment} ` +
                        `sentiment for ${aspect}. Rule requires ${requiredCount}.`
                });
            }
        }

        return {
            statistics: statistics,
            alerts: alerts
        };
    }

    explain(alert) {
        return {
            rule: alert.name,
            reason: alert.explanation,
            affectedAspect: alert.aspect,
            detectedSentiment: alert.sentiment,
            recommendedAction: alert.action,
            confidence: alert.confidence
        };
    }
}
