import type { Employee, Department } from '@/types'

const departments: Department[] = [
  { code: 'D001', name: '技术研发中心', head: '张伟', parentCode: null, children: [
    { code: 'D001-01', name: '前端开发组', head: '李明', parentCode: 'D001', children: [] },
    { code: 'D001-02', name: '后端开发组', head: '王强', parentCode: 'D001', children: [] },
    { code: 'D001-03', name: '测试组', head: '赵琳', parentCode: 'D001', children: [] },
    { code: 'D001-04', name: '架构组', head: '陈浩', parentCode: 'D001', children: [] },
  ]},
  { code: 'D002', name: '产品设计部', head: '刘洋', parentCode: null, children: [
    { code: 'D002-01', name: '产品组', head: '孙婷', parentCode: 'D002', children: [] },
    { code: 'D002-02', name: 'UI设计组', head: '周芳', parentCode: 'D002', children: [] },
  ]},
  { code: 'D003', name: '市场营销部', head: '吴刚', parentCode: null, children: [
    { code: 'D003-01', name: '品牌推广组', head: '郑丽', parentCode: 'D003', children: [] },
    { code: 'D003-02', name: '渠道运营组', head: '马超', parentCode: 'D003', children: [] },
  ]},
  { code: 'D004', name: '人力资源部', head: '黄敏', parentCode: null, children: [
    { code: 'D004-01', name: '招聘组', head: '林洁', parentCode: 'D004', children: [] },
    { code: 'D004-02', name: '培训组', head: '何涛', parentCode: 'D004', children: [] },
  ]},
  { code: 'D005', name: '财务管理部', head: '徐静', parentCode: null, children: [] },
  { code: 'D006', name: '行政后勤部', head: '杨帆', parentCode: null, children: [] },
  { code: 'D007', name: '客户服务部', head: '朱磊', parentCode: null, children: [
    { code: 'D007-01', name: '售前咨询组', head: '谢颖', parentCode: 'D007', children: [] },
    { code: 'D007-02', name: '售后支持组', head: '邓辉', parentCode: 'D007', children: [] },
  ]},
  { code: 'D008', name: '数据智能部', head: '韩峰', parentCode: null, children: [
    { code: 'D008-01', name: '数据分析组', head: '曹雪', parentCode: 'D008', children: [] },
    { code: 'D008-02', name: 'AI算法组', head: '彭程', parentCode: 'D008', children: [] },
  ]},
]

const surnames = ['张','王','李','赵','刘','陈','杨','黄','周','吴','徐','孙','马','朱','胡','郭','林','何','高','罗','郑','梁','谢','宋','唐','许','韩','冯','邓','曹','彭','苏','蒋','蔡','贾','丁','魏','薛','叶','余','潘','杜','戴','夏','钟','汪','田','任','姜','范','方','石','姚','谭','廖','邹','熊','金','陆','郝','孔']
const givenNames = ['伟','芳','娜','敏','静','丽','强','磊','洋','勇','艳','杰','军','秀英','明','华','慧','建华','建国','建军','志强','志明','志伟','海燕','海涛','晓东','晓华','晓峰','小红','小军','雪梅','雪芳','佳明','佳伟','文博','文静','思远','思源','天宇','天翔','嘉诚','嘉欣','瑞阳','瑞雪','鑫鑫','浩然','浩宇','子涵','子轩','梓涵','梓轩','一诺','依诺','欣怡','欣悦','语桐','语汐','晨曦','晨阳']

const cities = ['北京','上海','广州','深圳','杭州','成都','武汉','南京','西安','重庆','苏州','天津','长沙','郑州','东莞','青岛','沈阳','大连','厦门','合肥','昆明','贵阳','济南','福州','哈尔滨','长春','太原','南昌','南宁','石家庄']
const levels = ['P1','P2','P3','P4','P5','P6','P7','M1','M2','M3']
const positions: Record<string, string[]> = {
  'D001': ['前端工程师','后端工程师','测试工程师','架构师','技术经理','DevOps工程师'],
  'D001-01': ['前端工程师','高级前端工程师','前端负责人'],
  'D001-02': ['后端工程师','高级后端工程师','后端负责人'],
  'D001-03': ['测试工程师','高级测试工程师','自动化测试工程师'],
  'D001-04': ['架构师','高级架构师','技术总监'],
  'D002': ['产品经理','产品总监','UI设计师','交互设计师'],
  'D002-01': ['产品经理','高级产品经理','产品总监'],
  'D002-02': ['UI设计师','高级UI设计师','交互设计师'],
  'D003': ['市场专员','品牌经理','渠道经理','运营经理'],
  'D003-01': ['品牌经理','市场专员','推广主管'],
  'D003-02': ['渠道经理','运营经理','渠道专员'],
  'D004': ['HR专员','招聘经理','培训经理','HRBP'],
  'D004-01': ['招聘专员','招聘经理','猎头顾问'],
  'D004-02': ['培训专员','培训经理','组织发展专员'],
  'D005': ['会计','财务分析师','财务经理','出纳'],
  'D006': ['行政专员','行政经理','后勤主管','前台'],
  'D007': ['客服专员','客服经理','售前顾问','售后工程师'],
  'D007-01': ['售前顾问','咨询顾问','售前经理'],
  'D007-02': ['售后工程师','客服专员','客服经理'],
  'D008': ['数据分析师','算法工程师','数据工程师','AI工程师'],
  'D008-01': ['数据分析师','高级数据分析师','数据产品经理'],
  'D008-02': ['算法工程师','AI工程师','机器学习工程师'],
}

const deptCodes = ['D001','D001-01','D001-02','D001-03','D001-04','D002','D002-01','D002-02','D003','D003-01','D003-02','D004','D004-01','D004-02','D005','D006','D007','D007-01','D007-02','D008','D008-01','D008-02']

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateEmployee(index: number): Employee {
  const deptCode = randomItem(deptCodes)
  const dept = findDepartment(departments, deptCode)
  const deptName = dept?.name || '未知部门'
  const posList = positions[deptCode] || ['通用岗位']
  const gender: '男' | '女' = Math.random() > 0.45 ? '男' : '女'
  const age = randomInt(22, 55)
  const levelIndex = Math.min(Math.floor(Math.random() * 7), levels.length - 1)
  const level = age > 35 ? levels[Math.min(levelIndex + 3, levels.length - 1)] : levels[levelIndex]

  const entryYear = randomInt(2018, 2026)
  const entryMonth = randomInt(1, 12)
  const entryDay = randomInt(1, 28)
  const entryDate = `${entryYear}-${String(entryMonth).padStart(2,'0')}-${String(entryDay).padStart(2,'0')}`

  const isLeft = Math.random() < 0.12
  let leaveDate: string | null = null
  let status: '在职' | '试用期' | '离职' = '在职'

  if (isLeft) {
    const leaveYear = entryYear + randomInt(0, 3)
    const leaveMonth = randomInt(1, 12)
    leaveDate = `${Math.min(leaveYear, 2026)}-${String(leaveMonth).padStart(2,'0')}-${String(randomInt(1,28)).padStart(2,'0')}`
    status = '离职'
  } else if (Math.random() < 0.08) {
    status = '试用期'
  }

  const now = new Date()
  const entry = new Date(entryDate)
  const companyYears = isLeft ? 0 : Math.max(0, Math.round((now.getTime() - entry.getTime()) / (365.25 * 24 * 3600 * 1000) * 10) / 10)

  return {
    id: `EMP${String(index + 1).padStart(5, '0')}`,
    name: `${randomItem(surnames)}${randomItem(givenNames)}`,
    department: deptName,
    departmentCode: deptCode,
    position: randomItem(posList),
    level,
    age,
    gender,
    entryDate,
    leaveDate,
    status,
    city: randomItem(cities),
    companyYears,
  }
}

function findDepartment(depts: Department[], code: string): Department | null {
  for (const d of depts) {
    if (d.code === code) return d
    const found = findDepartment(d.children, code)
    if (found) return found
  }
  return null
}

function generateEmployees(count: number = 860): Employee[] {
  const employees: Employee[] = []
  for (let i = 0; i < count; i++) {
    employees.push(generateEmployee(i))
  }
  return employees
}

let cachedEmployees: Employee[] | null = null

export function getEmployees(): Employee[] {
  if (!cachedEmployees) {
    cachedEmployees = generateEmployees()
  }
  return cachedEmployees
}

export function refreshEmployees(): Employee[] {
  const base = getEmployees()
  const variation = Math.floor(base.length * 0.03)
  const newEmployees = [...base]
  for (let i = 0; i < variation; i++) {
    const idx = randomInt(0, newEmployees.length - 1)
    newEmployees[idx] = generateEmployee(idx)
  }
  cachedEmployees = newEmployees
  return newEmployees
}

export function getDepartments(): Department[] {
  return departments
}

export function getParentDepartmentCode(code: string): string | null {
  for (const d of departments) {
    for (const c of d.children) {
      if (c.code === code) return d.code
    }
  }
  return null
}

export function getDepartmentName(code: string): string {
  const dept = findDepartment(departments, code)
  return dept?.name || '未知'
}

export function getDepartmentHead(code: string): string {
  const dept = findDepartment(departments, code)
  return dept?.head || '未知'
}
