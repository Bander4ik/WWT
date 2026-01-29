// ===== Hotel Filters Configuration =====

const HOTEL_FILTERS = {
    basicSearch: {
        title: "Basic Information",
        icon: "📍",
        type: "info",
        items: {
            destination: { label: "City/Destination", value: "" },
            dates: { label: "Dates", value: "" },
            guests: { label: "Guests (Adults/Children)", value: "" }
        }
    },
    searchSettings: {
        title: "Search Settings",
        icon: "⚙️",
        type: "checkbox",
        items: {
            hideDislikedRooms: { label: "Hide disliked rooms", value: false },
            hideLikedOffers: { label: "Hide liked offers", value: false },
            hideNoReactedOffers: { label: "Hide no reacted offers", value: false }
        }
    },

    priceRange: {
        title: "Total Price",
        icon: "💰",
        type: "range",
        min: 0,
        max: 2001,
        values: { minPrice: 0, maxPrice: 2001 },
        unit: "€"
    },

    reviewScore: {
        title: "Review Score",
        icon: "⭐",
        type: "slider",
        min: 0,
        max: 10,
        value: 0
    },

    propertyRating: {
        title: "Property Rating",
        icon: "🏨",
        type: "slider",
        min: 1,
        max: 5,
        value: 1,
        unit: "stars"
    },

    rulesPolicies: {
        title: "Rules, Policies, Payment",
        icon: "📋",
        type: "checkbox",
        items: {
            freeCancellation: { label: "Free cancellation", value: false },
            earlyCheckIn: { label: "Early check-in", value: false },
            lateCheckOut: { label: "Late check-out", value: false }
        }
    },

    meals: {
        title: "Meals",
        icon: "🍽️",
        type: "checkbox",
        items: {
            allInclusive: { label: "All inclusive", value: false },
            allMeals: { label: "All meals", value: false },
            breakfast: { label: "Breakfast", value: false },
            dinner: { label: "Dinner", value: false },
            lunch: { label: "Lunch", value: false }
        }
    },

    pets: {
        title: "Pets",
        icon: "🐾",
        type: "checkbox",
        items: {
            noPetWeightLimit: { label: "No pet weight limit", value: false },
            noPetDeposit: { label: "No pet deposit", value: false },
            allPetsAllowed: { label: "All pets allowed", value: false },
            muzzleNotRequired: { label: "Muzzle not required", value: false },
            allows3PlusPets: { label: "Allows 3+ pets", value: false },
            petFeeLessThan20: { label: "Pet fee less than €20 per night", value: false },
            dogsAllowed: { label: "Dogs allowed", value: false },
            inRoomPetStation: { label: "In-room pet station", value: false }
        }
    },

    parking: {
        title: "Parking",
        icon: "🅿️",
        type: "checkbox",
        items: {
            parking: { label: "Parking", value: false }
        }
    },

    accessibility: {
        title: "Accessibility",
        icon: "♿",
        type: "checkbox",
        items: {
            wheelchairAccessible: { label: "Wheelchair-accessible", value: false }
        }
    },

    facilities: {
        title: "Facilities",
        icon: "🛁",
        type: "checkbox",
        items: {
            privateBathroom: { label: "Private bathroom", value: false },
            toddlerFriendlyBathroom: { label: "Toddler-friendly bathroom", value: false },
            rainShower: { label: "Bathroom with rain shower", value: false },
            airConditioning: { label: "Air conditioning", value: false },
            kingQueenBed: { label: "King/Queen-size 150+cm width", value: false },
            wifi: { label: "Wi-fi", value: false },
            heating: { label: "Heating", value: false },
            doubleBed: { label: "Double (full) bed 131-150cm width", value: false }
        }
    },

    poolAndBeach: {
        title: "Pool and Beach",
        icon: "🏊",
        type: "checkbox",
        items: {
            rooftopPool: { label: "Rooftop pool", value: false },
            heatedPool: { label: "Heated pool", value: false },
            anyPool: { label: "Any pool", value: false },
            outdoorPool: { label: "Outdoor pool", value: false },
            indoorPool: { label: "Indoor pool", value: false }
        }
    },

    spaAndSports: {
        title: "Spa, Sports and Entertainment",
        icon: "💆",
        type: "checkbox",
        items: {
            spa: { label: "Spa", value: false },
            gym: { label: "Gym", value: false },
            sauna: { label: "Sauna", value: false }
        }
    },

    transfer: {
        title: "Transfer",
        icon: "🚐",
        type: "checkbox",
        items: {
            shuttleService: { label: "Shuttle service", value: false }
        }
    },

    business: {
        title: "Business",
        icon: "💼",
        type: "checkbox",
        items: {
            coworkingLounge: { label: "Coworking lounge", value: false }
        }
    },

    other: {
        title: "Other",
        icon: "✨",
        type: "checkbox",
        items: {
            boutiqueHotel: { label: "Boutique hotel", value: false },
            childFriendlyMenu: { label: "Child-friendly menu", value: false },
            designHotel: { label: "Design hotel", value: false },
            dutchSpeakingStaff: { label: "Dutch-speaking staff", value: false },
            englishSpeakingStaff: { label: "English-speaking staff", value: false },
            entertainmentForKids: { label: "Entertainment for kids", value: false },
            familyFriendly: { label: "Family-friendly", value: false },
            historicalBuilding: { label: "Historical building", value: false },
            multilingualStaff: { label: "Multilingual staff", value: false }
        }
    }
};

// Get all filter keys for AI prompt
function getFilterKeysForAI() {
    const filterKeys = {};

    for (const [categoryKey, category] of Object.entries(HOTEL_FILTERS)) {
        if (category.type === 'checkbox' && category.items) {
            filterKeys[categoryKey] = Object.keys(category.items);
        } else if (category.type === 'info' && category.items) {
            filterKeys[categoryKey] = Object.keys(category.items);
        } else if (category.type === 'range') {
            filterKeys[categoryKey] = ['minPrice', 'maxPrice'];
        } else if (category.type === 'slider') {
            filterKeys[categoryKey] = ['value'];
        }
    }

    return filterKeys;
}

// Get current filter state
function getCurrentFilters() {
    return JSON.parse(JSON.stringify(HOTEL_FILTERS));
}

// Apply AI-determined filters
function applyAIFilters(aiFilters) {
    for (const [categoryKey, categoryFilters] of Object.entries(aiFilters)) {
        if (!HOTEL_FILTERS[categoryKey]) continue;

        const category = HOTEL_FILTERS[categoryKey];

        if (category.type === 'checkbox' && category.items) {
            for (const [filterKey, filterValue] of Object.entries(categoryFilters)) {
                if (category.items[filterKey] !== undefined) {
                    category.items[filterKey].value = filterValue;
                }
            }
        } else if (category.type === 'info' && category.items) {
            for (const [filterKey, filterValue] of Object.entries(categoryFilters)) {
                if (category.items[filterKey] !== undefined) {
                    category.items[filterKey].value = filterValue;
                }
            }
        } else if (category.type === 'range' && categoryFilters.minPrice !== undefined) {
            category.values.minPrice = categoryFilters.minPrice;
            category.values.maxPrice = categoryFilters.maxPrice;
        } else if (category.type === 'slider' && categoryFilters.value !== undefined) {
            category.value = categoryFilters.value;
        }
    }
}

// Reset all filters
function resetAllFilters() {
    for (const category of Object.values(HOTEL_FILTERS)) {
        if (category.type === 'checkbox' && category.items) {
            for (const item of Object.values(category.items)) {
                item.value = false;
            }
        } else if (category.type === 'info' && category.items) {
            for (const item of Object.values(category.items)) {
                item.value = "";
            }
        } else if (category.type === 'range') {
            category.values.minPrice = category.min;
            category.values.maxPrice = category.max;
        } else if (category.type === 'slider') {
            category.value = category.min;
        }
    }
}

// Count active filters
function countActiveFilters() {
    let count = 0;

    for (const category of Object.values(HOTEL_FILTERS)) {
        if (category.type === 'checkbox' && category.items) {
            for (const item of Object.values(category.items)) {
                if (item.value) count++;
            }
        } else if (category.type === 'info' && category.items) {
            for (const item of Object.values(category.items)) {
                if (item.value && item.value !== "") count++;
            }
        } else if (category.type === 'range') {
            if (category.values.minPrice > category.min || category.values.maxPrice < category.max) {
                count++;
            }
        } else if (category.type === 'slider') {
            if (category.value > category.min) count++;
        }
    }

    return count;
}

// Get active filters summary for display
function getActiveFiltersSummary() {
    const active = [];

    for (const [key, category] of Object.entries(HOTEL_FILTERS)) {
        if (category.type === 'checkbox' && category.items) {
            for (const [itemKey, item] of Object.entries(category.items)) {
                if (item.value) {
                    active.push({ category: category.title, filter: item.label });
                }
            }
        } else if (category.type === 'info' && category.items) {
            for (const [itemKey, item] of Object.entries(category.items)) {
                if (item.value && item.value !== "") {
                    active.push({ category: category.title, filter: `${item.label}: ${item.value}` });
                }
            }
        } else if (category.type === 'range') {
            if (category.values.minPrice > category.min || category.values.maxPrice < category.max) {
                active.push({
                    category: category.title,
                    filter: `${category.unit}${category.values.minPrice} - ${category.unit}${category.values.maxPrice}`
                });
            }
        } else if (category.type === 'slider') {
            if (category.value > category.min) {
                active.push({
                    category: category.title,
                    filter: `${category.value}${category.unit ? ' ' + category.unit : ''}`
                });
            }
        }
    }

    return active;
}

// Export for use in app.js
window.HOTEL_FILTERS = HOTEL_FILTERS;
window.getFilterKeysForAI = getFilterKeysForAI;
window.getCurrentFilters = getCurrentFilters;
window.applyAIFilters = applyAIFilters;
window.resetAllFilters = resetAllFilters;
window.countActiveFilters = countActiveFilters;
window.getActiveFiltersSummary = getActiveFiltersSummary;
