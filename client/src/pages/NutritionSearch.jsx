import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Search, Loader2, AlertCircle, Plus, Check, X } from 'lucide-react'
import { nutritionAPI } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const NutritionSearch = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFoods, setSelectedFoods] = useState([])

  const { data: searchResults, isLoading, error } = useQuery({
    queryKey: ['nutritionSearch', searchQuery],
    queryFn: () => nutritionAPI.search(searchQuery, { limit: 20 }),
    enabled: searchQuery.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim().length >= 2) {
      // Query will automatically trigger due to enabled condition
    }
  }

  const handleAddFood = (food) => {
    if (!selectedFoods.find(f => f.id === food.id)) {
      setSelectedFoods([...selectedFoods, food])
      toast.success(`${food.name} added to your list`)
    } else {
      toast.error(`${food.name} is already in your list`)
    }
  }

  const handleRemoveFood = (foodId) => {
    setSelectedFoods(selectedFoods.filter(f => f.id !== foodId))
    toast.success('Food removed from your list')
  }

  const foods = searchResults?.data?.foods || []

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Nutrition Search
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Search for any food and get detailed nutrition information instantly.
          </p>
        </motion.div>

        {/* Search Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          onSubmit={handleSearch}
          className="mb-8"
        >
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for any food (e.g., chicken, rice, banana)..."
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
            {isLoading && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
              </div>
            )}
          </div>
        </motion.form>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Search Results */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Search Results
                </h2>
                {searchQuery && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {isLoading ? 'Searching...' : `Found ${foods.length} results for "${searchQuery}"`}
                  </p>
                )}
              </div>

              <div className="p-6">
                {!searchQuery ? (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      Enter a food name to search for nutrition information
                    </p>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <p className="text-red-600 dark:text-red-400 mb-2">
                      Failed to search for foods
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Please try again later
                    </p>
                  </div>
                ) : isLoading ? (
                  <div className="flex justify-center py-12">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : foods.length === 0 ? (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      No foods found for "{searchQuery}"
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                      Try a different search term
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {foods.map((food) => (
                      <div
                        key={food.id}
                        className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {food.name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {food.brand} • {food.servingSize}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <span>{food.nutrition.calories} cal</span>
                            <span>{food.nutrition.protein}g protein</span>
                            <span>{food.nutrition.carbohydrates}g carbs</span>
                            <span>{food.nutrition.fat}g fat</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAddFood(food)}
                          disabled={selectedFoods.find(f => f.id === food.id)}
                          className="ml-4 p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                          {selectedFoods.find(f => f.id === food.id) ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Selected Foods */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Selected Foods
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {selectedFoods.length} food{selectedFoods.length !== 1 ? 's' : ''} selected
                </p>
              </div>

              <div className="p-6">
                {selectedFoods.length === 0 ? (
                  <div className="text-center py-8">
                    <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      No foods selected yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedFoods.map((food) => (
                      <div
                        key={food.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                            {food.name}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {food.nutrition.calories} cal
                          </p>
                        </div>
                        <button
                          onClick={() => handleRemoveFood(food.id)}
                          className="ml-2 p-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default NutritionSearch
