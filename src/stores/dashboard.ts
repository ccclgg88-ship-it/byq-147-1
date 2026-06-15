import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Employee } from '@/types'
import { getEmployees, refreshEmployees, getDepartments } from '@/mock/employees'
import {
  computeKPI,
  computeTrend,
  computeSeniorityDistribution,
  computeAgeDistribution,
  computeLevelDistribution,
  computeTurnoverDepts,
  computeCityDistribution,
  computeOrgDistribution,
  filterByDepartment,
} from '@/mock/dataService'

export const useDashboardStore = defineStore('dashboard', () => {
  const employees = ref<Employee[]>([])
  const loading = ref(true)
  const activeDepartment = ref<string | null>(null)
  const filterStatus = ref<string>('all')
  const filterTimeRange = ref<string>('12months')
  const carouselMode = ref(false)
  const carouselIndex = ref(0)
  const lastRefreshTime = ref('')

  const filteredEmployees = computed(() => {
    let result = employees.value
    if (activeDepartment.value) {
      result = filterByDepartment(result, activeDepartment.value)
    }
    if (filterStatus.value !== 'all') {
      result = result.filter(e => e.status === filterStatus.value)
    }
    return result
  })

  const kpiData = computed(() => computeKPI(filteredEmployees.value))
  const trendData = computed(() => computeTrend(filteredEmployees.value))
  const seniorityData = computed(() => computeSeniorityDistribution(filteredEmployees.value))
  const ageData = computed(() => computeAgeDistribution(filteredEmployees.value))
  const levelData = computed(() => computeLevelDistribution(filteredEmployees.value))
  const turnoverData = computed(() => computeTurnoverDepts(filteredEmployees.value))
  const cityData = computed(() => computeCityDistribution(filteredEmployees.value))
  const orgData = computed(() => computeOrgDistribution(filteredEmployees.value))
  const departments = computed(() => getDepartments())

  const activeDepartmentName = computed(() => {
    if (!activeDepartment.value) return null
    const findName = (code: string, depts: ReturnType<typeof getDepartments>): string | null => {
      for (const d of depts) {
        if (d.code === code) return d.name
        const found = findName(code, d.children)
        if (found) return found
      }
      return null
    }
    return findName(activeDepartment.value, departments.value)
  })

  function loadData() {
    loading.value = true
    setTimeout(() => {
      employees.value = getEmployees()
      loading.value = false
      lastRefreshTime.value = new Date().toLocaleString('zh-CN')
    }, 800)
  }

  function refreshData() {
    employees.value = refreshEmployees()
    lastRefreshTime.value = new Date().toLocaleString('zh-CN')
  }

  function setActiveDepartment(code: string | null) {
    activeDepartment.value = code
  }

  function clearFilters() {
    activeDepartment.value = null
    filterStatus.value = 'all'
  }

  function setFilterStatus(status: string) {
    filterStatus.value = status
  }

  function setFilterTimeRange(range: string) {
    filterTimeRange.value = range
  }

  function toggleCarouselMode() {
    carouselMode.value = !carouselMode.value
  }

  function nextCarousel() {
    const allDepts = departments.value
    carouselIndex.value = (carouselIndex.value + 1) % allDepts.length
    activeDepartment.value = allDepts[carouselIndex.value].code
  }

  return {
    employees,
    loading,
    activeDepartment,
    filterStatus,
    filterTimeRange,
    carouselMode,
    carouselIndex,
    lastRefreshTime,
    filteredEmployees,
    kpiData,
    trendData,
    seniorityData,
    ageData,
    levelData,
    turnoverData,
    cityData,
    orgData,
    departments,
    activeDepartmentName,
    loadData,
    refreshData,
    setActiveDepartment,
    clearFilters,
    setFilterStatus,
    setFilterTimeRange,
    toggleCarouselMode,
    nextCarousel,
  }
})
