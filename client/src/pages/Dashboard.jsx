import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { 
  BarChart3, 
  Calendar, 
  Search, 
  TrendingUp, 
  Target,
  Clock,
  Zap
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'
import { usersAPI, mealPlansAPI } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const Dashboard = () => {
  const { user } = useAuth()

  // Fetch user stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: usersAPI.getStats
  })

  // Fetch recent meal plans
  const { data: mealPlansData, isLoading: mealPlansLoading } = useQuery({
    queryKey: ['recentMealPlans'],
    queryFn: () => mealPlansAPI.getAll({ limit: 5 })
  })

  const stats = statsData?.data?.stats
  const mealPlans = mealPlansData?.data?.mealPlans || []

  const quickActions = [
    {
      title: 'Search Nutrition',
      description: 'Find nutrition information for any food',
      icon: Search,
      href: '/nutrition',
      color: 'bg-blue-500'
    },
    {
      title: 'Plan Meals',
      description: 'Create a new meal plan for the week',
      icon: Calendar,
      href: '/meal-planner',
      color: 'bg-green-500'
    },
    {
      title: 'View Analytics',
      description: 'Check your nutrition progress',
      icon: BarChart3,
      href: '/dashboard',
      color: 'bg-purple-500'
    }
  ]

  const statCards = [
    {
      title: 'Total Meals Planned',
      value: stats?.totalMealsPlanned || 0,
      icon: Calendar,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20'
    },
    {
      title: 'Calories Tracked',
      value: stats?.totalCaloriesTracked || 0,
      icon: Target,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/20'
    },
    {
      title: 'Streak Days',
      value: stats?.streakDays || 0,
      icon: Zap,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20'
    },
    {
      title: 'Avg. Daily Calories',
      value: stats?.averageCaloriesPerDay || 0,
      icon: TrendingUp,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20'
    }
  ]

  if (statsLoading || mealPlansLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name || 'User'}!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Here's an overview of your nutrition journey.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {statCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.title}
                className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </div>
            )
          })}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Quick Actions
              </h2>
              <div className="space-y-3">
                {quickActions.map((action, index) => {
                  const Icon = action.icon
                  return (
    <Link
                      key={action.title}
      to={action.href}
                      className="flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
                    >
                      <div className={`p-2 rounded-lg ${action.color} mr-3`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400">
                          {action.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {action.description}
                        </p>
                      </div>
    </Link>
                  )
                })}
              </div>
            </div>
          </motion.div>

          {/* Recent Meal Plans */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Meal Plans
                </h2>
                <a
                  href="/meal-planner"
                  className="text-sm text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium"
                >
                  View all
                </a>
              </div>
              
              {mealPlans.length > 0 ? (
                <div className="space-y-3">
                  {mealPlans.map((plan) => (
                    <div
                      key={plan._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {plan.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {plan.totalMeals} meals
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {plan.totalNutrition?.calories?.toFixed(0) || 0} cal
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    No meal plans yet
                  </p>
                  <a
                    href="/meal-planner"
                    className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Create your first plan
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8"
        >
          <div className="bg-gradient-to-r from-green-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center mb-4">
              <Clock className="w-6 h-6 mr-2" />
              <h3 className="text-lg font-semibold">Daily Tip</h3>
            </div>
            <p className="text-green-100">
              {stats?.streakDays > 0 
                ? `Great job! You've been consistent for ${stats.streakDays} days. Keep it up!`
                : "Start your nutrition journey today by planning your first meal. Small steps lead to big changes!"
              }
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard
