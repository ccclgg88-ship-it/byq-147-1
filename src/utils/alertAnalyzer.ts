import type {
  Employee,
  Department,
  TrendData,
  LevelDistribution,
  AlertItem,
  AlertSeverity,
  AgeDistribution,
  CityDistribution,
  TurnoverDept
} from '@/types'

const TURNOVER_ABNORMAL_THRESHOLD = 0.1
const PROBATION_BACKLOG_THRESHOLD = 0.25
const HEADCOUNT_DROP_THRESHOLD = -0.15
const AGE_IMBALANCE_THRESHOLD = 0.5

let alertIdCounter = 0
function genAlertId(): string {
  alertIdCounter++
  return `alert_${Date.now()}_${alertIdCounter}`
}

function nowISO(): string {
  return new Date().toISOString()
}

function makeAlert(
  type: AlertItem['type'],
  severity: AlertSeverity,
  title: string,
  description: string,
  extra: Partial<AlertItem> = {}
): AlertItem {
  return {
    id: genAlertId(),
    type,
    severity,
    title,
    description,
    triggerTime: nowISO(),
    isRead: false,
    ...extra
  }
}

export function analyzeMonthlyTurnover(trendData: TrendData[]): AlertItem[] {
  const alerts: AlertItem[] = []
  for (const t of trendData) {
    if (t.isAbnormal) {
      const turnoverRate = t.netGrowth < 0 ? -t.netGrowth / Math.max(1, t.netGrowth + t.left + 10) : t.left / Math.max(1, t.netGrowth + t.left)
      const isHigh = t.left > 30 || turnoverRate > 0.2
      alerts.push(
        makeAlert(
          'monthly_turnover_abnormal',
          isHigh ? 'high' : 'medium',
          `${t.month} 月度离职异常`,
          `${t.month} 离职 ${t.left} 人，净增长 ${t.netGrowth >= 0 ? '+' : ''}${t.netGrowth} 人，离职率偏高`,
          { relatedMonth: t.month, data: { left: t.left, netGrowth: t.netGrowth, turnoverRate } }
        )
      )
    }
  }
  return alerts
}

export function analyzeDeptTurnover(turnoverRank: TurnoverDept[]): AlertItem[] {
  const alerts: AlertItem[] = []
  for (const item of turnoverRank) {
    if (item.turnoverRate >= TURNOVER_ABNORMAL_THRESHOLD * 100) {
      const isHigh = item.turnoverRate > 20
      alerts.push(
        makeAlert(
          'dept_turnover_high',
          isHigh ? 'high' : 'medium',
          `${item.department} 离职率超标`,
          `部门离职率达 ${item.turnoverRate.toFixed(1)}%，已超过 10% 警戒线（离职 ${item.left}/${item.total} 人）`,
          {
            relatedDeptName: item.department,
            data: { turnoverRate: item.turnoverRate, total: item.total, left: item.left }
          }
        )
      )
    }
  }
  return alerts
}

export function analyzeProbation(
  employees: Employee[],
  deptList: Department[]
): AlertItem[] {
  const alerts: AlertItem[] = []
  const probationEmployees = employees.filter(e => e.status === '试用期')
  const totalActive = employees.filter(e => e.status !== '离职').length

  const overallProbationRatio = totalActive > 0 ? probationEmployees.length / totalActive : 0
  if (overallProbationRatio >= PROBATION_BACKLOG_THRESHOLD) {
    const isHigh = overallProbationRatio > 0.4
    alerts.push(
      makeAlert(
        'probation_overload',
        isHigh ? 'high' : 'medium',
        '公司试用期人员积压',
        `当前试用期 ${probationEmployees.length} 人，占在职总人数 ${(overallProbationRatio * 100).toFixed(1)}%，建议加快转正评估`,
        { data: { count: probationEmployees.length, ratio: overallProbationRatio } }
      )
    )
  }

  const deptProbationMap = new Map<string, { probation: number; active: number; deptName: string }>()
  for (const e of employees) {
    if (e.status === '离职') continue
    const key = e.departmentCode
    if (!deptProbationMap.has(key)) {
      deptProbationMap.set(key, { probation: 0, active: 0, deptName: e.department })
    }
    const bucket = deptProbationMap.get(key)!
    bucket.active++
    if (e.status === '试用期') bucket.probation++
  }

  for (const [, info] of deptProbationMap) {
    const ratio = info.active > 0 ? info.probation / info.active : 0
    if (ratio >= PROBATION_BACKLOG_THRESHOLD && info.active >= 5) {
      const isHigh = ratio > 0.4
      alerts.push(
        makeAlert(
          'probation_overload',
          isHigh ? 'high' : 'low',
          `${info.deptName} 试用期积压`,
          `部门在职 ${info.active} 人，试用期 ${info.probation} 人，占比 ${(ratio * 100).toFixed(1)}%`,
          { relatedDeptName: info.deptName, data: { count: info.probation, ratio } }
        )
      )
    }
  }

  return alerts
}

export function analyzeHeadcountDrop(trendData: TrendData[]): AlertItem[] {
  const alerts: AlertItem[] = []
  if (trendData.length < 2) return alerts

  for (let i = 1; i < trendData.length; i++) {
    const prev = trendData[i - 1]
    const curr = trendData[i]
    const prevTotal = Math.max(1, prev.joined + 50)
    const change = curr.netGrowth / prevTotal
    if (change <= HEADCOUNT_DROP_THRESHOLD) {
      const isHigh = change < -0.25
      alerts.push(
        makeAlert(
          'dept_headcount_drop',
          isHigh ? 'high' : 'medium',
          `${curr.month} 人数骤降`,
          `相较于上月净变化 ${curr.netGrowth >= 0 ? '+' : ''}${curr.netGrowth}，降幅约 ${Math.abs(change * 100).toFixed(1)}%`,
          { relatedMonth: curr.month, data: { netGrowth: curr.netGrowth, change } }
        )
      )
    }
  }

  return alerts
}

export function analyzeAgeStructure(
  ageData: AgeDistribution[],
  levelDistributions: LevelDistribution[]
): AlertItem[] {
  const alerts: AlertItem[] = []
  const total = ageData.reduce((s, a) => s + a.count, 0)
  if (total === 0) return alerts

  const young = ageData.find(a => a.label === '25岁以下')?.count || 0
  const senior = ageData.find(a => a.label === '45岁以上')?.count || 0
  const youngRatio = young / total
  const seniorRatio = senior / total

  if (youngRatio >= AGE_IMBALANCE_THRESHOLD) {
    alerts.push(
      makeAlert(
        'age_structure_imbalance',
        youngRatio > 0.6 ? 'high' : 'medium',
        '公司年龄结构偏年轻化',
        `25岁以下员工占比 ${(youngRatio * 100).toFixed(1)}%，占比过高，经验梯队可能失衡`,
        { data: { youngRatio, seniorRatio } }
      )
    )
  }

  if (seniorRatio >= AGE_IMBALANCE_THRESHOLD) {
    alerts.push(
      makeAlert(
        'age_structure_imbalance',
        seniorRatio > 0.6 ? 'high' : 'medium',
        '公司年龄结构偏老龄化',
        `45岁以上员工占比 ${(seniorRatio * 100).toFixed(1)}%，占比过高，人才梯队可能断层`,
        { data: { youngRatio, seniorRatio } }
      )
    )
  }

  for (const ld of levelDistributions) {
    const deptTotal = Object.values(ld.levels).reduce((s, n) => s + n, 0)
    if (deptTotal < 8) continue
    // 简单通过部门职级是否集中在单一 level 检测失衡
    const values = Object.values(ld.levels)
    const maxLevel = Math.max(...values)
    const concentration = maxLevel / deptTotal
    if (concentration > 0.7) {
      alerts.push(
        makeAlert(
          'age_structure_imbalance',
          concentration > 0.85 ? 'medium' : 'low',
          `${ld.department} 职级分布失衡`,
          `部门单一职级占比达 ${(concentration * 100).toFixed(1)}%，职级结构过于集中`,
          { relatedDeptName: ld.department, data: { concentration, total: deptTotal } }
        )
      )
    }
  }

  return alerts
}

export function analyzeCityConcentration(cityData: CityDistribution[]): AlertItem[] {
  const alerts: AlertItem[] = []
  const total = cityData.reduce((s, c) => s + c.count, 0)
  if (total === 0) return alerts

  for (const city of cityData) {
    const ratio = city.count / total
    if (ratio > 0.35) {
      const isHigh = ratio > 0.5
      alerts.push(
        makeAlert(
          'city_concentration_risk',
          isHigh ? 'high' : 'low',
          `${city.city} 人员过度集中`,
          `${city.city} 有 ${city.count} 人，占公司总人数 ${(ratio * 100).toFixed(1)}%，区域集中度过高`,
          { relatedCity: city.city, data: { count: city.count, ratio } }
        )
      )
    }
  }

  return alerts
}

export interface AnalyzeContext {
  employees: Employee[]
  departments: Department[]
  trendData: TrendData[]
  turnoverRank: TurnoverDept[]
  ageData: AgeDistribution[]
  levelData: LevelDistribution[]
  cityData: CityDistribution[]
}

export function analyzeAllAlerts(ctx: AnalyzeContext): AlertItem[] {
  const all: AlertItem[] = []
  all.push(...analyzeMonthlyTurnover(ctx.trendData))
  all.push(...analyzeDeptTurnover(ctx.turnoverRank))
  all.push(...analyzeProbation(ctx.employees, ctx.departments))
  all.push(...analyzeHeadcountDrop(ctx.trendData))
  all.push(...analyzeAgeStructure(ctx.ageData, ctx.levelData))
  all.push(...analyzeCityConcentration(ctx.cityData))

  all.sort((a, b) => {
    const sevOrder = { high: 0, medium: 1, low: 2 } as const
    const sA = sevOrder[a.severity] ?? 3
    const sB = sevOrder[b.severity] ?? 3
    if (sA !== sB) return sA - sB
    return new Date(b.triggerTime).getTime() - new Date(a.triggerTime).getTime()
  })

  return all
}
