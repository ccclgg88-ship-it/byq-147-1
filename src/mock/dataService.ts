import type {
  Employee,
  KPIData,
  TrendData,
  SeniorityDistribution,
  AgeDistribution,
  LevelDistribution,
  TurnoverDept,
  CityDistribution,
  Department,
} from '@/types'
import { getDepartments, getDepartmentName, getParentDepartmentCode } from './employees'

export function computeKPI(employees: Employee[]): KPIData {
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const active = employees.filter(e => e.status !== '离职')
  const male = active.filter(e => e.gender === '男').length
  const female = active.filter(e => e.gender === '女').length
  const totalAge = active.reduce((sum, e) => sum + e.age, 0)

  const monthlyJoined = employees.filter(e => e.entryDate.startsWith(currentMonth) && e.status !== '离职').length
  const monthlyLeft = employees.filter(e => e.leaveDate && e.leaveDate.startsWith(currentMonth)).length
  const probation = active.filter(e => e.status === '试用期').length

  return {
    totalEmployees: active.length,
    monthlyJoined,
    monthlyLeft,
    probationCount: probation,
    averageAge: active.length > 0 ? Math.round(totalAge / active.length * 10) / 10 : 0,
    genderRatio: { male, female },
    lastUpdateTime: now.toLocaleString('zh-CN'),
  }
}

export function computeTrend(employees: Employee[]): TrendData[] {
  const months: TrendData[] = []
  const now = new Date()

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = `${d.getMonth() + 1}月`

    const joined = employees.filter(e => e.entryDate.startsWith(monthKey)).length
    const left = employees.filter(e => e.leaveDate && e.leaveDate.startsWith(monthKey)).length
    const netGrowth = joined - left
    const totalActive = employees.filter(e => {
      const entry = new Date(e.entryDate)
      const leave = e.leaveDate ? new Date(e.leaveDate) : null
      return entry <= new Date(d.getFullYear(), d.getMonth() + 1, 0) && (!leave || leave > new Date(d.getFullYear(), d.getMonth(), 1))
    }).length
    const isAbnormal = totalActive > 0 && (left / totalActive) > 0.1

    months.push({ month: label, joined, left, netGrowth, isAbnormal })
  }

  return months
}

export function computeSeniorityDistribution(employees: Employee[]): SeniorityDistribution[] {
  const active = employees.filter(e => e.status !== '离职')
  const ranges = [
    { label: '0-1年', min: 0, max: 1 },
    { label: '1-3年', min: 1, max: 3 },
    { label: '3-5年', min: 3, max: 5 },
    { label: '5年以上', min: 5, max: 999 },
  ]

  return ranges.map(r => ({
    label: r.label,
    count: active.filter(e => e.companyYears >= r.min && e.companyYears < r.max).length,
  }))
}

export function computeAgeDistribution(employees: Employee[]): AgeDistribution[] {
  const active = employees.filter(e => e.status !== '离职')
  const total = active.length
  const ranges = [
    { label: '25岁以下', min: 0, max: 25 },
    { label: '25-35岁', min: 25, max: 35 },
    { label: '35-45岁', min: 35, max: 45 },
    { label: '45岁以上', min: 45, max: 999 },
  ]

  return ranges.map(r => {
    const count = active.filter(e => e.age >= r.min && e.age < r.max).length
    return {
      label: r.label,
      count,
      percentage: total > 0 ? Math.round(count / total * 1000) / 10 : 0,
    }
  })
}

export function computeLevelDistribution(employees: Employee[]): LevelDistribution[] {
  const active = employees.filter(e => e.status !== '离职')
  const deptMap = new Map<string, Record<string, number>>()

  for (const e of active) {
    const parentCode = getParentDepartmentCode(e.departmentCode) || e.departmentCode
    const deptName = getDepartmentName(parentCode)
    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, {})
    }
    const levels = deptMap.get(deptName)!
    levels[e.level] = (levels[e.level] || 0) + 1
  }

  return Array.from(deptMap.entries()).map(([department, levels]) => ({
    department,
    levels,
  }))
}

export function computeTurnoverDepts(employees: Employee[], top: number = 5): TurnoverDept[] {
  const deptMap = new Map<string, { total: number; left: number }>()

  for (const e of employees) {
    const parentCode = getParentDepartmentCode(e.departmentCode) || e.departmentCode
    const deptName = getDepartmentName(parentCode)

    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, { total: 0, left: 0 })
    }
    const data = deptMap.get(deptName)!
    if (e.status !== '离职') {
      data.total++
    } else {
      data.left++
      data.total++
    }
  }

  return Array.from(deptMap.entries())
    .map(([department, data]) => ({
      department,
      turnoverRate: data.total > 0 ? Math.round(data.left / data.total * 1000) / 10 : 0,
      total: data.total,
      left: data.left,
    }))
    .sort((a, b) => b.turnoverRate - a.turnoverRate)
    .slice(0, top)
}

export function computeCityDistribution(employees: Employee[]): CityDistribution[] {
  const active = employees.filter(e => e.status !== '离职')
  const cityMap = new Map<string, Employee[]>()

  for (const e of active) {
    if (!cityMap.has(e.city)) {
      cityMap.set(e.city, [])
    }
    cityMap.get(e.city)!.push(e)
  }

  return Array.from(cityMap.entries())
    .map(([city, employees]) => ({ city, count: employees.length, employees }))
    .sort((a, b) => b.count - a.count)
}

export function computeOrgDistribution(employees: Employee[]) {
  const active = employees.filter(e => e.status !== '离职')
  const departments = getDepartments()

  function buildTree(dept: Department): any {
    const childCodes = getAllChildCodes(dept)
    const count = active.filter(e => childCodes.includes(e.departmentCode)).length

    return {
      name: dept.name,
      code: dept.code,
      head: dept.head,
      value: count,
      children: dept.children.length > 0 ? dept.children.map(c => buildTree(c)) : undefined,
    }
  }

  return departments.map(d => buildTree(d))
}

function getAllChildCodes(dept: Department): string[] {
  const codes = [dept.code]
  for (const c of dept.children) {
    codes.push(...getAllChildCodes(c))
  }
  return codes
}

export function filterByDepartment(employees: Employee[], deptCode: string | null): Employee[] {
  if (!deptCode) return employees
  const departments = getDepartments()

  function findDept(depts: Department[]): Department | null {
    for (const d of depts) {
      if (d.code === deptCode) return d
      const found = findDept(d.children)
      if (found) return found
    }
    return null
  }

  const dept = findDept(departments)
  if (!dept) return employees

  const codes = getAllChildCodes(dept)
  return employees.filter(e => codes.includes(e.departmentCode))
}
