
/* =====================================================
   KENYAN CONSUMER SENTIMENT OBSERVATORY
   FUTURISTIC NEON DASHBOARD CONTROLLER
===================================================== */

const nlp = new NLPEngine();
const inference = new InferenceEngine();

const reviewInput = document.getElementById("reviewInput");
const analyseBtn = document.getElementById("analyseBtn");
const results = document.getElementById("results");
const executiveSummary = document.getElementById("executive-summary");

/* =====================================================
   ASPECT AND 3D SPHERE CONFIGURATION
===================================================== */

const sphereConfig = {
    "Network Speed": {
        id: "network-sphere",
        key: "network_speed",
        x: -2.3,
        y: 0,
        z: 0
    },

    "Transaction Fees": {
        id: "fees-sphere",
        key: "transaction_fees",
        x: 0,
        y: 1.55,
        z: 0
    },

    "Delivery": {
        id: "delivery-sphere",
        key: "delivery",
        x: 2.3,
        y: 0,
        z: 0
    },

    "Customer Support": {
        id: "support-sphere",
        key: "support",
        x: 0,
        y: -1.45,
        z: 0
    }
};

/* =====================================================
   UTILITY FUNCTIONS
===================================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getSentimentColor(sentiment) {
    if (sentiment === "Positive") return "#00ed79";
    if (sentiment === "Negative") return "#ff303d";
    return "#ffd21c";
}

function getSentiment(score) {
    if (score > 0.05) return "Positive";
    if (score < -0.05) return "Negative";
    return "Neutral";
}

function getElement(id) {
    return document.getElementById(id);
}

/* =====================================================
   INITIALISE APPLICATION
===================================================== */

async function initialiseApplication() {
    analyseBtn.disabled = true;
    analyseBtn.textContent = "Loading knowledge base...";

    try {
        const loaded = await inference.loadKnowledgeBase();

        if (loaded) {
            analyseBtn.disabled = false;
            analyseBtn.textContent = "Analyse Review Batch";

            results.innerHTML =
                "<p>System ready. Enter multiple customer reviews.</p>";

            console.log("Observatory application ready.");
            console.log("Business rules:", inference.rules.length);

        } else {
            throw new Error("Could not load kb.json.");
        }

    } catch (error) {
        console.error("Initialisation error:", error);

        results.innerHTML =
            `<p class="error">${escapeHTML(error.message)} Check Five Server and kb.json.</p>`;

        analyseBtn.textContent = "Knowledge Base Error";
    }
}

/* =====================================================
   BATCH REVIEW ANALYSIS
===================================================== */

function analyseCustomerBatch() {
    const reviews = reviewInput.value
        .split(/\r?\n/)
        .map(review => review.trim())
        .filter(review => review.length > 0);

    if (reviews.length === 0) {
        results.innerHTML =
            "<p>Please enter at least one customer review.</p>";
        return;
    }

    analyseBtn.disabled = true;
    analyseBtn.textContent = "Analysing...";

    try {
        // Analyse all customer reviews.
        const analyses = reviews.map(review =>
            nlp.analyseReview(review)
        );

        // Execute business intelligence rules.
        const batchResult = inference.evaluateBatch(analyses);

        // Update all dashboard components.
        displayBatchResults(reviews, batchResult);

        updateObservatory(batchResult.statistics);

        updateTokenHUD(analyses);

        updateExecutiveSummary(
            reviews.length,
            batchResult.statistics,
            batchResult.alerts
        );

        console.log("Batch analysis completed:", batchResult);

    } catch (error) {
        console.error("Analysis error:", error);

        results.innerHTML =
            `<p class="error">Analysis failed: ${escapeHTML(error.message)}</p>`;

    } finally {
        analyseBtn.disabled = false;
        analyseBtn.textContent = "Analyse Review Batch";
    }
}

/* =====================================================
   DYNAMIC 3D SENTIMENT OBSERVATORY
===================================================== */

function updateObservatory(statistics) {

    for (const [aspect, config] of Object.entries(sphereConfig)) {

        const sphere = getElement(config.id);

        if (!sphere) {
            console.warn("Missing 3D sphere:", config.id);
            continue;
        }

        const stats = statistics[config.key];

        // Reset aspects without detected reviews.
        if (!stats) {
            sphere.setAttribute("color", "#ffd21c");
            sphere.setAttribute("scale", "1 1 1");

            sphere.setAttribute("position", {
                x: config.x,
                y: config.y,
                z: config.z
            });

            continue;
        }

        const total =
            stats.positive + stats.negative + stats.neutral;

        const averageScore =
            total > 0 ? stats.totalScore / total : 0;

        const sentiment = getSentiment(averageScore);

        // Sphere grows according to review volume.
        const scale = Math.min(
            1.7,
            0.9 + total * 0.10
        );

        // Sentiment changes sphere elevation.
        const elevation = averageScore * 0.65;

        // Apply sentiment colour.
        sphere.setAttribute(
            "color",
            getSentimentColor(sentiment)
        );

        // Update sphere size.
        sphere.setAttribute(
            "scale",
            `${scale} ${scale} ${scale}`
        );

        // Update sphere position.
        sphere.setAttribute("position", {
            x: config.x,
            y: config.y + elevation,
            z: config.z
        });
    }
}

/* =====================================================
   TOKEN POLARITY BREAKDOWN
===================================================== */

function updateTokenHUD(analyses) {

    const tokenCounts = {};

    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount = 0;

    for (const analysis of analyses) {

        if (!Array.isArray(analysis.tokens)) continue;

        const tokens = analysis.tokens;

        for (let i = 0; i < tokens.length; i++) {

            const word = tokens[i];

            const score = nlp.analyseSentiment(tokens, i);

            let polarity = "Neutral";

            if (score > 0) {
                polarity = "Positive";
                positiveCount++;

            } else if (score < 0) {
                polarity = "Negative";
                negativeCount++;

            } else {
                neutralCount++;
            }

            if (!tokenCounts[word]) {
                tokenCounts[word] = {
                    score: 0,
                    occurrences: 0,
                    polarity: "Neutral"
                };
            }

            tokenCounts[word].score += score;
            tokenCounts[word].occurrences++;

            const average =
                tokenCounts[word].score /
                tokenCounts[word].occurrences;

            tokenCounts[word].polarity =
                average > 0 ? "Positive" :
                average < 0 ? "Negative" :
                "Neutral";
        }
    }

    // Sort words by frequency.
    const sortedTokens = Object.entries(tokenCounts)
        .sort((a, b) =>
            b[1].occurrences - a[1].occurrences
        )
        .slice(0, 12);

    const tokenPanel = getElement("token-polarity-list");

    if (tokenPanel) {

        if (sortedTokens.length === 0) {
            tokenPanel.innerHTML =
                '<p class="empty-state">No tokens detected.</p>';

        } else {

            tokenPanel.innerHTML = sortedTokens
                .map(([word, data]) => `
                    <div class="token-row">

                        <span class="token-word">
                            ${escapeHTML(word)}
                        </span>

                        <span class="token-polarity ${data.polarity}">
                            ${data.polarity}
                        </span>

                        <span class="token-count">
                            (${data.occurrences})
                        </span>

                    </div>
                `).join("");
        }
    }

    // Calculate token sentiment percentages.
    const total =
        positiveCount + neutralCount + negativeCount;

    const positivePercent =
        total ? positiveCount / total * 100 : 0;

    const neutralPercent =
        total ? neutralCount / total * 100 : 0;

    const negativePercent =
        total ? negativeCount / total * 100 : 0;

    // Update sentiment counters.
    getElement("positive-count").textContent = positiveCount;
    getElement("neutral-count").textContent = neutralCount;
    getElement("negative-count").textContent = negativeCount;

    // Update percentages.
    getElement("positive-percent").textContent =
        Math.round(positivePercent) + "%";

    getElement("neutral-percent").textContent =
        Math.round(neutralPercent) + "%";

    getElement("negative-percent").textContent =
        Math.round(negativePercent) + "%";

    // Update percentage bars.
    getElement("positive-bar").style.width =
        positivePercent + "%";

    getElement("neutral-bar").style.width =
        neutralPercent + "%";

    getElement("negative-bar").style.width =
        negativePercent + "%";
}

/* =====================================================
   DISPLAY BATCH ANALYSIS RESULTS
===================================================== */

function displayBatchResults(reviews, batchResult) {

    let html = `
        <h3>Batch Analysis Results</h3>

        <p>Total reviews analysed:
            <strong>${reviews.length}</strong>
        </p>

        <h3>Aspect Sentiment Results</h3>
    `;

    const entries = Object.entries(batchResult.statistics);

    if (entries.length === 0) {
        html += "<p>No business aspects were detected.</p>";
    }

    for (const [aspect, stats] of entries) {

        const total =
            stats.positive + stats.negative + stats.neutral;

        const average =
            total > 0 ? stats.totalScore / total : 0;

        const sentiment = getSentiment(average);

        html += `
            <div class="result-item">

                <strong>${escapeHTML(aspect)}</strong>

                <p>Overall sentiment: ${sentiment}</p>

                <p>Positive: ${stats.positive}</p>

                <p>Negative: ${stats.negative}</p>

                <p>Neutral: ${stats.neutral}</p>

                <p>Total observations: ${total}</p>

            </div>
        `;
    }

    html += "<h3>Business Intelligence Alerts</h3>";

    if (batchResult.alerts.length === 0) {
        html += "<p>No business intelligence rules were triggered.</p>";
    }

    for (const alert of batchResult.alerts) {

        const explanation = inference.explain(alert);

        html += `
            <div class="alert-item">

                <strong>
                    ${escapeHTML(explanation.rule)}
                </strong>

                <p>
                    Aspect:
                    ${escapeHTML(explanation.affectedAspect)}
                </p>

                <p>
                    Sentiment:
                    ${escapeHTML(explanation.detectedSentiment)}
                </p>

                <p>
                    Matching reviews:
                    ${escapeHTML(alert.count)}
                </p>

                <p>
                    Reason:
                    ${escapeHTML(explanation.reason)}
                </p>

                <p>
                    Recommended action:
                    ${escapeHTML(explanation.recommendedAction)}
                </p>

                <p>
                    Confidence:
                    ${Number(explanation.confidence).toFixed(2)}
                </p>

            </div>
        `;
    }

    results.innerHTML = html;
}

/* =====================================================
   EXECUTIVE INTELLIGENCE SUMMARY
===================================================== */

function updateExecutiveSummary(
    reviewCount,
    statistics,
    alerts
) {

    let positive = 0;
    let negative = 0;
    let neutral = 0;

    for (const stats of Object.values(statistics)) {

        positive += stats.positive;
        negative += stats.negative;
        neutral += stats.neutral;
    }

    const total = positive + negative + neutral;

    let overallSentiment = "Neutral";
    let sentimentColor = "#ffd21c";

    if (positive > negative) {
        overallSentiment = "Positive";
        sentimentColor = "#00ed79";

    } else if (negative > positive) {
        overallSentiment = "Negative";
        sentimentColor = "#ff5265";
    }

    // Update total reviews.
    getElement("total-reviews").textContent = reviewCount;

    // Update overall sentiment.
    const overallElement = getElement("overall-sentiment");

    overallElement.textContent = overallSentiment;
    overallElement.style.color = sentimentColor;

    // Update business alerts.
    getElement("business-alert-count").textContent =
        alerts.length;

    // Update priority actions.
    const priorityActions = getElement("priority-actions");

    if (alerts.length > 0) {

        priorityActions.innerHTML = alerts
            .slice(0, 4)
            .map(alert => `
                <span>
                    ✓ ${escapeHTML(
                        alert.action ||
                        alert.name ||
                        "Review business alert"
                    )}
                </span>
            `).join("");

    } else {

        priorityActions.innerHTML =
            "<span>No priority actions triggered.</span>";
    }

    // Update detailed executive summary.
    executiveSummary.innerHTML = `
        <h3>Executive Batch Overview</h3>

        <p>Reviews analysed:
            <strong>${reviewCount}</strong>
        </p>

        <p>Positive aspect observations: ${positive}</p>

        <p>Negative aspect observations: ${negative}</p>

        <p>Neutral aspect observations: ${neutral}</p>

        <p>Total aspect observations: ${total}</p>

        <p>Overall sentiment:
            <strong style="color:${sentimentColor}">
                ${overallSentiment}
            </strong>
        </p>

        <p>Business alerts generated:
            <strong>${alerts.length}</strong>
        </p>
    `;
}

/* =====================================================
   START APPLICATION
===================================================== */

analyseBtn.addEventListener(
    "click",
    analyseCustomerBatch
);

initialiseApplication();
