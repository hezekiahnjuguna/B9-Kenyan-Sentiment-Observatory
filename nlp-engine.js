
class NLPEngine {
    constructor() {
        // Multilingual sentiment vocabulary
        this.lexicon = {
            positive: [
                "good", "great", "excellent", "amazing",
                "fast", "reliable", "friendly", "helpful",
                "nzuri", "poa", "safi", "bora",
                "vizuri", "haraka", "poa sana"
            ],

            negative: [
                "bad", "poor", "terrible", "slow",
                "expensive", "awful", "unreliable",
                "mbaya", "polepole", "ghali",
                "hasira", "shida", "imeharibika"
            ]
        };

        // Words that change sentiment intensity or direction
        this.negators = [
            "not", "never", "no", "si", "sio",
            "hapana", "hai", "ha"
        ];

        this.intensifiers = [
            "very", "extremely", "really",
            "sana", "kabisa", "more"
        ];

        // Business aspects and their related keywords
        this.aspects = {
            "Network Speed": [
                "network", "internet", "data",
                "speed", "signal", "4g", "5g",
                "mtandao", "haraka", "polepole"
            ],

            "Transaction Fees": [
                "fee", "fees", "charges", "cost",
                "expensive", "transaction",
                "charges", "malipo", "gharama", "ghali"
            ],

            "Delivery": [
                "delivery", "deliver", "package",
                "order", "shipping", "parcel",
                "usafirishaji", "mzigo"
            ],

            "Customer Support": [
                "support", "customer service",
                "staff", "agent", "help",
                "service", "huduma", "wafanyakazi"
            ]
        };
    }

    tokenize(text) {
        return text
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s]/gu, " ")
            .split(/\s+/)
            .filter(word => word.length > 0);
    }

    analyseSentiment(tokens, index) {
        const word = tokens[index];

        let sentiment = 0;

        if (this.lexicon.positive.includes(word)) {
            sentiment = 1;
        }

        if (this.lexicon.negative.includes(word)) {
            sentiment = -1;
        }

        if (sentiment === 0) {
            return 0;
        }

        // Check the two words immediately before the sentiment word
        const previousWords = tokens.slice(
            Math.max(0, index - 2),
            index
        );

        if (previousWords.some(w => this.negators.includes(w))) {
            sentiment *= -1;
        }

        if (previousWords.some(w => this.intensifiers.includes(w))) {
            sentiment *= 2;
        }

        return sentiment;
    }

    extractAspects(tokens) {
        const found = [];

        for (const [aspect, keywords] of Object.entries(this.aspects)) {
            const matched = keywords.some(keyword => {
                if (keyword.includes(" ")) {
                    return tokens.join(" ").includes(keyword);
                }

                return tokens.includes(keyword);
            });

            if (matched) {
                found.push(aspect);
            }
        }

        return found;
    }

    analyseReview(review) {
        const tokens = this.tokenize(review);
        const aspects = this.extractAspects(tokens);

        const aspectResults = {};

        for (const aspect of aspects) {
            aspectResults[aspect] = {
                score: 0,
                sentiment: "Neutral"
            };
        }

        for (let i = 0; i < tokens.length; i++) {
            const score = this.analyseSentiment(tokens, i);

            if (score === 0) continue;

            // Associate sentiment with detected aspects.
            // This is a simple prototype proximity approach.
            for (const aspect of aspects) {
                const keywords = this.aspects[aspect];

                const aspectPositions = tokens
                    .map((word, index) =>
                        keywords.includes(word) ? index : -1
                    )
                    .filter(index => index !== -1);

                const nearby = aspectPositions.some(position =>
                    Math.abs(position - i) <= 5
                );

                if (nearby) {
                    aspectResults[aspect].score += score;
                }
            }
        }

        for (const aspect of aspects) {
            const score = aspectResults[aspect].score;

            if (score > 0) {
                aspectResults[aspect].sentiment = "Positive";
            } else if (score < 0) {
                aspectResults[aspect].sentiment = "Negative";
            }
        }

        return {
            originalReview: review,
            tokens: tokens,
            aspects: aspectResults
        };
    }
}
