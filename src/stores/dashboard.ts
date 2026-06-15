import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Employee, AlertItem } from '@/types'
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
import { scanAlerts } from '@/mock/alertService'

export const useDashboardStore = defineStore('dashboard', () => {
  const employees = ref<Employee[]>([])
  const loading = ref(true)
  const activeDepartment = ref<string | null>(null)
  const filterStatus = ref<string>('all')
  const filterTimeRange = ref<string>('12months')
  const carouselMode = ref(false)
  const carouselIndex = ref(0)
  const lastRefreshTime = ref('')
  const alertPanelOpen = ref(false)
  const readAlertIds = ref<Set<string>>(new Set())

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

  const rawAlerts = computed(() => {
    return scanAlerts(
      filteredEmployees.value,
      trendData.value,
      turnoverData.value,
      ageData.value,
      cityData.value
    )
  })

  const alerts = computed<AlertItem[]>(() => {
    return rawAlerts.value.map(a => ({
      ...a,
      isRead: readAlertIds.value.has(a.id)
    }))
  })

  const unreadAlertCount = computed(() => {
    return alerts.value.filter(a => !a.isRead).length
  })

  const highSeverityAlerts = computed(() => alerts.value.filter(a => a.severity === 'high'))
  const mediumSeverityAlerts = computed(() => alerts.value.filter(a => a.severity === 'medium'))
  const lowSeverityAlerts = computed(() => alerts.value.filter(a => a.severity === 'low'))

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

  function getDepartmentCodeByName(name: string): string | null {
    const findCode = (depts: ReturnType<typeof getDepartments>): string | null => {
      for (const d of depts) {
        if (d.name === name) return d.code
        const found = findCode(d.children)
        if (found) return found
      }
      return null
    }
    return findCode(departments.value)
  }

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

  function toggleAlertPanel() {
    alertPanelOpen.value = !alertPanelOpen.value
  }

  function closeAlertPanel() {
    alertPanelOpen.value = false
  }

  function markAlertAsRead(id: string) {
    readAlertIds.value.add(id)
  }

  function markAllAlertsAsRead() {
    for (const a of alerts.value) {
      readAlertIds.value.add(a.id)
    }
  }

  function handleAlertClick(alert: AlertItem) {
    markAlertAsRead(alert.id)

    if (alert.relatedDeptName) {
      const code = getDepartmentCodeByName(alert.relatedDeptName)
      if (code) {
        setActiveDepartment(code)
      }
    }

    if (alert.type === 'probation_overload') {
      setFilterStatus('试用期')
    } else if (alert.type === 'dept_turnover_high' || alert.type === 'monthly_turnover_abnormal' || alert.type === 'dept_headcount_drop') {
      setFilterStatus('all')
    }
  }

  watch([activeDepartment, filterStatus], () => {
    // 筛选条件变化时无需额外操作，alerts 通过 computed 自动响应
  })

  return {
    employees,
    loading,
    activeDepartment,
    filterStatus,
    filterTimeRange,
    carouselMode,
    carouselIndex,
    lastRefreshTime,
    alertPanelOpen,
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
    alerts,
    unreadAlertCount,
    highSeverityAlerts,
    mediumSeverityAlerts,
    lowSeverityAlerts,
    activeDepartmentName,
    loadData,
    refreshData,
    setActiveDepartment,
    clearFilters,
    setFilterStatus,
    setFilterTimeRange,
    toggleCarouselMode,
    nextCarousel,
    toggleAlertPanel,
    closeAlertPanel,
    markAlertAsRead,
    markAllAlertsAsRead,
    handleAlertClick,
    getDepartmentCodeByName,
  }
})
