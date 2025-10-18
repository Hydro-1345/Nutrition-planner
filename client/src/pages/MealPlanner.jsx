import { useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Plus, Trash2, Edit3 } from 'lucide-react'

const MealPlanner = () => {
  const [selectedDate, setSelectedDate] = useState(new Date())

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Meal Planner
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Plan your weekly meals and track your nutrition goals.
          </p>
        </motion.div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Meal Planner Coming Soon
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              This feature is under development. You'll be able to plan your weekly meals here.
            </p>
            <button className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors">
              Get Notified
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MealPlanner
