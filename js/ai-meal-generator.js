/**
 * AI Meal Generator JavaScript
 * Handles AI-powered meal plan generation, display, and management
 */

class AIMealGenerator {
  constructor() {
    this.currentWeekOffset = 0;
    this.generatedMealPlan = null;
    this.init();
  }

  /**
   * Initialize AI meal generator functionality
   */
  init() {
    this.setupEventListeners();
    this.loadSavedPreferences();
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    const form = document.getElementById('ai-generator-form');
    const clearBtn = document.getElementById('clear-form');
    const downloadBtn = document.getElementById('download-plan');
    const regenerateBtn = document.getElementById('regenerate-plan');
    const saveToCalendarBtn = document.getElementById('save-to-calendar');
    const addToMealPlannerBtn = document.getElementById('add-to-meal-planner');
    const shareBtn = document.getElementById('share-plan');
    const prevWeekBtn = document.getElementById('prev-week');
    const nextWeekBtn = document.getElementById('next-week');

    if (form) {
      form.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearForm());
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => this.downloadMealPlan());
    }

    if (regenerateBtn) {
      regenerateBtn.addEventListener('click', () => this.regenerateMealPlan());
    }

    if (saveToCalendarBtn) {
      saveToCalendarBtn.addEventListener('click', () => this.saveToCalendar());
    }

    if (addToMealPlannerBtn) {
      addToMealPlannerBtn.addEventListener('click', () => this.addToMealPlanner());
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', () => this.shareMealPlan());
    }

    if (prevWeekBtn) {
      prevWeekBtn.addEventListener('click', () => this.navigateWeek(-1));
    }

    if (nextWeekBtn) {
      nextWeekBtn.addEventListener('click', () => this.navigateWeek(1));
    }

    // Auto-save form data as user types
    const formInputs = document.querySelectorAll('#ai-generator-form input, #ai-generator-form select, #ai-generator-form textarea');
    formInputs.forEach(input => {
      input.addEventListener('input', () => this.saveFormPreferences());
    });
  }

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  async handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = this.getFormData();
    
    // Validate form data
    const validation = this.validateFormData(formData);
    if (!validation.isValid) {
      NotificationManager.showError(validation.errors.join(', '));
      return;
    }

    // Show loading state
    this.showLoadingState();
    
    try {
      // Generate meal plan using AI simulation
      const mealPlan = await this.generateMealPlan(formData);
      
      if (mealPlan) {
        this.generatedMealPlan = mealPlan;
        this.displayMealPlan(mealPlan);
        this.hideLoadingState();
        NotificationManager.showSuccess('Meal plan generated successfully!');
      } else {
        throw new Error('Failed to generate meal plan');
      }
    } catch (error) {
      console.error('Error generating meal plan:', error);
      this.hideLoadingState();
      NotificationManager.showError('Failed to generate meal plan. Please try again.');
    }
  }

  /**
   * Get form data
   * @returns {Object} Form data object
   */
  getFormData() {
    const form = document.getElementById('ai-generator-form');
    const formData = new FormData(form);
    
    const data = {
      calorieGoal: parseInt(formData.get('calorieGoal')),
      dietaryPreference: formData.get('dietaryPreference'),
      mealFrequency: parseInt(formData.get('mealFrequency')),
      cookingTime: formData.get('cookingTime'),
      dietaryRestrictions: formData.get('dietaryRestrictions'),
      cuisines: formData.getAll('cuisines')
    };

    return data;
  }

  /**
   * Validate form data
   * @param {Object} data - Form data
   * @returns {Object} Validation result
   */
  validateFormData(data) {
    const errors = [];

    if (!data.calorieGoal || data.calorieGoal < 1000 || data.calorieGoal > 5000) {
      errors.push('Please enter a valid calorie goal (1000-5000)');
    }

    if (!data.dietaryPreference) {
      errors.push('Please select a dietary preference');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate meal plan using AI simulation
   * @param {Object} preferences - User preferences
   * @returns {Promise<Object>} Generated meal plan
   */
  async generateMealPlan(preferences) {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Generate meal plan based on preferences
    const mealPlan = this.createMealPlan(preferences);
    
    // Save to localStorage
    this.saveMealPlanToStorage(mealPlan);
    
    return mealPlan;
  }

  /**
   * Create meal plan based on preferences
   * @param {Object} preferences - User preferences
   * @returns {Object} Generated meal plan
   */
  createMealPlan(preferences) {
    const weekDates = DateUtils.getWeekDates();
    const mealsPerDay = preferences.mealFrequency;
    const dailyCalories = preferences.calorieGoal;
    
    const mealPlan = {
      id: this.generateId(),
      preferences: preferences,
      generatedAt: new Date().toISOString(),
      weekStart: weekDates[0],
      dailyPlans: []
    };

    // Generate meals for each day
    weekDates.forEach((date, dayIndex) => {
      const dayPlan = this.generateDayMeals(date, preferences, mealsPerDay, dailyCalories);
      mealPlan.dailyPlans.push(dayPlan);
    });

    return mealPlan;
  }

  /**
   * Generate meals for a specific day
   * @param {string} date - Date string
   * @param {Object} preferences - User preferences
   * @param {number} mealsPerDay - Number of meals per day
   * @param {number} dailyCalories - Daily calorie target
   * @returns {Object} Day meal plan
   */
  generateDayMeals(date, preferences, mealsPerDay, dailyCalories) {
    const mealTypes = this.getMealTypes(mealsPerDay);
    const caloriesPerMeal = Math.floor(dailyCalories / mealsPerDay);
    
    const dayPlan = {
      date: date,
      dayName: DateUtils.getDayName(date),
      meals: [],
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFats: 0
    };

    mealTypes.forEach((mealType, index) => {
      const meal = this.generateMeal(mealType, preferences, caloriesPerMeal, index);
      dayPlan.meals.push(meal);
      dayPlan.totalCalories += meal.calories;
      dayPlan.totalProtein += meal.protein;
      dayPlan.totalCarbs += meal.carbs;
      dayPlan.totalFats += meal.fats;
    });

    return dayPlan;
  }

  /**
   * Get meal types based on frequency
   * @param {number} mealsPerDay - Number of meals per day
   * @returns {Array<string>} Array of meal types
   */
  getMealTypes(mealsPerDay) {
    const baseMeals = ['breakfast', 'lunch', 'dinner'];
    const snackMeals = ['snack'];
    
    if (mealsPerDay <= 3) {
      return baseMeals.slice(0, mealsPerDay);
    } else {
      const extraSnacks = mealsPerDay - 3;
      return [...baseMeals, ...Array(extraSnacks).fill('snack')];
    }
  }

  /**
   * Generate individual meal
   * @param {string} mealType - Type of meal
   * @param {Object} preferences - User preferences
   * @param {number} targetCalories - Target calories for meal
   * @param {number} mealIndex - Index of meal in day
   * @returns {Object} Generated meal
   */
  generateMeal(mealType, preferences, targetCalories, mealIndex) {
    const mealDatabase = this.getMealDatabase();
    const dietaryStyle = preferences.dietaryPreference;
    const cuisines = preferences.cuisines;
    
    // Filter meals by dietary preference and meal type
    let availableMeals = mealDatabase.filter(meal => 
      meal.mealType === mealType && 
      this.matchesDietaryPreference(meal, dietaryStyle)
    );

    // Filter by preferred cuisines if specified
    if (cuisines && cuisines.length > 0) {
      availableMeals = availableMeals.filter(meal => 
        cuisines.some(cuisine => meal.cuisines && meal.cuisines.includes(cuisine))
      );
    }

    // Select random meal from available options
    const selectedMeal = availableMeals[Math.floor(Math.random() * availableMeals.length)];
    
    // Adjust portion size to match target calories
    const calorieRatio = targetCalories / selectedMeal.calories;
    const adjustedMeal = {
      ...selectedMeal,
      calories: Math.round(selectedMeal.calories * calorieRatio),
      protein: Math.round(selectedMeal.protein * calorieRatio * 10) / 10,
      carbs: Math.round(selectedMeal.carbs * calorieRatio * 10) / 10,
      fats: Math.round(selectedMeal.fats * calorieRatio * 10) / 10,
      servingSize: this.adjustServingSize(selectedMeal.servingSize, calorieRatio)
    };

    return adjustedMeal;
  }

  /**
   * Check if meal matches dietary preference
   * @param {Object} meal - Meal object
   * @param {string} dietaryStyle - Dietary preference
   * @returns {boolean} Whether meal matches preference
   */
  matchesDietaryPreference(meal, dietaryStyle) {
    const dietaryRules = {
      'vegan': meal.isVegan,
      'vegetarian': meal.isVegetarian,
      'keto': meal.isKeto,
      'paleo': meal.isPaleo,
      'low-carb': meal.carbs < 20,
      'high-protein': meal.protein > 25,
      'mediterranean': meal.isMediterranean,
      'dash': meal.isDASH,
      'balanced': true
    };

    return dietaryRules[dietaryStyle] || false;
  }

  /**
   * Adjust serving size based on calorie ratio
   * @param {string} originalServing - Original serving size
   * @param {number} ratio - Calorie ratio
   * @returns {string} Adjusted serving size
   */
  adjustServingSize(originalServing, ratio) {
    if (!originalServing) return '';
    
    // Simple adjustment - in real implementation, this would be more sophisticated
    const multiplier = Math.round(ratio * 10) / 10;
    return `${multiplier}x ${originalServing}`;
  }

  /**
   * Get meal database
   * @returns {Array<Object>} Array of meal objects
   */
  getMealDatabase() {
    return [
      // Breakfast meals
      {
        foodItem: 'Greek Yogurt Parfait',
        mealType: 'breakfast',
        calories: 320,
        protein: 20,
        carbs: 35,
        fats: 8,
        servingSize: '1 large bowl',
        cuisines: ['mediterranean'],
        isVegetarian: true,
        isVegan: false,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Avocado Toast with Eggs',
        mealType: 'breakfast',
        calories: 380,
        protein: 18,
        carbs: 28,
        fats: 22,
        servingSize: '2 slices',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: false,
        isKeto: false,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Oatmeal with Berries',
        mealType: 'breakfast',
        calories: 280,
        protein: 12,
        carbs: 45,
        fats: 6,
        servingSize: '1 bowl',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Protein Smoothie Bowl',
        mealType: 'breakfast',
        calories: 350,
        protein: 25,
        carbs: 30,
        fats: 12,
        servingSize: '1 large bowl',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: false,
        isDASH: true
      },
      {
        foodItem: 'Keto Pancakes',
        mealType: 'breakfast',
        calories: 320,
        protein: 15,
        carbs: 8,
        fats: 28,
        servingSize: '3 pancakes',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: false,
        isKeto: true,
        isPaleo: true,
        isMediterranean: false,
        isDASH: false
      },

      // Lunch meals
      {
        foodItem: 'Quinoa Buddha Bowl',
        mealType: 'lunch',
        calories: 420,
        protein: 18,
        carbs: 55,
        fats: 15,
        servingSize: '1 large bowl',
        cuisines: ['mediterranean'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Grilled Chicken Salad',
        mealType: 'lunch',
        calories: 380,
        protein: 35,
        carbs: 12,
        fats: 20,
        servingSize: '1 large salad',
        cuisines: ['american'],
        isVegetarian: false,
        isVegan: false,
        isKeto: true,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Mediterranean Wrap',
        mealType: 'lunch',
        calories: 450,
        protein: 22,
        carbs: 40,
        fats: 22,
        servingSize: '1 large wrap',
        cuisines: ['mediterranean'],
        isVegetarian: true,
        isVegan: false,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Sushi Bowl',
        mealType: 'lunch',
        calories: 400,
        protein: 20,
        carbs: 45,
        fats: 12,
        servingSize: '1 bowl',
        cuisines: ['asian'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: false,
        isDASH: true
      },
      {
        foodItem: 'Caesar Salad with Salmon',
        mealType: 'lunch',
        calories: 420,
        protein: 30,
        carbs: 15,
        fats: 28,
        servingSize: '1 large salad',
        cuisines: ['american'],
        isVegetarian: false,
        isVegan: false,
        isKeto: true,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },

      // Dinner meals
      {
        foodItem: 'Baked Salmon with Sweet Potato',
        mealType: 'dinner',
        calories: 520,
        protein: 35,
        carbs: 45,
        fats: 20,
        servingSize: '1 fillet + 1 potato',
        cuisines: ['american'],
        isVegetarian: false,
        isVegan: false,
        isKeto: false,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Vegetable Stir Fry',
        mealType: 'dinner',
        calories: 380,
        protein: 15,
        carbs: 35,
        fats: 18,
        servingSize: '1 large plate',
        cuisines: ['asian'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: false,
        isDASH: true
      },
      {
        foodItem: 'Grilled Chicken with Quinoa',
        mealType: 'dinner',
        calories: 480,
        protein: 40,
        carbs: 35,
        fats: 15,
        servingSize: '1 breast + 1 cup quinoa',
        cuisines: ['american'],
        isVegetarian: false,
        isVegan: false,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Pasta Primavera',
        mealType: 'dinner',
        calories: 450,
        protein: 18,
        carbs: 55,
        fats: 16,
        servingSize: '1 large plate',
        cuisines: ['italian'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Beef and Vegetable Skewers',
        mealType: 'dinner',
        calories: 420,
        protein: 32,
        carbs: 20,
        fats: 22,
        servingSize: '4 skewers',
        cuisines: ['mediterranean'],
        isVegetarian: false,
        isVegan: false,
        isKeto: true,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },

      // Snack meals
      {
        foodItem: 'Mixed Nuts',
        mealType: 'snack',
        calories: 160,
        protein: 6,
        carbs: 8,
        fats: 14,
        servingSize: '1/4 cup',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: true,
        isKeto: true,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Apple with Almond Butter',
        mealType: 'snack',
        calories: 200,
        protein: 6,
        carbs: 25,
        fats: 12,
        servingSize: '1 apple + 2 tbsp',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Greek Yogurt with Honey',
        mealType: 'snack',
        calories: 150,
        protein: 15,
        carbs: 20,
        fats: 2,
        servingSize: '1 cup',
        cuisines: ['mediterranean'],
        isVegetarian: true,
        isVegan: false,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Hard-Boiled Eggs',
        mealType: 'snack',
        calories: 140,
        protein: 12,
        carbs: 1,
        fats: 10,
        servingSize: '2 eggs',
        cuisines: ['american'],
        isVegetarian: true,
        isVegan: false,
        isKeto: true,
        isPaleo: true,
        isMediterranean: true,
        isDASH: true
      },
      {
        foodItem: 'Hummus with Vegetables',
        mealType: 'snack',
        calories: 180,
        protein: 8,
        carbs: 20,
        fats: 8,
        servingSize: '1/2 cup hummus + veggies',
        cuisines: ['mediterranean'],
        isVegetarian: true,
        isVegan: true,
        isKeto: false,
        isPaleo: false,
        isMediterranean: true,
        isDASH: true
      }
    ];
  }

  /**
   * Display generated meal plan
   * @param {Object} mealPlan - Generated meal plan
   */
  displayMealPlan(mealPlan) {
    const resultsSection = document.getElementById('meal-plan-results');
    const tableBody = document.getElementById('meal-plan-tbody');
    
    if (!resultsSection || !tableBody) return;

    // Show results section
    resultsSection.style.display = 'block';

    // Update summary
    this.updatePlanSummary(mealPlan);

    // Update week display
    this.updateWeekDisplay();

    // Generate table rows
    tableBody.innerHTML = '';
    mealPlan.dailyPlans.forEach(dayPlan => {
      const row = this.createMealPlanRow(dayPlan);
      tableBody.appendChild(row);
    });

    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth' });
  }

  /**
   * Update plan summary
   * @param {Object} mealPlan - Generated meal plan
   */
  updatePlanSummary(mealPlan) {
    const caloriesEl = document.getElementById('summary-calories');
    const dietEl = document.getElementById('summary-diet');
    const mealsEl = document.getElementById('summary-meals');

    if (caloriesEl) {
      caloriesEl.textContent = mealPlan.preferences.calorieGoal;
    }
    if (dietEl) {
      dietEl.textContent = this.formatDietaryPreference(mealPlan.preferences.dietaryPreference);
    }
    if (mealsEl) {
      mealsEl.textContent = mealPlan.preferences.mealFrequency;
    }
  }

  /**
   * Format dietary preference for display
   * @param {string} preference - Dietary preference
   * @returns {string} Formatted preference
   */
  formatDietaryPreference(preference) {
    const preferences = {
      'balanced': 'Balanced',
      'high-protein': 'High Protein',
      'low-carb': 'Low Carb',
      'keto': 'Keto',
      'vegan': 'Vegan',
      'vegetarian': 'Vegetarian',
      'paleo': 'Paleo',
      'mediterranean': 'Mediterranean',
      'dash': 'DASH',
      'flexitarian': 'Flexitarian'
    };
    return preferences[preference] || preference;
  }

  /**
   * Create meal plan table row
   * @param {Object} dayPlan - Day meal plan
   * @returns {HTMLElement} Table row element
   */
  createMealPlanRow(dayPlan) {
    const row = document.createElement('tr');
    
    // Group meals by type
    const mealsByType = this.groupMealsByType(dayPlan.meals);
    
    row.innerHTML = `
      <td class="day-cell">
        <div class="day-name">${dayPlan.dayName}</div>
        <div class="day-date">${new Date(dayPlan.date).getDate()}</div>
      </td>
      <td class="meal-cell">${this.formatMealCell(mealsByType.breakfast)}</td>
      <td class="meal-cell">${this.formatMealCell(mealsByType.lunch)}</td>
      <td class="meal-cell">${this.formatMealCell(mealsByType.dinner)}</td>
      <td class="meal-cell">${this.formatMealCell(mealsByType.snack)}</td>
      <td class="total-cell">
        <div class="daily-total">
          <div class="total-calories">${dayPlan.totalCalories} cal</div>
          <div class="total-macros">
            P: ${dayPlan.totalProtein.toFixed(1)}g | 
            C: ${dayPlan.totalCarbs.toFixed(1)}g | 
            F: ${dayPlan.totalFats.toFixed(1)}g
          </div>
        </div>
      </td>
    `;

    return row;
  }

  /**
   * Group meals by type
   * @param {Array<Object>} meals - Array of meals
   * @returns {Object} Meals grouped by type
   */
  groupMealsByType(meals) {
    const grouped = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: []
    };

    meals.forEach(meal => {
      if (grouped[meal.mealType]) {
        grouped[meal.mealType].push(meal);
      }
    });

    return grouped;
  }

  /**
   * Format meal cell content
   * @param {Array<Object>} meals - Array of meals for this type
   * @returns {string} HTML string for meal cell
   */
  formatMealCell(meals) {
    if (!meals || meals.length === 0) {
      return '<div class="no-meal">-</div>';
    }

    return meals.map(meal => `
      <div class="meal-item">
        <div class="meal-name">${ValidationUtils.sanitizeHTML(meal.foodItem)}</div>
        <div class="meal-calories">${meal.calories} cal</div>
        <div class="meal-serving">${ValidationUtils.sanitizeHTML(meal.servingSize)}</div>
      </div>
    `).join('');
  }

  /**
   * Update week display
   */
  updateWeekDisplay() {
    const weekDisplay = document.getElementById('week-display');
    if (weekDisplay) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() + (this.currentWeekOffset * 7));
      const weekStartStr = weekStart.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      weekDisplay.textContent = `Week of ${weekStartStr}`;
    }
  }

  /**
   * Navigate to different week
   * @param {number} direction - Direction (-1 for previous, 1 for next)
   */
  navigateWeek(direction) {
    this.currentWeekOffset += direction;
    this.updateWeekDisplay();
    
    // In a real implementation, you would regenerate the meal plan for the new week
    // For now, we'll just update the display
    NotificationManager.showInfo('Week navigation - regenerate meal plan for new week');
  }

  /**
   * Show loading state
   */
  showLoadingState() {
    const loadingState = document.getElementById('loading-state');
    const generateBtn = document.getElementById('generate-btn');
    const btnText = generateBtn.querySelector('.btn-text');
    const btnLoading = generateBtn.querySelector('.btn-loading');

    if (loadingState) {
      loadingState.style.display = 'block';
    }

    if (generateBtn) {
      generateBtn.disabled = true;
      if (btnText) btnText.style.display = 'none';
      if (btnLoading) btnLoading.style.display = 'flex';
    }

    // Simulate loading steps
    this.simulateLoadingSteps();
  }

  /**
   * Hide loading state
   */
  hideLoadingState() {
    const loadingState = document.getElementById('loading-state');
    const generateBtn = document.getElementById('generate-btn');
    const btnText = generateBtn.querySelector('.btn-text');
    const btnLoading = generateBtn.querySelector('.btn-loading');

    if (loadingState) {
      loadingState.style.display = 'none';
    }

    if (generateBtn) {
      generateBtn.disabled = false;
      if (btnText) btnText.style.display = 'inline';
      if (btnLoading) btnLoading.style.display = 'none';
    }
  }

  /**
   * Simulate loading steps
   */
  simulateLoadingSteps() {
    const steps = document.querySelectorAll('.loading-steps .step');
    let currentStep = 0;

    const stepInterval = setInterval(() => {
      if (currentStep < steps.length) {
        steps[currentStep].classList.add('active');
        currentStep++;
      } else {
        clearInterval(stepInterval);
      }
    }, 800);
  }

  /**
   * Clear form
   */
  clearForm() {
    const form = document.getElementById('ai-generator-form');
    if (form) {
      form.reset();
      this.clearFormPreferences();
    }
  }

  /**
   * Download meal plan
   */
  downloadMealPlan() {
    if (!this.generatedMealPlan) {
      NotificationManager.showError('No meal plan to download');
      return;
    }

    // Show download options
    this.showDownloadOptions();
  }

  /**
   * Show download options modal
   */
  showDownloadOptions() {
    const modal = document.createElement('div');
    modal.className = 'modal show';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-header">
          <h3>Download Meal Plan</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">
          <p>Choose your preferred download format:</p>
          <div class="download-options">
            <button class="download-option" data-format="txt">
              <div class="download-icon">📄</div>
              <div class="download-info">
                <h4>Text File (.txt)</h4>
                <p>Simple text format, compatible with all devices</p>
              </div>
            </button>
            <button class="download-option" data-format="json">
              <div class="download-icon">📋</div>
              <div class="download-info">
                <h4>JSON File (.json)</h4>
                <p>Structured data format for importing into other apps</p>
              </div>
            </button>
            <button class="download-option" data-format="csv">
              <div class="download-icon">📊</div>
              <div class="download-info">
                <h4>CSV File (.csv)</h4>
                <p>Spreadsheet format for data analysis</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    `;

    // Add styles
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    const modalContent = modal.querySelector('.modal-content');
    modalContent.style.cssText = `
      background-color: var(--card-background);
      border-radius: 12px;
      box-shadow: var(--shadow-xl);
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
    `;

    document.body.appendChild(modal);

    // Setup event handlers
    const closeBtn = modal.querySelector('.modal-close');
    const downloadOptions = modal.querySelectorAll('.download-option');

    closeBtn.addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    downloadOptions.forEach(option => {
      option.addEventListener('click', () => {
        const format = option.getAttribute('data-format');
        this.downloadInFormat(format);
        modal.remove();
      });
    });
  }

  /**
   * Download meal plan in specific format
   * @param {string} format - Download format (txt, json, csv)
   */
  downloadInFormat(format) {
    if (!this.generatedMealPlan) {
      NotificationManager.showError('No meal plan to download');
      return;
    }

    let content, mimeType, extension;

    switch (format) {
      case 'txt':
        content = this.generateDownloadContent(this.generatedMealPlan);
        mimeType = 'text/plain';
        extension = 'txt';
        break;
      case 'json':
        content = this.generateJSONContent(this.generatedMealPlan);
        mimeType = 'application/json';
        extension = 'json';
        break;
      case 'csv':
        content = this.generateCSVContent(this.generatedMealPlan);
        mimeType = 'text/csv';
        extension = 'csv';
        break;
      default:
        NotificationManager.showError('Unsupported format');
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `meal-plan-${DateUtils.getCurrentDate()}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    NotificationManager.showSuccess(`Meal plan downloaded as ${format.toUpperCase()} successfully!`);
  }

  /**
   * Generate JSON content for download
   * @param {Object} mealPlan - Generated meal plan
   * @returns {string} JSON content
   */
  generateJSONContent(mealPlan) {
    return JSON.stringify({
      exportDate: new Date().toISOString(),
      appVersion: '1.0.0',
      mealPlan: mealPlan,
      summary: {
        totalDays: mealPlan.dailyPlans.length,
        averageDailyCalories: Math.round(
          mealPlan.dailyPlans.reduce((sum, day) => sum + day.totalCalories, 0) / mealPlan.dailyPlans.length
        ),
        dietaryPreference: mealPlan.preferences.dietaryPreference,
        mealsPerDay: mealPlan.preferences.mealFrequency
      }
    }, null, 2);
  }

  /**
   * Generate CSV content for download
   * @param {Object} mealPlan - Generated meal plan
   * @returns {string} CSV content
   */
  generateCSVContent(mealPlan) {
    let csv = 'Day,Date,Meal Type,Food Item,Calories,Protein (g),Carbs (g),Fats (g),Serving Size\n';
    
    mealPlan.dailyPlans.forEach(dayPlan => {
      dayPlan.meals.forEach(meal => {
        csv += `"${dayPlan.dayName}","${dayPlan.date}","${meal.mealType}","${meal.foodItem}",${meal.calories},${meal.protein},${meal.carbs},${meal.fats},"${meal.servingSize}"\n`;
      });
    });

    return csv;
  }

  /**
   * Generate download content
   * @param {Object} mealPlan - Generated meal plan
   * @returns {string} Download content
   */
  generateDownloadContent(mealPlan) {
    let content = `AI-Generated Meal Plan\n`;
    content += `Generated on: ${new Date(mealPlan.generatedAt).toLocaleDateString()}\n`;
    content += `Dietary Preference: ${this.formatDietaryPreference(mealPlan.preferences.dietaryPreference)}\n`;
    content += `Daily Calorie Goal: ${mealPlan.preferences.calorieGoal}\n`;
    content += `Meals per Day: ${mealPlan.preferences.mealFrequency}\n\n`;

    mealPlan.dailyPlans.forEach(dayPlan => {
      content += `${dayPlan.dayName} - ${new Date(dayPlan.date).toLocaleDateString()}\n`;
      content += `Total: ${dayPlan.totalCalories} cal | P: ${dayPlan.totalProtein.toFixed(1)}g | C: ${dayPlan.totalCarbs.toFixed(1)}g | F: ${dayPlan.totalFats.toFixed(1)}g\n`;
      content += `${'='.repeat(50)}\n`;

      dayPlan.meals.forEach(meal => {
        content += `${meal.mealType.toUpperCase()}: ${meal.foodItem}\n`;
        content += `  ${meal.calories} cal | P: ${meal.protein.toFixed(1)}g | C: ${meal.carbs.toFixed(1)}g | F: ${meal.fats.toFixed(1)}g\n`;
        content += `  Serving: ${meal.servingSize}\n\n`;
      });
      content += `\n`;
    });

    return content;
  }

  /**
   * Regenerate meal plan
   */
  regenerateMealPlan() {
    if (!this.generatedMealPlan) {
      NotificationManager.showError('No meal plan to regenerate');
      return;
    }

    // Use same preferences but generate new plan
    this.handleFormSubmit(new Event('submit'));
  }

  /**
   * Save to calendar
   */
  saveToCalendar() {
    NotificationManager.showInfo('Calendar integration coming soon!');
  }

  /**
   * Add to meal planner
   */
  addToMealPlanner() {
    if (!this.generatedMealPlan) {
      NotificationManager.showError('No meal plan to add');
      return;
    }

    // Add meals to the main meal planner
    let addedCount = 0;
    this.generatedMealPlan.dailyPlans.forEach(dayPlan => {
      dayPlan.meals.forEach(meal => {
        const mealData = {
          date: dayPlan.date,
          mealType: meal.mealType,
          foodItem: meal.foodItem,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fats: meal.fats,
          servingSize: meal.servingSize
        };
        
        if (MealManager.saveMeal(mealData)) {
          addedCount++;
        }
      });
    });

    NotificationManager.showSuccess(`${addedCount} meals added to your meal planner!`);
    
    // Trigger data refresh
    document.dispatchEvent(new CustomEvent('dataRefresh'));
  }

  /**
   * Share meal plan
   */
  shareMealPlan() {
    if (!this.generatedMealPlan) {
      NotificationManager.showError('No meal plan to share');
      return;
    }

    if (navigator.share) {
      const content = this.generateDownloadContent(this.generatedMealPlan);
      navigator.share({
        title: 'My AI-Generated Meal Plan',
        text: content
      });
    } else {
      // Fallback: copy to clipboard
      const content = this.generateDownloadContent(this.generatedMealPlan);
      navigator.clipboard.writeText(content).then(() => {
        NotificationManager.showSuccess('Meal plan copied to clipboard!');
      });
    }
  }

  /**
   * Save form preferences to localStorage
   */
  saveFormPreferences() {
    const formData = this.getFormData();
    StorageManager.set('ai_generator_preferences', formData);
  }

  /**
   * Load saved preferences
   */
  loadSavedPreferences() {
    const savedPreferences = StorageManager.get('ai_generator_preferences');
    if (savedPreferences) {
      const form = document.getElementById('ai-generator-form');
      if (form) {
        FormUtils.populateForm(form, savedPreferences);
      }
    }
  }

  /**
   * Clear form preferences from localStorage
   */
  clearFormPreferences() {
    StorageManager.remove('ai_generator_preferences');
  }

  /**
   * Save meal plan to localStorage
   * @param {Object} mealPlan - Generated meal plan
   */
  saveMealPlanToStorage(mealPlan) {
    const savedPlans = StorageManager.get('ai_generated_plans', []);
    savedPlans.push(mealPlan);
    StorageManager.set('ai_generated_plans', savedPlans);
  }

  /**
   * Generate unique ID
   * @returns {string} Unique ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}

// ===== INITIALIZE AI MEAL GENERATOR =====
// Make AIMealGenerator available globally
window.AIMealGenerator = AIMealGenerator;

// Auto-initialize if we're on the AI meal generator page
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('ai-meal-generator.html')) {
      new AIMealGenerator();
    }
  });
} else {
  if (window.location.pathname.includes('ai-meal-generator.html')) {
    new AIMealGenerator();
  }
}
