const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
  calories: {
    type: Number,
    required: true,
    min: [0, 'Calories cannot be negative']
  },
  protein: {
    type: Number,
    required: true,
    min: [0, 'Protein cannot be negative']
  },
  carbohydrates: {
    type: Number,
    required: true,
    min: [0, 'Carbohydrates cannot be negative']
  },
  fat: {
    type: Number,
    required: true,
    min: [0, 'Fat cannot be negative']
  },
  fiber: {
    type: Number,
    default: 0,
    min: [0, 'Fiber cannot be negative']
  },
  sugar: {
    type: Number,
    default: 0,
    min: [0, 'Sugar cannot be negative']
  },
  sodium: {
    type: Number,
    default: 0,
    min: [0, 'Sodium cannot be negative']
  },
  cholesterol: {
    type: Number,
    default: 0,
    min: [0, 'Cholesterol cannot be negative']
  },
  saturatedFat: {
    type: Number,
    default: 0,
    min: [0, 'Saturated fat cannot be negative']
  },
  transFat: {
    type: Number,
    default: 0,
    min: [0, 'Trans fat cannot be negative']
  },
  vitamins: {
    vitaminA: { type: Number, default: 0 },
    vitaminC: { type: Number, default: 0 },
    vitaminD: { type: Number, default: 0 },
    vitaminE: { type: Number, default: 0 },
    vitaminK: { type: Number, default: 0 },
    thiamin: { type: Number, default: 0 },
    riboflavin: { type: Number, default: 0 },
    niacin: { type: Number, default: 0 },
    vitaminB6: { type: Number, default: 0 },
    folate: { type: Number, default: 0 },
    vitaminB12: { type: Number, default: 0 }
  },
  minerals: {
    calcium: { type: Number, default: 0 },
    iron: { type: Number, default: 0 },
    magnesium: { type: Number, default: 0 },
    phosphorus: { type: Number, default: 0 },
    potassium: { type: Number, default: 0 },
    zinc: { type: Number, default: 0 },
    copper: { type: Number, default: 0 },
    manganese: { type: Number, default: 0 },
    selenium: { type: Number, default: 0 }
  }
}, { _id: false });

const mealSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Meal name is required'],
    trim: true,
    maxlength: [100, 'Meal name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    required: [true, 'Meal type is required'],
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'other'],
    default: 'other'
  },
  servingSize: {
    type: String,
    required: [true, 'Serving size is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [0.1, 'Quantity must be at least 0.1'],
    max: [100, 'Quantity cannot exceed 100']
  },
  nutrition: {
    type: nutritionSchema,
    required: true
  },
  ingredients: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: String,
      required: true,
      trim: true
    },
    nutrition: nutritionSchema
  }],
  instructions: [{
    type: String,
    trim: true,
    maxlength: [200, 'Instruction cannot exceed 200 characters']
  }],
  prepTime: {
    type: Number,
    min: [0, 'Prep time cannot be negative']
  },
  cookTime: {
    type: Number,
    min: [0, 'Cook time cannot be negative']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'easy'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot exceed 20 characters']
  }],
  imageUrl: {
    type: String,
    trim: true
  },
  source: {
    type: String,
    enum: ['user', 'api', 'imported'],
    default: 'user'
  },
  externalId: {
    type: String,
    trim: true
  }
}, { timestamps: true });

const mealPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  title: {
    type: String,
    required: [true, 'Meal plan title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  days: [{
    date: {
      type: Date,
      required: true
    },
    meals: [mealSchema],
    totalNutrition: {
      type: nutritionSchema,
      required: true
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes cannot exceed 1000 characters']
    },
    isCompleted: {
      type: Boolean,
      default: false
    }
  }],
  totalNutrition: {
    type: nutritionSchema,
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot exceed 20 characters']
  }],
  sharedWith: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permissions: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  shareExpires: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
mealPlanSchema.index({ userId: 1, startDate: -1 });
mealPlanSchema.index({ isPublic: 1, createdAt: -1 });
mealPlanSchema.index({ shareToken: 1 });
mealPlanSchema.index({ 'days.date': 1 });

// Virtual for meal plan duration in days
mealPlanSchema.virtual('duration').get(function() {
  const diffTime = Math.abs(this.endDate - this.startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
});

// Virtual for total meals count
mealPlanSchema.virtual('totalMeals').get(function() {
  return this.days.reduce((total, day) => total + day.meals.length, 0);
});

// Pre-save middleware to calculate total nutrition
mealPlanSchema.pre('save', function(next) {
  if (this.isModified('days')) {
    // Calculate total nutrition for each day
    this.days.forEach(day => {
      day.totalNutrition = day.meals.reduce((total, meal) => {
        const nutrition = meal.nutrition;
        return {
          calories: total.calories + (nutrition.calories * meal.quantity),
          protein: total.protein + (nutrition.protein * meal.quantity),
          carbohydrates: total.carbohydrates + (nutrition.carbohydrates * meal.quantity),
          fat: total.fat + (nutrition.fat * meal.quantity),
          fiber: total.fiber + (nutrition.fiber * meal.quantity),
          sugar: total.sugar + (nutrition.sugar * meal.quantity),
          sodium: total.sodium + (nutrition.sodium * meal.quantity),
          cholesterol: total.cholesterol + (nutrition.cholesterol * meal.quantity),
          saturatedFat: total.saturatedFat + (nutrition.saturatedFat * meal.quantity),
          transFat: total.transFat + (nutrition.transFat * meal.quantity)
        };
      }, {
        calories: 0, protein: 0, carbohydrates: 0, fat: 0,
        fiber: 0, sugar: 0, sodium: 0, cholesterol: 0,
        saturatedFat: 0, transFat: 0
      });
    });

    // Calculate total nutrition for the entire meal plan
    this.totalNutrition = this.days.reduce((total, day) => {
      return {
        calories: total.calories + day.totalNutrition.calories,
        protein: total.protein + day.totalNutrition.protein,
        carbohydrates: total.carbohydrates + day.totalNutrition.carbohydrates,
        fat: total.fat + day.totalNutrition.fat,
        fiber: total.fiber + day.totalNutrition.fiber,
        sugar: total.sugar + day.totalNutrition.sugar,
        sodium: total.sodium + day.totalNutrition.sodium,
        cholesterol: total.cholesterol + day.totalNutrition.cholesterol,
        saturatedFat: total.saturatedFat + day.totalNutrition.saturatedFat,
        transFat: total.transFat + day.totalNutrition.transFat
      };
    }, {
      calories: 0, protein: 0, carbohydrates: 0, fat: 0,
      fiber: 0, sugar: 0, sodium: 0, cholesterol: 0,
      saturatedFat: 0, transFat: 0
    });
  }
  next();
});

// Instance method to add a meal to a specific day
mealPlanSchema.methods.addMealToDay = function(date, meal) {
  const dayIndex = this.days.findIndex(day => 
    day.date.toDateString() === new Date(date).toDateString()
  );
  
  if (dayIndex === -1) {
    // Create new day
    this.days.push({
      date: new Date(date),
      meals: [meal],
      totalNutrition: meal.nutrition,
      isCompleted: false
    });
  } else {
    // Add meal to existing day
    this.days[dayIndex].meals.push(meal);
  }
  
  return this.save();
};

// Instance method to remove a meal from a specific day
mealPlanSchema.methods.removeMealFromDay = function(date, mealId) {
  const dayIndex = this.days.findIndex(day => 
    day.date.toDateString() === new Date(date).toDateString()
  );
  
  if (dayIndex !== -1) {
    this.days[dayIndex].meals = this.days[dayIndex].meals.filter(
      meal => meal._id.toString() !== mealId
    );
  }
  
  return this.save();
};

// Instance method to generate share token
mealPlanSchema.methods.generateShareToken = function(expiresInDays = 30) {
  const crypto = require('crypto');
  this.shareToken = crypto.randomBytes(32).toString('hex');
  this.shareExpires = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);
  return this.save();
};

// Static method to find meal plans by date range
mealPlanSchema.statics.findByDateRange = function(userId, startDate, endDate) {
  return this.find({
    userId,
    startDate: { $lte: endDate },
    endDate: { $gte: startDate }
  }).sort({ startDate: 1 });
};

// Static method to find public meal plans
mealPlanSchema.statics.findPublic = function(limit = 10, skip = 0) {
  return this.find({ isPublic: true })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip);
};

module.exports = mongoose.model('MealPlan', mealPlanSchema);
