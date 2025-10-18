const axios = require('axios');
const { validationResult } = require('express-validator');

// Nutrition API configuration
const NUTRITION_API_URL = process.env.NUTRITION_API_URL || 'https://api.nutritionix.com/v1_1';
const API_KEY = process.env.NUTRITION_API_KEY;

// @desc    Search for nutrition data
// @route   GET /api/nutrition/search
// @access  Public
const searchNutrition = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { q: query, limit = 10, offset = 0 } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    // If no API key is provided, return mock data
    if (!API_KEY) {
      const mockResults = generateMockNutritionData(query, parseInt(limit));
      return res.json({
        success: true,
        data: {
          foods: mockResults,
          total: mockResults.length,
          offset: parseInt(offset),
          limit: parseInt(limit)
        }
      });
    }

    // Make request to Nutrition API
    const response = await axios.post(`${NUTRITION_API_URL}/search`, {
      query: query.trim(),
      timezone: 'US/Eastern',
      num_servings: 1
    }, {
      headers: {
        'x-app-id': API_KEY,
        'x-app-key': API_KEY,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    const foods = response.data.foods || [];
    const paginatedFoods = foods.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({
      success: true,
      data: {
        foods: paginatedFoods.map(formatNutritionData),
        total: foods.length,
        offset: parseInt(offset),
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Nutrition search error:', error);
    
    // If API fails, return mock data as fallback
    const mockResults = generateMockNutritionData(req.query.q, parseInt(req.query.limit) || 10);
    
    res.json({
      success: true,
      data: {
        foods: mockResults,
        total: mockResults.length,
        offset: parseInt(req.query.offset) || 0,
        limit: parseInt(req.query.limit) || 10
      },
      warning: 'Using mock data due to API unavailability'
    });
  }
};

// @desc    Get specific food nutrition data
// @route   GET /api/nutrition/food/:id
// @access  Public
const getFoodNutrition = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Food ID is required'
      });
    }

    // If no API key is provided, return mock data
    if (!API_KEY) {
      const mockFood = generateMockFoodById(id);
      if (!mockFood) {
        return res.status(404).json({
          success: false,
          message: 'Food not found'
        });
      }
      return res.json({
        success: true,
        data: mockFood
      });
    }

    // Make request to Nutrition API
    const response = await axios.get(`${NUTRITION_API_URL}/item`, {
      params: { id },
      headers: {
        'x-app-id': API_KEY,
        'x-app-key': API_KEY
      },
      timeout: 10000
    });

    res.json({
      success: true,
      data: formatNutritionData(response.data)
    });

  } catch (error) {
    console.error('Get food nutrition error:', error);
    
    // If API fails, return mock data as fallback
    const mockFood = generateMockFoodById(req.params.id);
    if (!mockFood) {
      return res.status(404).json({
        success: false,
        message: 'Food not found'
      });
    }
    
    res.json({
      success: true,
      data: mockFood,
      warning: 'Using mock data due to API unavailability'
    });
  }
};

// Helper function to format nutrition data from API
const formatNutritionData = (food) => {
  const nutrition = food.nf_nutrition || {};
  
  return {
    id: food.nix_item_id || food._id,
    name: food.food_name || food.item_name,
    brand: food.brand_name || 'Generic',
    servingSize: food.serving_unit || '1 serving',
    servingWeight: food.serving_weight_grams || 100,
    nutrition: {
      calories: Math.round(nutrition.calories || 0),
      protein: Math.round((nutrition.protein || 0) * 10) / 10,
      carbohydrates: Math.round((nutrition.total_carbohydrate || 0) * 10) / 10,
      fat: Math.round((nutrition.total_fat || 0) * 10) / 10,
      fiber: Math.round((nutrition.dietary_fiber || 0) * 10) / 10,
      sugar: Math.round((nutrition.sugars || 0) * 10) / 10,
      sodium: Math.round((nutrition.sodium || 0) * 10) / 10,
      cholesterol: Math.round((nutrition.cholesterol || 0) * 10) / 10,
      saturatedFat: Math.round((nutrition.saturated_fat || 0) * 10) / 10,
      transFat: Math.round((nutrition.trans_fatty_acid || 0) * 10) / 10,
      vitamins: {
        vitaminA: Math.round((nutrition.vitamin_a_dv || 0) * 10) / 10,
        vitaminC: Math.round((nutrition.vitamin_c_dv || 0) * 10) / 10,
        vitaminD: Math.round((nutrition.vitamin_d_dv || 0) * 10) / 10,
        vitaminE: Math.round((nutrition.vitamin_e_dv || 0) * 10) / 10,
        vitaminK: Math.round((nutrition.vitamin_k_dv || 0) * 10) / 10
      },
      minerals: {
        calcium: Math.round((nutrition.calcium_dv || 0) * 10) / 10,
        iron: Math.round((nutrition.iron_dv || 0) * 10) / 10,
        magnesium: Math.round((nutrition.magnesium_dv || 0) * 10) / 10,
        phosphorus: Math.round((nutrition.phosphorus_dv || 0) * 10) / 10,
        potassium: Math.round((nutrition.potassium_dv || 0) * 10) / 10,
        zinc: Math.round((nutrition.zinc_dv || 0) * 10) / 10
      }
    },
    imageUrl: food.photo?.highres || food.photo?.thumb || null,
    source: 'api'
  };
};

// Helper function to generate mock nutrition data
const generateMockNutritionData = (query, limit) => {
  const mockFoods = [
    {
      id: '1',
      name: 'Chicken Breast',
      brand: 'Generic',
      servingSize: '100g',
      servingWeight: 100,
      nutrition: {
        calories: 165,
        protein: 31,
        carbohydrates: 0,
        fat: 3.6,
        fiber: 0,
        sugar: 0,
        sodium: 74,
        cholesterol: 85,
        saturatedFat: 1,
        transFat: 0,
        vitamins: { vitaminA: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0 },
        minerals: { calcium: 15, iron: 1, magnesium: 29, phosphorus: 228, potassium: 256, zinc: 1 }
      },
      imageUrl: null,
      source: 'mock'
    },
    {
      id: '2',
      name: 'Brown Rice',
      brand: 'Generic',
      servingSize: '1 cup',
      servingWeight: 195,
      nutrition: {
        calories: 216,
        protein: 5,
        carbohydrates: 45,
        fat: 1.8,
        fiber: 3.5,
        sugar: 0.7,
        sodium: 10,
        cholesterol: 0,
        saturatedFat: 0.4,
        transFat: 0,
        vitamins: { vitaminA: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0 },
        minerals: { calcium: 20, iron: 0.8, magnesium: 84, phosphorus: 162, potassium: 84, zinc: 1.2 }
      },
      imageUrl: null,
      source: 'mock'
    },
    {
      id: '3',
      name: 'Banana',
      brand: 'Generic',
      servingSize: '1 medium',
      servingWeight: 118,
      nutrition: {
        calories: 105,
        protein: 1.3,
        carbohydrates: 27,
        fat: 0.4,
        fiber: 3.1,
        sugar: 14.4,
        sodium: 1,
        cholesterol: 0,
        saturatedFat: 0.1,
        transFat: 0,
        vitamins: { vitaminA: 0, vitaminC: 10, vitaminD: 0, vitaminE: 0, vitaminK: 0 },
        minerals: { calcium: 6, iron: 0.3, magnesium: 32, phosphorus: 26, potassium: 422, zinc: 0.2 }
      },
      imageUrl: null,
      source: 'mock'
    },
    {
      id: '4',
      name: 'Salmon Fillet',
      brand: 'Generic',
      servingSize: '100g',
      servingWeight: 100,
      nutrition: {
        calories: 208,
        protein: 25,
        carbohydrates: 0,
        fat: 12,
        fiber: 0,
        sugar: 0,
        sodium: 59,
        cholesterol: 55,
        saturatedFat: 2.3,
        transFat: 0,
        vitamins: { vitaminA: 0, vitaminC: 0, vitaminD: 0, vitaminE: 0, vitaminK: 0 },
        minerals: { calcium: 12, iron: 0.8, magnesium: 30, phosphorus: 252, potassium: 363, zinc: 0.4 }
      },
      imageUrl: null,
      source: 'mock'
    },
    {
      id: '5',
      name: 'Broccoli',
      brand: 'Generic',
      servingSize: '1 cup',
      servingWeight: 91,
      nutrition: {
        calories: 31,
        protein: 2.6,
        carbohydrates: 6,
        fat: 0.3,
        fiber: 2.4,
        sugar: 1.5,
        sodium: 33,
        cholesterol: 0,
        saturatedFat: 0.1,
        transFat: 0,
        vitamins: { vitaminA: 0, vitaminC: 81, vitaminD: 0, vitaminE: 0, vitaminK: 0 },
        minerals: { calcium: 43, iron: 0.7, magnesium: 21, phosphorus: 60, potassium: 288, zinc: 0.4 }
      },
      imageUrl: null,
      source: 'mock'
    }
  ];

  // Filter mock foods based on query
  const filteredFoods = mockFoods.filter(food => 
    food.name.toLowerCase().includes(query.toLowerCase()) ||
    food.brand.toLowerCase().includes(query.toLowerCase())
  );

  return filteredFoods.slice(0, limit);
};

// Helper function to generate mock food by ID
const generateMockFoodById = (id) => {
  const mockFoods = generateMockNutritionData('', 10);
  return mockFoods.find(food => food.id === id);
};

module.exports = {
  searchNutrition,
  getFoodNutrition
};
