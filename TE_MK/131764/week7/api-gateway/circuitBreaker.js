class CircuitBreaker {
    constructor() {
        this.state = 'CLOSED';
        this.failures = 0;
        this.failureThreshold = 3;
        this.timeout = 10000;
        this.lastFailureTime = 0;
    }

    async execute(request) {
        if (this.state === 'OPEN') {
            if (Date.now() - this.lastFailureTime >= this.timeout) {
                this.state = 'HALF-OPEN';
            } else {
                throw new Error('Circuit Breaker is OPEN');
            }
        } else if (this.state === 'HALF-OPEN') {
            throw new Error('Recovery test in progress');
        }

        try {
            const response = await request();

            this.failures = 0;
            this.state = 'CLOSED';

            return response;
        } catch (error) {
            this.failures++;
            this.lastFailureTime = Date.now();

            if (
                this.failures >= this.failureThreshold ||
                this.state === 'HALF-OPEN'
            ) {
                this.state = 'OPEN';
            }

            throw error;
        }
    }
}

module.exports = CircuitBreaker;