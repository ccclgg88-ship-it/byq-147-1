export interface Employee {
  id: string
  name: string
  department: string
  departmentCode: string
  position: string
  level: string
  age: number
  gender: '男' | '女'
  entryDate: string
  leaveDate: string | null
  status: '在职' | '试用期' | '离职'
  city: string
  companyYears: number
}

export interface Department {
  code: string
  name: string
  head: string
  parentCode: string | null
  children: Department[]
}

export interface KPIData {
  totalEmployees: number
  monthlyJoined: number
  monthlyLeft: number
  probationCount: number
  averageAge: number
  genderRatio: { male: number; female: number }
  lastUpdateTime: string
}

export interface TrendData {
  month: string
  joined: number
  left: number
  netGrowth: number
  isAbnormal: boolean
}

export interface SeniorityDistribution {
  label: string
  count: number
}

export interface AgeDistribution {
  label: string
  count: number
  percentage: number
}

export interface LevelDistribution {
  department: string
  levels: Record<string, number>
}

export interface TurnoverDept {
  department: string
  turnoverRate: number
  total: number
  left: number
}

export interface CityDistribution {
  city: string
  count: number
  employees: Employee[]
}

export type AlertSeverity = 'high' | 'medium' | 'low'

export type AlertType =
  | 'monthly_turnover_abnormal'
  | 'dept_turnover_high'
  | 'probation_overload'
  | 'dept_headcount_drop'
  | 'age_structure_imbalance'
  | 'city_concentration_risk'

export interface AlertItem {
  id: string
  type: AlertType
  severity: AlertSeverity
  title: string
  description: string
  relatedDeptCode?: string
  relatedDeptName?: string
  relatedCity?: string
  relatedMonth?: string
  triggerTime: string
  isRead: boolean
  data?: Record<string, any>
}
