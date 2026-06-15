import type { Employee, AlertItem, AlertSeverity, TrendData, TurnoverDept, AgeDistribution, CityDistribution } from '@/types'
import { getDepartments, getDepartmentName, getParentDepartmentCode } from './employees'

function now(): string {
  return new Date().toLocaleString('zh-CN')
}

function genId(type: string, suffix: string): string {
  return `${type}_${suffix}`
}

function scanMonthlyTurnoverAbnormal(trendData: TrendData[]): AlertItem[] {
  const alerts: AlertItem[] = []
  for (const t of trendData) {
    if (t.isAbnormal) {
      const severity: AlertSeverity = t.left >= 15 ? 'high' : t.left >= 10 ? 'medium' : 'low'
      alerts.push({
        id: genId('monthly_turnover', t.month),
        type: 'monthly_turnover_abnormal',
        severity,
        title: `${t.month}离职率异常偏高`,
        description: `该月离职 ${t.left} 人，离职率超过 10% 警戒线，需关注人员流失情况。`,
        relatedMonth: t.month,
        triggerTime: now(),
        isRead: false,
        data: { left: t.left, joined: t.joined }
      })
    }
  }
  return alerts
}

function scanDeptTurnoverHigh(turnoverData: TurnoverDept[]): AlertItem[] {
  const alerts: AlertItem[] = []
  for (const d of turnoverData) {
    if (d.turnoverRate >= 10) {
      const severity: AlertSeverity = d.turnoverRate >= 20 ? 'high' : d.turnoverRate >= 15 ? 'medium' : 'low'
      alerts.push({
        id: genId('dept_turnover', d.department),
        type: 'dept_turnover_high',
        severity,
        title: `${d.department}离职率超过警戒线`,
        description: `部门离职率达 ${d.turnoverRate.toFixed(1)}%（${d.left}/${d.total}），进入离职率 TOP 排名，建议排查原因。`,
        relatedDeptName: d.department,
        triggerTime: now(),
        isRead: false,
        data: { turnoverRate: d.turnoverRate, total: d.total, left: d.left }
      })
    }
  }
  return alerts
}

function scanProbationOverload(employees: Employee[]): AlertItem[] {
  const alerts: AlertItem[] = []
  const active = employees.filter(e => e.status !== '离职')
  const probation = active.filter(e => e.status === '试用期')
  const probationRatio = active.length > 0 ? probation.length / active.length : 0

  if (probationRatio >= 0.15 || probation.length >= 40) {
    const severity: AlertSeverity = probationRatio >= 0.25 || probation.length >= 60 ? 'high' : probationRatio >= 0.2 || probation.length >= 50 ? 'medium' : 'low'
    alerts.push({
      id: genId('probation', 'global'),
      type: 'probation_overload',
      severity,
      title: '试用期员工占比过高',
      description: `当前试用期员工 ${probation.length} 人，占比 ${(probationRatio * 100).toFixed(1)}%，人员积压较多，建议加快转正评估流程。`,
      triggerTime: now(),
      isRead: false,
      data: { count: probation.length, ratio: (probationRatio * 100).toFixed(1) }
    })
  }

  const deptProbationMap = new Map<string, { total: number; probation: number }>()
  for (const e of active) {
    const parentCode = getParentDepartmentCode(e.departmentCode) || e.departmentCode
    const deptName = getDepartmentName(parentCode)
    if (!deptProbationMap.has(deptName)) {
      deptProbationMap.set(deptName, { total: 0, probation: 0 })
    }
    const data = deptProbationMap.get(deptName)!
    data.total++
    if (e.status === '试用期') data.probation++
  }

  for (const [deptName, data] of deptProbationMap.entries()) {
    const ratio = data.total > 0 ? data.probation / data.total : 0
    if (ratio >= 0.3 && data.probation >= 5) {
      const severity: AlertSeverity = ratio >= 0.4 ? 'high' : ratio >= 0.35 ? 'medium' : 'low'
      alerts.push({
        id: genId('probation_dept', deptName),
        type: 'probation_overload',
        severity,
        title: `${deptName}试用期人员积压`,
        description: `该部门试用期员工 ${data.probation} 人，占比 ${(ratio * 100).toFixed(1)}%，需关注培训与转正节奏。`,
        relatedDeptName: deptName,
        triggerTime: now(),
        isRead: false,
        data: { count: data.probation, ratio: (ratio * 100).toFixed(1) }
      })
    }
  }

  return alerts
}

function scanDeptHeadcountDrop(employees: Employee[]): AlertItem[] {
  const alerts: AlertItem[] = []
  const now = new Date()
  const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1)

  const deptMap = new Map<string, { current: number; leftRecently: number }>()
  for (const e of employees) {
    const parentCode = getParentDepartmentCode(e.departmentCode) || e.departmentCode
    const deptName = getDepartmentName(parentCode)
    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, { current: 0, leftRecently: 0 })
    }
    const data = deptMap.get(deptName)!
    if (e.status !== '离职') {
      data.current++
    } else if (e.leaveDate) {
      const leaveDate = new Date(e.leaveDate)
      if (leaveDate >= threeMonthsAgo) {
        data.leftRecently++
      }
    }
  }

  for (const [deptName, data] of deptMap.entries()) {
    const total = data.current + data.leftRecently
    const dropRatio = total > 0 ? data.leftRecently / total : 0
    if (data.leftRecently >= 5 && dropRatio >= 0.1) {
      const severity: AlertSeverity = dropRatio >= 0.2 ? 'high' : dropRatio >= 0.15 ? 'medium' : 'low'
      alerts.push({
        id: genId('headcount_drop', deptName),
        type: 'dept_headcount_drop',
        severity,
        title: `${deptName}人数短期内骤降`,
        description: `近3个月该部门流失 ${data.leftRecently} 人，降幅达 ${(dropRatio * 100).toFixed(1)}%，需重点关注。`,
        relatedDeptName: deptName,
        triggerTime: now.toLocaleString('zh-CN'),
        isRead: false,
        data: { leftRecently: data.leftRecently, dropRatio: (dropRatio * 100).toFixed(1) }
      })
    }
  }

  return alerts
}

function scanAgeStructureImbalance(employees: Employee[]): AlertItem[] {
  const alerts: AlertItem[] = []
  const active = employees.filter(e => e.status !== '离职')

  const deptAgeMap = new Map<string, Record<string, number>>()
  for (const e of active) {
    const parentCode = getParentDepartmentCode(e.departmentCode) || e.departmentCode
    const deptName = getDepartmentName(parentCode)
    if (!deptAgeMap.has(deptName)) {
      deptAgeMap.set(deptName, { '<25': 0, '25-35': 0, '35-45': 0, '>45': 0, total: 0 })
    }
    const data = deptAgeMap.get(deptName)!
    data.total++
    if (e.age < 25) data['<25']++
    else if (e.age < 35) data['25-35']++
    else if (e.age < 45) data['35-45']++
    else data['>45']++
  }

  for (const [deptName, data] of deptAgeMap.entries()) {
    if (data.total < 10) continue
    const ratios = {
      '<25': data['<25'] / data.total,
      '25-35': data['25-35'] / data.total,
      '35-45': data['35-45'] / data.total,
      '>45': data['>45'] / data.total,
    }

    for (const [bucket, ratio] of Object.entries(ratios)) {
      if (ratio >= 0.6) {
        const severity: AlertSeverity = ratio >= 0.75 ? 'high' : ratio >= 0.65 ? 'medium' : 'low'
        const bucketLabel = bucket === '<25' ? '25岁以下' : bucket === '>45' ? '45岁以上' : `${bucket}岁`
        alerts.push({
          id: genId('age_imbalance', `${deptName}_${bucket}`),
          type: 'age_structure_imbalance',
          severity,
          title: `${deptName}年龄结构失衡`,
          description: `该部门${bucketLabel}员工占比达 ${(ratio * 100).toFixed(1)}%，年龄梯队分布不均，建议优化招聘结构。`,
          relatedDeptName: deptName,
          triggerTime: now(),
          isRead: false,
          data: { bucket: bucketLabel, ratio: (ratio * 100).toFixed(1), total: data.total }
        })
        break
      }
    }
  }

  return alerts
}

function scanCityConcentrationRisk(cityData: CityDistribution[]): AlertItem[] {
  const alerts: AlertItem[] = []
  if (cityData.length === 0) return alerts

  const total = cityData.reduce((sum, c) => sum + c.count, 0)
  const topCity = cityData[0]
  const topRatio = total > 0 ? topCity.count / total : 0

  if (topRatio >= 0.4 && topCity.count >= 50) {
    const severity: AlertSeverity = topRatio >= 0.55 ? 'high' : topRatio >= 0.45 ? 'medium' : 'low'
    alerts.push({
      id: genId('city_concentration', topCity.city),
      type: 'city_concentration_risk',
      severity,
      title: `${topCity.city}人员分布过度集中`,
      description: `该城市员工 ${topCity.count} 人，占总人数 ${(topRatio * 100).toFixed(1)}%，区域集中风险较高，建议分散布局。`,
      relatedCity: topCity.city,
      triggerTime: now(),
      isRead: false,
      data: { count: topCity.count, ratio: (topRatio * 100).toFixed(1) }
    })
  }

  return alerts
}

export function scanAlerts(
  employees: Employee[],
  trendData: TrendData[],
  turnoverData: TurnoverDept[],
  ageData: AgeDistribution[],
  cityData: CityDistribution[]
): AlertItem[] {
  const alerts: AlertItem[] = []
  alerts.push(...scanMonthlyTurnoverAbnormal(trendData))
  alerts.push(...scanDeptTurnoverHigh(turnoverData))
  alerts.push(...scanProbationOverload(employees))
  alerts.push(...scanDeptHeadcountDrop(employees))
  alerts.push(...scanAgeStructureImbalance(employees))
  alerts.push(...scanCityConcentrationRisk(cityData))

  const severityOrder: Record<AlertSeverity, number> = { high: 0, medium: 1, low: 2 }
  alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])

  return alerts
}
