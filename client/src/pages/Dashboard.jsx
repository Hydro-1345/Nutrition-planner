import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { logsAPI } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const Dashboard = () => {
  const { user } = useAuth()
  const qc = useQueryClient()
  const [form, setForm] = useState({ foodName: '', portion: '', calories: '', price: '' })
  const [formError, setFormError] = useState(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['logs', 'today'],
    queryFn: () => logsAPI.list(),
  })

  const createLog = useMutation({
    mutationFn: (payload) => logsAPI.create(payload),
    onSuccess: async () => {
      setForm({ foodName: '', portion: '', calories: '', price: '' })
      setFormError(null)
      await qc.invalidateQueries({ queryKey: ['logs', 'today'] })
    },
    onError: (e) => {
      setFormError(e?.response?.data?.message || 'Failed to log meal')
    },
  })

  const logs = data?.data?.logs || []
  const metrics = data?.data?.metrics

  const headerMetrics = useMemo(() => {
    const spend = metrics?.totalSpend ?? 0
    const calories = metrics?.totalCalories ?? 0
    const cpc = metrics?.costPerCalorie
    const eff = metrics?.efficiency
    return {
      spend,
      calories,
      cpc: cpc == null ? null : cpc,
      effScore: eff?.score ?? 0,
      effLabel: eff?.label ?? 'No data',
    }
  }, [metrics])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Dashboard</h1>
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">
              {error?.response?.data?.message || 'Failed to load logs'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const submit = (e) => {
    e.preventDefault()
    setFormError(null)

    const payload = {
      foodName: form.foodName.trim(),
      portion: form.portion?.trim() || undefined,
      calories: Number(form.calories),
      price: Number(form.price),
    }

    if (!payload.foodName) return setFormError('Food name is required')
    if (!Number.isFinite(payload.calories) || payload.calories < 0) return setFormError('Calories must be a number')
    if (!Number.isFinite(payload.price) || payload.price < 0) return setFormError('Price must be a number')

    createLog.mutate(payload)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Food Intelligence Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {user?.name ? `Welcome, ${user.name}.` : 'Track spend vs intake and get efficiency insights.'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Daily spend</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {headerMetrics.spend.toFixed(2)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Daily calories</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {headerMetrics.calories.toLocaleString()}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Cost per calorie</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {headerMetrics.cpc == null ? '—' : headerMetrics.cpc.toFixed(4)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Efficiency score</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {headerMetrics.effScore} ({headerMetrics.effLabel})
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add meal</h2>
              <form className="mt-4 space-y-4" onSubmit={submit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Food name</label>
                  <input
                    value={form.foodName}
                    onChange={(e) => setForm((s) => ({ ...s, foodName: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="e.g. Rice and beans"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Portion</label>
                  <input
                    value={form.portion}
                    onChange={(e) => setForm((s) => ({ ...s, portion: e.target.value }))}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="e.g. 1 bowl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Calories</label>
                    <input
                      value={form.calories}
                      onChange={(e) => setForm((s) => ({ ...s, calories: e.target.value }))}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      placeholder="e.g. 650"
                      inputMode="decimal"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price</label>
                    <input
                      value={form.price}
                      onChange={(e) => setForm((s) => ({ ...s, price: e.target.value }))}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      placeholder="e.g. 2.50"
                      inputMode="decimal"
                    />
                  </div>
                </div>

                {(formError || createLog.isError) && (
                  <div className="rounded-md bg-red-50 dark:bg-red-900/20 p-3">
                    <p className="text-sm text-red-700 dark:text-red-300">
                      {formError || 'Failed to log meal'}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={createLog.isPending}
                  className="w-full inline-flex justify-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {createLog.isPending ? 'Saving…' : 'Log meal'}
                </button>
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="lg:col-span-3"
          >
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Today’s logs</h2>
                <span className="text-sm text-gray-600 dark:text-gray-400">{data?.data?.day}</span>
              </div>

              {logs.length === 0 ? (
                <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">No meals logged today.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {logs.map((l) => (
                    <div
                      key={l._id}
                      className="flex items-start justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                    >
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{l.foodName}</p>
                        {l.portion ? (
                          <p className="text-xs text-gray-600 dark:text-gray-400">Portion: {String(l.portion)}</p>
                        ) : null}
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          {new Date(l.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{Number(l.calories).toFixed(0)} cal</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">{Number(l.price).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
