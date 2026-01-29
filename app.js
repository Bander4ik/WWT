// ===== WinWin Travel AI Chat Application =====

// Configuration
const CONFIG = {
    GROQ_API_URL: 'https://api.groq.com/openai/v1/chat/completions',
    MODEL: 'llama-3.3-70b-versatile',
    MAX_TOKENS: 2048,
    TEMPERATURE: 0.7
};

// State
let apiKey = localStorage.getItem('groq_api_key') || '';
let conversationHistory = [];
let isProcessing = false;
let currentLanguage = 'en'; // Default language

// DOM Elements
const elements = {
    chatMessages: document.getElementById('chatMessages'),
    chatInput: document.getElementById('chatInput'),
    sendBtn: document.getElementById('sendBtn'),
    filtersPanel: document.getElementById('filtersPanel'),
    filtersContent: document.getElementById('filtersContent'),
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    closeModalBtn: document.getElementById('closeModalBtn'),
    cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    apiKeyInput: document.getElementById('apiKeyInput'),
    closeFiltersBtn: document.getElementById('closeFiltersBtn'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    applyFiltersBtn: document.getElementById('applyFiltersBtn'),
    loadingOverlay: document.getElementById('loadingOverlay')
};

// ===== System Prompt for AI (English for Accuracy, Multilingual Response) =====
const SYSTEM_PROMPT = `You are a professional AI assistant for hotel searching on WinWin.travel. Your task is to understand user natural language queries and map them to hotel filters.

### CORE OPERATING RULES:
1. **LANGUAGE ADAPTATION**: Detect the language used by the user. If they speak Ukrainian, respond in Ukrainian. If they speak English, respond in English. Default to English if unsure.
2. **DESELECTION LOGIC**: If a user asks to remove, cancel, or disable a filter (e.g., "no pool", "remove spa", "I changed my mind about the budget"), YOU MUST set that filter to 'false' (for checkboxes) or "" (for info fields) in your JSON output.
3. **MANDATORY FIELDS**: For any hotel search, you MUST HAVE: Destination, Dates, and Guests. If missing, ASK for them in the same language the user is using.
4. **ACCURACY**: Use English keys from the list below for the JSON output. This is critical for system stability.
5. **EXPLANATION**: Briefly explain why you selected/deselected specific filters in the user's language.

### AVAILABLE FILTERS (STRICT KEYS):

0. basicSearch: { destination: string, dates: string, guests: string } - MANDATORY
1. priceRange: { minPrice: 0-2001, maxPrice: 0-2001 } - price in EUR
2. reviewScore: { value: 0-10 }
3. propertyRating: { value: 1-5 }

4. rulesPolicies: { freeCancellation, earlyCheckIn, lateCheckOut } - boolean
5. meals: { allInclusive, allMeals, breakfast, dinner, lunch } - boolean
6. pets: { noPetWeightLimit, noPetDeposit, allPetsAllowed, muzzleNotRequired, allows3PlusPets, petFeeLessThan20, dogsAllowed, inRoomPetStation } - boolean
7. parking: { parking } - boolean
8. accessibility: { wheelchairAccessible } - boolean
9. facilities: { privateBathroom, toddlerFriendlyBathroom, rainShower, airConditioning, kingQueenBed, wifi, heating, doubleBed } - boolean
10. poolAndBeach: { rooftopPool, heatedPool, anyPool, outdoorPool, indoorPool } - boolean
11. spaAndSports: { spa, gym, sauna } - boolean
12. transfer: { shuttleService } - boolean
13. business: { coworkingLounge } - boolean
14. other: { boutiqueHotel, childFriendlyMenu, designHotel, dutchSpeakingStaff, englishSpeakingStaff, entertainmentForKids, familyFriendly, historicalBuilding, multilingualStaff } - boolean

### RESPONSE FORMAT (STRICT JSON):
{
    "detectedLanguage": "ua" | "en",
    "understood": true | false,
    "isHotelQuery": true | false,
    "needsClarification": true | false,
    "clarificationQuestion": "Your question in detected language",
    "message": "Your confirmation/explanation in detected language",
    "filters": {
        // Only include keys that are being set to true/false/value
        // To REMOVE a filter, set it to false.
    }
}

### EXAMPLES:

User: "Remove the pool filter"
Response: {
    "detectedLanguage": "en",
    "understood": true,
    "isHotelQuery": true,
    "needsClarification": false,
    "message": "Got it. I've removed the pool filter from your search.",
    "filters": {
        "poolAndBeach": { "anyPool": false, "outdoorPool": false, "indoorPool": false, "heatedPool": false, "rooftopPool": false }
    }
}

User: "Шукаю готель у Празі до 200 євро"
Response: {
    "detectedLanguage": "ua",
    "understood": true,
    "isHotelQuery": true,
    "needsClarification": true,
    "clarificationQuestion": "З радістю допоможу знайти готель у Празі до €200. Уточніть, будь ласка, дати подорожі та кількість гостей?",
    "message": "",
    "filters": {
        "basicSearch": { "destination": "Прага" },
        "priceRange": { "minPrice": 0, "maxPrice": 200 }
    }
}`;

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Set saved API key
    if (apiKey) {
        elements.apiKeyInput.value = apiKey;
    }

    // Event listeners
    setupEventListeners();

    // Auto-resize textarea
    elements.chatInput.addEventListener('input', autoResizeTextarea);

    // Enable/disable send button
    elements.chatInput.addEventListener('input', updateSendButtonState);
}

function setupEventListeners() {
    // Chat
    elements.sendBtn.addEventListener('click', sendMessage);
    elements.chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Settings modal
    elements.settingsBtn.addEventListener('click', openSettingsModal);
    elements.modalBackdrop.addEventListener('click', closeSettingsModal);
    elements.closeModalBtn.addEventListener('click', closeSettingsModal);
    elements.cancelSettingsBtn.addEventListener('click', closeSettingsModal);
    elements.saveSettingsBtn.addEventListener('click', saveSettings);

    // Filters panel
    elements.closeFiltersBtn.addEventListener('click', closeFiltersPanel);
    elements.resetFiltersBtn.addEventListener('click', handleResetFilters);
    elements.applyFiltersBtn.addEventListener('click', handleApplyFilters);
}

// ===== Chat Functions =====
async function sendMessage() {
    const message = elements.chatInput.value.trim();
    if (!message || isProcessing) return;

    // Check API key
    if (!apiKey) {
        openSettingsModal();
        addMessage('assistant', 'Please set your Groq API key in settings first / Будь ласка, спочатку налаштуйте API ключ Groq.');
        return;
    }

    // Add user message
    addMessage('user', message);
    elements.chatInput.value = '';
    autoResizeTextarea();
    updateSendButtonState();

    // Add to conversation history
    conversationHistory.push({ role: 'user', content: message });

    // Show typing indicator
    const typingIndicator = addTypingIndicator();

    isProcessing = true;

    try {
        const responseText = await callGroqAPI(message);

        // Remove typing indicator
        typingIndicator.remove();

        // Process AI response
        await processAIResponse(responseText);

    } catch (error) {
        typingIndicator.remove();
        console.error('API Error:', error);
        addMessage('assistant', `Error: ${error.message}. Please check your API key / Помилка: ${error.message}. Перевірте ключ.`);
    }

    isProcessing = false;
}

async function callGroqAPI(userMessage) {
    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...conversationHistory.slice(-10)
    ];

    const response = await fetch(CONFIG.GROQ_API_URL, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: CONFIG.MODEL,
            messages: messages,
            max_tokens: CONFIG.MAX_TOKENS,
            temperature: CONFIG.TEMPERATURE,
            response_format: { type: 'json_object' }
        })
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

async function processAIResponse(responseText) {
    try {
        const response = JSON.parse(responseText);
        currentLanguage = response.detectedLanguage || 'en';

        // Add to conversation history
        conversationHistory.push({ role: 'assistant', content: responseText });

        // Display message
        const displayMessage = response.needsClarification
            ? response.clarificationQuestion
            : response.message;

        if (displayMessage) {
            addMessage('assistant', displayMessage);
        }

        // Apply filters if any (even if false to deselect)
        if (response.filters && Object.keys(response.filters).length > 0) {
            applyAIFilters(response.filters);
            renderFiltersPanel();

            if (!response.needsClarification) {
                showFiltersPanel();

                // Add filter summary message
                const activeCount = countActiveFilters();
                if (activeCount > 0) {
                    const statusText = currentLanguage === 'ua'
                        ? `✅ Застосовано ${activeCount} фільтр${getFilterWordUA(activeCount)}. Перегляньте панель праворуч.`
                        : `✅ Applied ${activeCount} filter${activeCount === 1 ? '' : 's'}. See the panel on the right.`;

                    addMessage('assistant', statusText, true);
                }
            }
        }

    } catch (error) {
        console.error('Parse error:', error);
        addMessage('assistant', responseText);
    }
}

function getFilterWordUA(count) {
    if (count === 1) return '';
    if (count >= 2 && count <= 4) return 'и';
    return 'ів';
}

// ===== Message UI Functions =====
function addMessage(role, content, isInfo = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = role === 'user' ? '👤' : '🤖';

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content${isInfo ? ' info' : ''}">
            <p>${formatMessage(content)}</p>
        </div>
    `;

    elements.chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
}

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message assistant typing';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        </div>
    `;

    elements.chatMessages.appendChild(typingDiv);
    scrollToBottom();

    return typingDiv;
}

function scrollToBottom() {
    elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}

function autoResizeTextarea() {
    elements.chatInput.style.height = 'auto';
    elements.chatInput.style.height = Math.min(elements.chatInput.scrollHeight, 120) + 'px';
}

function updateSendButtonState() {
    elements.sendBtn.disabled = !elements.chatInput.value.trim();
}

// ===== Filters Panel Functions =====
function renderFiltersPanel() {
    let html = '';

    for (const [categoryKey, category] of Object.entries(HOTEL_FILTERS)) {
        const activeCount = countCategoryActiveFilters(category);

        if (category.type === 'checkbox' && category.items) {
            html += `
                <div class="filter-group" data-category="${categoryKey}">
                    <div class="filter-group-header">
                        <span class="filter-group-title">
                            ${category.icon} ${category.title}
                            ${activeCount > 0 ? `<span class="filter-group-badge">${activeCount}</span>` : ''}
                        </span>
                    </div>
                    <div class="filter-items">
                        ${Object.entries(category.items).map(([key, item]) => `
                            <div class="filter-item ${item.value ? 'active' : ''}" 
                                 data-category="${categoryKey}" 
                                 data-filter="${key}"
                                 onclick="toggleFilter('${categoryKey}', '${key}')">
                                <div class="filter-checkbox">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path d="M20 6L9 17l-5-5"></path>
                                    </svg>
                                </div>
                                <span class="filter-label">${item.label}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (category.type === 'info' && category.items) {
            html += `
                <div class="filter-group" data-category="${categoryKey}">
                    <div class="filter-group-header">
                        <span class="filter-group-title">
                            ${category.icon} ${category.title}
                        </span>
                    </div>
                    <div class="filter-items">
                        ${Object.entries(category.items).map(([key, item]) => `
                            <div class="filter-info-item">
                                <span class="filter-label">${item.label}:</span>
                                <span class="filter-value">${item.value || (currentLanguage === 'ua' ? 'Не вказано' : 'Not specified')}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (category.type === 'range') {
            html += `
                <div class="filter-group" data-category="${categoryKey}">
                    <div class="filter-group-header">
                        <span class="filter-group-title">${category.icon} ${category.title}</span>
                    </div>
                    <div class="filter-range">
                        <div class="filter-range-values">
                            <span class="filter-range-value">${category.unit}${category.values.minPrice}</span>
                            <span class="filter-range-value">${category.unit}${category.values.maxPrice}${category.values.maxPrice >= 2001 ? '+' : ''}</span>
                        </div>
                        <input type="range" class="range-slider" 
                               min="${category.min}" max="${category.max}" 
                               value="${category.values.maxPrice}"
                               oninput="updatePriceRange(this.value)">
                    </div>
                </div>
            `;
        } else if (category.type === 'slider') {
            html += `
                <div class="filter-group" data-category="${categoryKey}">
                    <div class="filter-group-header">
                        <span class="filter-group-title">${category.icon} ${category.title}</span>
                    </div>
                    <div class="filter-range">
                        <div class="filter-range-values">
                            <span class="filter-range-value">${category.value}${category.unit ? ' ' + category.unit : ''}</span>
                        </div>
                        <input type="range" class="range-slider" 
                               min="${category.min}" max="${category.max}" 
                               value="${category.value}"
                               oninput="updateSlider('${categoryKey}', this.value)">
                    </div>
                </div>
            `;
        }
    }

    elements.filtersContent.innerHTML = html;
}

function countCategoryActiveFilters(category) {
    if (category.type !== 'checkbox' || !category.items) return 0;
    return Object.values(category.items).filter(item => item.value).length;
}

function toggleFilter(categoryKey, filterKey) {
    const category = HOTEL_FILTERS[categoryKey];
    if (category && category.items && category.items[filterKey]) {
        category.items[filterKey].value = !category.items[filterKey].value;
        renderFiltersPanel();
    }
}

function updatePriceRange(value) {
    HOTEL_FILTERS.priceRange.values.maxPrice = parseInt(value);
    renderFiltersPanel();
}

function updateSlider(categoryKey, value) {
    HOTEL_FILTERS[categoryKey].value = parseInt(value);
    renderFiltersPanel();
}

function showFiltersPanel() {
    elements.filtersPanel.classList.add('visible');
}

function closeFiltersPanel() {
    elements.filtersPanel.classList.remove('visible');
}

function handleResetFilters() {
    resetAllFilters();
    renderFiltersPanel();
}

function handleApplyFilters() {
    const summary = getActiveFiltersSummary();
    if (summary.length > 0) {
        const msg = currentLanguage === 'ua'
            ? `Готово! Застосовано ${summary.length} фільтрів за вашими критеріями.`
            : `Done! Applied ${summary.length} filters based on your criteria.`;
        addMessage('assistant', msg);
    }
    closeFiltersPanel();
}

// ===== Settings Modal Functions =====
function openSettingsModal() {
    elements.settingsModal.classList.add('visible');
    elements.apiKeyInput.value = apiKey;
}

function closeSettingsModal() {
    elements.settingsModal.classList.remove('visible');
}

function saveSettings() {
    const newApiKey = elements.apiKeyInput.value.trim();

    if (newApiKey) {
        apiKey = newApiKey;
        localStorage.setItem('groq_api_key', apiKey);
        closeSettingsModal();
        const msg = currentLanguage === 'ua' ? 'API ключ успішно збережено!' : 'API Key saved successfully!';
        addMessage('assistant', msg);
    } else {
        alert(currentLanguage === 'ua' ? 'Будь ласка, введіть API ключ' : 'Please enter an API Key');
    }
}

// ===== Loading Functions =====
function showLoading() {
    elements.loadingOverlay.classList.add('visible');
}

function hideLoading() {
    elements.loadingOverlay.classList.remove('visible');
}

// Make functions globally available
window.toggleFilter = toggleFilter;
window.updatePriceRange = updatePriceRange;
window.updateSlider = updateSlider;
