/**
 * The "Judge" - Decides if a sign allows parking based on current state.
 */
export class RuleEngine {
    constructor() {
        this.mockRegulations = [
            {
                text: "NO PARKING 8AM-10AM TUE",
                type: 'RESTRICTION',
                days: [2], // Tuesday
                startHour: 8,
                endHour: 10,
                violationMsg: "Street Cleaning (Tue 8-10am)"
            },
            {
                text: "2 HOUR PARKING 8AM-6PM MON-SAT",
                type: 'LIMITED',
                days: [1, 2, 3, 4, 5, 6],
                startHour: 8,
                endHour: 18,
                limitHours: 2,
                violationMsg: "Time Limit Exceeded (> 2 hours)"
            },
            {
                text: "NO STOPPING ANYTIME",
                type: 'PROHIBITED',
                days: [0, 1, 2, 3, 4, 5, 6],
                startHour: 0,
                endHour: 24,
                violationMsg: "Tow Away Zone (Anytime)"
            }
        ];
    }

    /**
     * Parses the sign text and issues a verdict.
     * In a real app, this would use LLM/Regex to parse arbitrary text.
     * Here, we match against known mock database patterns.
     */
    evaluate(signText) {
        // Simple heuristic matching for MVP
        const cleanText = signText.toUpperCase();
        let matchedRule = null;

        // Find matching rule
        if (cleanText.includes("NO PARKING") && cleanText.includes("8AM-10AM")) {
            matchedRule = this.mockRegulations[0];
        } else if (cleanText.includes("2 HOUR PARKING")) {
            matchedRule = this.mockRegulations[1];
        } else if (cleanText.includes("NO STOPPING")) {
            matchedRule = this.mockRegulations[2];
        }

        if (!matchedRule) {
            return {
                status: 'UNKNOWN',
                color: '#FFA500',
                message: "System Unsure. Proceed with Caution."
            };
        }

        // Apply Logic against Current Time
        const now = new Date();
        const day = now.getDay(); // 0 = Sun
        const hour = now.getHours();

        // Check 1: Is today a rule day?
        if (matchedRule.days.includes(day)) {
            // Check 2: Is it within rule hours?
            if (hour >= matchedRule.startHour && hour < matchedRule.endHour) {
                // Rule is ACTIVE
                if (matchedRule.type === 'RESTRICTION' || matchedRule.type === 'PROHIBITED') {
                    return {
                        status: 'VIOLATION',
                        color: '#FF0000',
                        message: `ILLEGAL: ${matchedRule.violationMsg}`,
                        fineEstimate: "$75.00"
                    };
                }
                if (matchedRule.type === 'LIMITED') {
                    return {
                        status: 'LIMITED',
                        color: '#FFFF00', // Yellow
                        message: `WARNING: ${matchedRule.limitHours} Hour Limit applies now.`,
                        timer: true
                    };
                }
            }
        }

        // If we are here, the rule doesn't apply right now (e.g. It's Sunday)
        return {
            status: 'ALLOWED',
            color: '#00FF00',
            message: "PARKING ALLOWED (Rule not active)",
        };
    }
}
