/**
 * CyberSuite - Security Dashboard
 * Main JavaScript Application
 * 
 * Modular structure with separate modules for:
 * - Navigation
 * - Password Analyzer
 * - Phishing Detector
 * - Breach Checker
 * - Statistics
 */

// ===================================
// Application State
// ===================================
const AppState = {
    currentSection: 'dashboard',
    stats: {
        passwordsAnalyzed: 0,
        urlsScanned: 0,
        breachesDetected: 0,
        overallRisk: '--'
    }
};

// ===================================
// Navigation Module
// ===================================
const Navigation = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        // Sidebar navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.navigateTo(section);
            });
        });

        // Dashboard cards navigation
        document.querySelectorAll('.dashboard-card').forEach(card => {
            card.addEventListener('click', () => {
                const section = card.dataset.navigate;
                this.navigateTo(section);
            });
        });
    },

    navigateTo(section) {
        // Update state
        AppState.currentSection = section;

        // Update nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.section === section);
        });

        // Update sections
        document.querySelectorAll('.section').forEach(sec => {
            sec.classList.toggle('active', sec.id === section);
        });
    }
};

// ===================================
// Password Analyzer Module
// ===================================
const PasswordAnalyzer = {
    init() {
        this.input = document.getElementById('password-input');
        this.toggleBtn = document.getElementById('toggle-password');
        this.strengthFill = document.getElementById('strength-fill');
        this.strengthLabel = document.getElementById('strength-label');
        this.resultsContainer = document.getElementById('password-results');
        
        this.bindEvents();
    },

    bindEvents() {
        // Real-time password analysis
        this.input.addEventListener('input', () => {
            this.analyze(this.input.value);
        });

        // Toggle password visibility
        this.toggleBtn.addEventListener('click', () => {
            const type = this.input.type === 'password' ? 'text' : 'password';
            this.input.type = type;
            this.toggleBtn.classList.toggle('active');
        });
    },

    analyze(password) {
        if (!password) {
            this.reset();
            return;
        }

        // Update stats
        AppState.stats.passwordsAnalyzed++;
        Statistics.update();

        // Check requirements
        const requirements = this.checkRequirements(password);
        this.updateRequirementsUI(requirements);

        // Calculate strength
        const strength = this.calculateStrength(password, requirements);
        this.updateStrengthMeter(strength);

        // Show results
        this.showResults(password, strength, requirements);
    },

    checkRequirements(password) {
        return {
            length: password.length >= 8,
            upper: /[A-Z]/.test(password),
            lower: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[^A-Za-z0-9]/.test(password)
        };
    },

    updateRequirementsUI(requirements) {
        const reqMap = {
            length: 'req-length',
            upper: 'req-upper',
            lower: 'req-lower',
            number: 'req-number',
            special: 'req-special'
        };

        for (const [key, id] of Object.entries(reqMap)) {
            const el = document.getElementById(id);
            if (el) {
                el.classList.toggle('met', requirements[key]);
                el.querySelector('.req-icon').textContent = requirements[key] ? '●' : '○';
            }
        }
    },

    calculateStrength(password, requirements) {
        let score = 0;
        const metCount = Object.values(requirements).filter(Boolean).length;

        // Base score from requirements (max 50 points)
        score += (metCount / 5) * 50;

        // Length bonus (up to 20 points)
        if (password.length >= 16) score += 20;
        else if (password.length >= 12) score += 15;
        else if (password.length >= 8) score += 10;

        // Character diversity bonus (up to 15 points)
        const uniqueChars = new Set(password).size;
        score += Math.min(uniqueChars / password.length * 15, 15);

        // Penalty for common patterns
        if (/(.)\1{2,}/.test(password)) score -= 10; // Repeated characters
        if (/^(123|abc|qwerty|password|admin)/i.test(password)) score -= 20;
        if (/^[0-9]+$/.test(password)) score -= 15; // Only numbers
        if (/^[a-zA-Z]+$/.test(password)) score -= 15; // Only letters

        return Math.max(0, Math.min(100, Math.round(score)));
    },

    updateStrengthMeter(strength) {
        this.strengthFill.style.width = `${strength}%`;
        
        let label, color;
        if (strength < 30) {
            label = 'Weak';
            color = 'var(--color-danger)';
        } else if (strength < 60) {
            label = 'Fair';
            color = 'var(--color-warning)';
        } else if (strength < 80) {
            label = 'Good';
            color = '#88dd00';
        } else {
            label = 'Strong';
            color = 'var(--color-success)';
        }

        this.strengthLabel.textContent = label;
        this.strengthLabel.style.color = color;
        this.strengthFill.style.backgroundPosition = `${(strength / 100) * 100}% 0%`;
    },

    showResults(password, strength, requirements) {
        const metCount = Object.values(requirements).filter(Boolean).length;
        const crackTime = this.estimateCrackTime(password);
        
        this.resultsContainer.innerHTML = `
            <div class="score-display">
                <div class="score-value" style="color: ${this.getStrengthColor(strength)}">
                    ${strength}/100
                </div>
                <div class="score-label">Strength Score</div>
            </div>
            <div class="result-item">
                <span class="result-item-label">Password Length</span>
                <span class="result-item-value">${password.length} characters</span>
            </div>
            <div class="result-item">
                <span class="result-item-label">Requirements Met</span>
                <span class="result-item-value ${metCount >= 4 ? 'safe' : metCount >= 3 ? 'warning' : 'danger'}">
                    ${metCount}/5
                </span>
            </div>
            <div class="result-item">
                <span class="result-item-label">Est. Crack Time</span>
                <span class="result-item-value ${strength >= 80 ? 'safe' : strength >= 60 ? 'warning' : 'danger'}">
                    ${crackTime}
                </span>
            </div>
            <div class="result-item">
                <span class="result-item-label">Security Level</span>
                <span class="threat-badge ${strength >= 80 ? 'safe' : strength >= 60 ? 'warning' : 'danger'}">
                    ${strength >= 80 ? 'Secure' : strength >= 60 ? 'Moderate' : 'Vulnerable'}
                </span>
            </div>
            ${this.getRecommendations(password, strength, requirements)}
        `;
    },

    getStrengthColor(strength) {
        if (strength < 30) return 'var(--color-danger)';
        if (strength < 60) return 'var(--color-warning)';
        if (strength < 80) return '#88dd00';
        return 'var(--color-success)';
    },

    estimateCrackTime(password) {
        // Simplified estimation based on entropy
        let charsetSize = 0;
        if (/[a-z]/.test(password)) charsetSize += 26;
        if (/[A-Z]/.test(password)) charsetSize += 26;
        if (/[0-9]/.test(password)) charsetSize += 10;
        if (/[^A-Za-z0-9]/.test(password)) charsetSize += 33;

        const entropy = password.length * Math.log2(charsetSize || 1);
        
        // Assuming 10 billion guesses per second
        const guessesPerSecond = 10e9;
        const combinations = Math.pow(charsetSize, password.length);
        const seconds = combinations / guessesPerSecond / 2;

        if (seconds < 0.001) return 'Instantly';
        if (seconds < 1) return 'Less than a second';
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
        if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
        if (seconds < 2592000) return `${Math.round(seconds / 86400)} days`;
        if (seconds < 31536000) return `${Math.round(seconds / 2592000)} months`;
        if (seconds < 31536000 * 100) return `${Math.round(seconds / 31536000)} years`;
        if (seconds < 31536000 * 1000000) return `${Math.round(seconds / 31536000 / 1000)}K years`;
        return 'Centuries+';
    },

    getRecommendations(password, strength, requirements) {
        const recommendations = [];
        
        if (!requirements.length) recommendations.push('Use at least 8 characters (12+ recommended)');
        if (!requirements.upper) recommendations.push('Add uppercase letters');
        if (!requirements.lower) recommendations.push('Add lowercase letters');
        if (!requirements.number) recommendations.push('Add numbers');
        if (!requirements.special) recommendations.push('Add special characters (!@#$%^&*)');
        if (strength < 60 && password.length < 12) recommendations.push('Consider using a longer passphrase');
        if (/(.)\1{2,}/.test(password)) recommendations.push('Avoid repeated characters');

        if (recommendations.length === 0) {
            return '';
        }

        return `
            <div class="breach-recommendations">
                <h5>Recommendations</h5>
                <ul>
                    ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;
    },

    reset() {
        this.strengthFill.style.width = '0%';
        this.strengthLabel.textContent = 'Enter a password';
        this.strengthLabel.style.color = 'var(--text-secondary)';
        this.resultsContainer.innerHTML = `
            <div class="result-placeholder">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" stroke-width="2"/>
                    <path d="M7 11V7C7 4.23858 9.23858 2 12 2C14.7614 2 17 4.23858 17 7V11" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>Start typing to analyze your password</p>
            </div>
        `;
        
        document.querySelectorAll('.requirement').forEach(req => {
            req.classList.remove('met');
            req.querySelector('.req-icon').textContent = '○';
        });
    }
};

// ===================================
// Phishing Detector Module
// ===================================
const PhishingDetector = {
    // Known phishing keywords
    phishingKeywords: [
        'login', 'signin', 'account', 'verify', 'secure', 'update',
        'confirm', 'suspended', 'locked', 'urgent', 'action',
        'banking', 'paypal', 'amazon', 'apple', 'microsoft',
        'netflix', 'facebook', 'google', 'dropbox'
    ],

    // Suspicious TLDs
    suspiciousTlds: ['.xyz', '.top', '.club', '.work', '.date', '.bid', '.loan'],

    init() {
        this.input = document.getElementById('url-input');
        this.analyzeBtn = document.getElementById('analyze-url-btn');
        this.resultsContainer = document.getElementById('phishing-results');
        
        this.bindEvents();
    },

    bindEvents() {
        this.analyzeBtn.addEventListener('click', () => {
            this.analyze(this.input.value);
        });

        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.analyze(this.input.value);
            }
        });
    },

    analyze(url) {
        if (!url || !url.trim()) {
            this.showPlaceholder();
            return;
        }

        // Update stats
        AppState.stats.urlsScanned++;
        Statistics.update();

        // Normalize URL
        let normalizedUrl = url.trim();
        if (!normalizedUrl.startsWith('http://') && !normalizedUrl.startsWith('https://')) {
            normalizedUrl = 'https://' + normalizedUrl;
        }

        try {
            const urlObj = new URL(normalizedUrl);
            const analysis = this.performAnalysis(urlObj, normalizedUrl);
            this.showResults(urlObj, analysis);
        } catch (e) {
            this.resultsContainer.innerHTML = `
                <div class="result-item">
                    <span class="result-item-label">Status</span>
                    <span class="result-item-value danger">Invalid URL format</span>
                </div>
            `;
        }
    },

    performAnalysis(urlObj, originalUrl) {
        const checks = {
            https: this.checkHTTPS(urlObj),
            domainAge: this.checkDomainPatterns(urlObj),
            urlLength: this.checkURLLength(originalUrl),
            ipAddress: this.checkIPAddress(urlObj),
            phishingKeywords: this.checkPhishingKeywords(urlObj),
            suspiciousTLD: this.checkSuspiciousTLD(urlObj),
            subdomainCount: this.checkSubdomains(urlObj),
            specialChars: this.checkSpecialCharacters(originalUrl),
            brandImpersonation: this.checkBrandImpersonation(urlObj)
        };

        // Calculate threat score
        let threatScore = 0;
        for (const check of Object.values(checks)) {
            if (!check.safe) threatScore += check.weight || 1;
        }

        const maxScore = Object.values(checks).reduce((sum, c) => sum + (c.weight || 1), 0);
        const threatLevel = (threatScore / maxScore) * 100;

        return { checks, threatLevel };
    },

    checkHTTPS(urlObj) {
        const isHttps = urlObj.protocol === 'https:';
        return {
            name: 'HTTPS Encryption',
            safe: isHttps,
            message: isHttps ? 'Secure connection' : 'No HTTPS encryption',
            weight: 2
        };
    },

    checkDomainPatterns(urlObj) {
        const domain = urlObj.hostname;
        const suspicious = domain.includes('-') && domain.split('-').length > 2;
        return {
            name: 'Domain Pattern',
            safe: !suspicious,
            message: suspicious ? 'Suspicious hyphen pattern' : 'Normal domain pattern',
            weight: 1
        };
    },

    checkURLLength(url) {
        const isLong = url.length > 75;
        return {
            name: 'URL Length',
            safe: !isLong,
            message: isLong ? `Unusually long (${url.length} chars)` : `Normal length (${url.length} chars)`,
            weight: 1
        };
    },

    checkIPAddress(urlObj) {
        const isIP = /^(\d{1,3}\.){3}\d{1,3}$/.test(urlObj.hostname);
        return {
            name: 'IP Address',
            safe: !isIP,
            message: isIP ? 'Direct IP address (suspicious)' : 'Domain name used',
            weight: 2
        };
    },

    checkPhishingKeywords(urlObj) {
        const hostname = urlObj.hostname.toLowerCase();
        const found = this.phishingKeywords.filter(kw => hostname.includes(kw));
        const isSuspicious = found.length >= 2;
        return {
            name: 'Phishing Keywords',
            safe: !isSuspicious,
            message: isSuspicious ? `Found: ${found.join(', ')}` : 'No suspicious keywords',
            weight: 2
        };
    },

    checkSuspiciousTLD(urlObj) {
        const hostname = urlObj.hostname;
        const isSuspicious = this.suspiciousTlds.some(tld => hostname.endsWith(tld));
        return {
            name: 'Top-Level Domain',
            safe: !isSuspicious,
            message: isSuspicious ? 'Suspicious TLD detected' : 'Standard TLD',
            weight: 1
        };
    },

    checkSubdomains(urlObj) {
        const parts = urlObj.hostname.split('.');
        const count = parts.length - 2; // Exclude TLD and main domain
        const isSuspicious = count > 2;
        return {
            name: 'Subdomains',
            safe: !isSuspicious,
            message: isSuspicious ? `${count} subdomains (suspicious)` : `${count} subdomain(s)`,
            weight: 1
        };
    },

    checkSpecialCharacters(url) {
        const specialCount = (url.match(/[&@#%=]/g) || []).length;
        const isSuspicious = specialCount > 3;
        return {
            name: 'Special Characters',
            safe: !isSuspicious,
            message: isSuspicious ? `${specialCount} special chars found` : `${specialCount} special chars`,
            weight: 1
        };
    },

    checkBrandImpersonation(urlObj) {
        const hostname = urlObj.hostname.toLowerCase();
        const brands = ['paypal', 'amazon', 'apple', 'microsoft', 'netflix', 'facebook', 'google', 'dropbox', 'bank'];
        const found = brands.filter(brand => hostname.includes(brand));
        
        // Check if it's likely impersonation (brand name + extra words)
        const isImpersonation = found.length > 0 && (
            hostname.includes('-') || 
            hostname.includes('login') || 
            hostname.includes('secure') ||
            hostname.includes('verify')
        );
        
        return {
            name: 'Brand Impersonation',
            safe: !isImpersonation,
            message: isImpersonation ? `Possible ${found[0]} impersonation` : 'No brand impersonation detected',
            weight: 3
        };
    },

    showResults(urlObj, analysis) {
        const { checks, threatLevel } = analysis;
        const level = threatLevel < 30 ? 'safe' : threatLevel < 60 ? 'warning' : 'danger';
        const levelText = threatLevel < 30 ? 'Safe' : threatLevel < 60 ? 'Caution' : 'Dangerous';

        this.resultsContainer.innerHTML = `
            <div class="result-item">
                <span class="result-item-label">Analyzed URL</span>
            </div>
            <div style="word-break: break-all; color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 16px;">
                ${urlObj.href}
            </div>
            <div class="result-item">
                <span class="result-item-label">Threat Level</span>
                <span class="threat-badge ${level}">${levelText} (${Math.round(threatLevel)}%)</span>
            </div>
            ${Object.values(checks).map(check => `
                <div class="result-item">
                    <span class="result-item-label">${check.name}</span>
                    <span class="result-item-value ${check.safe ? 'safe' : 'warning'}">
                        ${check.message}
                    </span>
                </div>
            `).join('')}
            ${threatLevel >= 30 ? `
                <div class="breach-recommendations">
                    <h5>Safety Recommendations</h5>
                    <ul>
                        ${threatLevel >= 60 ? '<li>⚠️ Do not enter personal information on this site</li>' : ''}
                        ${!checks.https.safe ? '<li>Look for HTTPS in the address bar</li>' : ''}
                        ${!checks.brandImpersonation.safe ? '<li>Verify you are on the official website</li>' : ''}
                        ${!checks.ipAddress.safe ? '<li>Legitimate sites use domain names, not IP addresses</li>' : ''}
                        <li>When in doubt, navigate directly to the official website</li>
                    </ul>
                </div>
            ` : '<div style="text-align: center; padding: 16px; color: var(--color-success);">✓ This URL appears to be safe</div>'}
        `;
    },

    showPlaceholder() {
        this.resultsContainer.innerHTML = `
            <div class="result-placeholder">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M12 8V12L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                <p>Enter a URL and click Analyze</p>
            </div>
        `;
    }
};

// ===================================
// Breach Checker Module
// ===================================
const BreachChecker = {
    // Simulated breach database (for demonstration)
    simulatedBreaches: {
        'test@example.com': { count: 5, risk: 'high', breaches: ['Adobe', 'LinkedIn', 'Dropbox', 'Canva', 'Facebook'] },
        'user@gmail.com': { count: 3, risk: 'medium', breaches: ['LinkedIn', 'Adobe', 'Canva'] },
        'admin@company.com': { count: 7, risk: 'high', breaches: ['Adobe', 'LinkedIn', 'Dropbox', 'Canva', 'Facebook', 'Twitter', 'Yahoo'] },
        'john.doe@email.com': { count: 2, risk: 'low', breaches: ['LinkedIn', 'Adobe'] }
    },

    init() {
        this.input = document.getElementById('email-input');
        this.checkBtn = document.getElementById('check-breach-btn');
        this.resultsContainer = document.getElementById('breach-results');
        
        this.bindEvents();
    },

    bindEvents() {
        this.checkBtn.addEventListener('click', () => {
            this.check(this.input.value);
        });

        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.check(this.input.value);
            }
        });
    },

    check(email) {
        if (!email || !email.trim()) {
            this.showPlaceholder();
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            this.resultsContainer.innerHTML = `
                <div class="result-item">
                    <span class="result-item-label">Status</span>
                    <span class="result-item-value danger">Invalid email format</span>
                </div>
            `;
            return;
        }

        // Show loading
        this.showLoading();

        // Simulate API call delay
        setTimeout(() => {
            const result = this.simulateBreachCheck(email.trim().toLowerCase());
            this.showResults(result);
            
            // Update stats
            if (result.count > 0) {
                AppState.stats.breachesDetected += result.count;
            }
            Statistics.update();
        }, 1500);
    },

    simulateBreachCheck(email) {
        // Check if email is in our simulated database
        if (this.simulatedBreaches[email]) {
            return this.simulatedBreaches[email];
        }

        // Generate deterministic but randomized results based on email
        const hash = this.hashEmail(email);
        const count = hash % 5; // 0-4 breaches
        
        if (count === 0) {
            return { count: 0, risk: 'safe', breaches: [] };
        }

        const allBreaches = ['Adobe', 'LinkedIn', 'Dropbox', 'Canva', 'Facebook', 'Twitter', 'Yahoo', 'MySpace', 'Collection #1', 'Verifications.io'];
        const breaches = [];
        const usedIndices = new Set();
        
        for (let i = 0; i < count; i++) {
            let idx;
            do {
                idx = (hash + i * 7) % allBreaches.length;
            } while (usedIndices.has(idx));
            usedIndices.add(idx);
            breaches.push(allBreaches[idx]);
        }

        const risk = count <= 1 ? 'low' : count <= 3 ? 'medium' : 'high';

        return { count, risk, breaches };
    },

    hashEmail(email) {
        let hash = 0;
        for (let i = 0; i < email.length; i++) {
            const char = email.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash);
    },

    showLoading() {
        this.resultsContainer.innerHTML = `
            <div class="loading">
                <div class="loading-spinner"></div>
            </div>
        `;
    },

    showResults(result) {
        const { count, risk, breaches } = result;
        const riskClass = risk === 'safe' ? 'safe' : risk === 'low' ? 'safe' : risk === 'medium' ? 'warning' : 'danger';
        const statusText = count === 0 
            ? 'No breaches found' 
            : `Found in ${count} known data breach${count > 1 ? 'es' : ''}`;

        this.resultsContainer.innerHTML = `
            <div class="breach-result">
                <div class="breach-count ${riskClass}">${count}</div>
                <div class="breach-status">${statusText}</div>
                <span class="threat-badge ${riskClass}">
                    Risk Level: ${risk === 'safe' ? 'Low' : risk.charAt(0).toUpperCase() + risk.slice(1)}
                </span>
            </div>
            ${count > 0 ? `
                <div class="result-item" style="margin-top: 20px;">
                    <span class="result-item-label">Breaches Detected</span>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0;">
                    ${breaches.map(b => `<span class="threat-badge warning">${b}</span>`).join('')}
                </div>
                <div class="breach-recommendations">
                    <h5>Recommended Actions</h5>
                    <ul>
                        <li>Change your password for this email immediately</li>
                        <li>Enable two-factor authentication (2FA)</li>
                        <li>Use unique passwords for each account</li>
                        <li>Monitor your accounts for suspicious activity</li>
                        <li>Consider using a password manager</li>
                    </ul>
                </div>
            ` : `
                <div style="text-align: center; padding: 20px;">
                    <div style="color: var(--color-success); font-size: 1.25rem; margin-bottom: 8px;">✓ Good News!</div>
                    <p style="color: var(--text-secondary); font-size: 0.875rem;">
                        This email was not found in our simulated breach database.
                        However, always practice good security hygiene.
                    </p>
                </div>
            `}
        `;
    },

    showPlaceholder() {
        this.resultsContainer.innerHTML = `
            <div class="result-placeholder">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.65 16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="2"/>
                </svg>
                <p>Enter an email address to check</p>
            </div>
        `;
    }
};

// ===================================
// Statistics Module
// ===================================
const Statistics = {
    init() {
        this.update();
    },

    update() {
        // Animate number updates
        this.animateValue('stat-passwords', AppState.stats.passwordsAnalyzed);
        this.animateValue('stat-urls', AppState.stats.urlsScanned);
        this.animateValue('stat-breaches', AppState.stats.breachesDetected);
        
        // Calculate overall risk
        const risk = this.calculateOverallRisk();
        document.getElementById('stat-risk').textContent = risk;
    },

    animateValue(elementId, value) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const current = parseInt(element.textContent) || 0;
        if (current !== value) {
            element.textContent = value;
            element.style.transform = 'scale(1.2)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 200);
        }
    },

    calculateOverallRisk() {
        const { passwordsAnalyzed, urlsScanned, breachesDetected } = AppState.stats;
        
        if (passwordsAnalyzed === 0 && urlsScanned === 0 && breachesDetected === 0) {
            return '--';
        }

        // Simple risk calculation
        let riskScore = 0;
        
        if (breachesDetected > 5) riskScore += 3;
        else if (breachesDetected > 0) riskScore += 2;
        
        if (urlsScanned > 0) {
            // Assume some URLs might be dangerous
            riskScore += 1;
        }

        if (riskScore === 0) return 'Low';
        if (riskScore <= 2) return 'Medium';
        return 'High';
    }
};

// ===================================
// Initialize Application
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    Navigation.init();
    PasswordAnalyzer.init();
    PhishingDetector.init();
    BreachChecker.init();
    Statistics.init();

    console.log('CyberSuite Security Dashboard initialized');
});