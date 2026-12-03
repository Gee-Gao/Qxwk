// ============ 数据与状态 ============
const DEFAULTS = {
  companyName: '',           // 当前公司名称，归档时作为历史工作名称
  monthlySalary: 3000,       // 税前月薪（当前生效值，与调薪记录的最后一条保持同步）
  salaryHistory: [],         // 固定月薪的调薪记录：按生效日期保存薪资与缴费基数快照
  hourlySalaryHistory: [],   // 累计工时的调薪记录：与固定月薪完全隔离
  salaryMode: 'gross',       // 工资口径：gross 只统计税前 / net 统计税后到手 / compare 统计税后并并列展示税前对照
  socialBase: 0,             // 社保缴费基数，0 表示按税前月薪
  fundBase: 0,               // 公积金缴费基数，0 表示按税前月薪
  pensionRate: 8,            // 养老保险个人比例（%）
  medicalRate: 2,            // 医疗保险个人比例（%）
  unemploymentRate: 0.5,     // 失业保险个人比例（%）
  fundRate: 12,              // 住房公积金个人比例（%）
  medicalExtra: 0,           // 大额医疗互助个人固定金额（元/月），部分城市按「医疗 2% + 3 元」缴纳
  workDaysPerMonth: 22,
  hireDate: '',           // 入职日期，用于生命消耗大盘 + 自动计算转正日期
  probationMonths: 3,     // 试用期月数，留空/0 表示无试用期
  regularDate: '',        // 转正日期（兼容旧数据：仅入职日期+试用期未设置时使用），留空表示无试用期
  probationRatio: 80,     // 试用期薪资比例（%），按正式期月薪折算
  workDayMode: 'double',
  customWorkMonth: '',     // 自定义日历生效的月份（YYYY-MM）
  customWorkDates: [],     // 该月上班的具体日期（YYYY-MM-DD），空表示未选择，按双休计算
  customWorkCalendars: {}, // 各月自定义上班日期：{ 'YYYY-MM': ['YYYY-MM-DD', ...] }，用于回看上月的实际工作日
  customWorkdayPromptMonth: '', // 最近一次自动弹窗的月份（YYYY-MM），用于每月只弹一次
  bigSmallWeekStart: '',  // 大小周基准周的周一日期，与 bigSmallWeekType 一起确定每周类型
  bigSmallWeekType: 'big', // 基准周类型：big 双休周（大周）/ small 单休周（小周）
  workedDaysDecimals: 0, // 已工作天数小数位：0 今天按整天计 / 1、2 今天按已工作时长折算并保留对应位数
  startTime: '09:00',
  endTime: '18:00',
  lunchStart: '12:00',
  lunchEnd: '13:00',
  shiftRotationEnabled: false, // 是否按周期轮换班次（如白班 / 夜班交替）
  shiftRotationStart: '',      // 轮换起始日（第一段班次的第一天）
  shiftRotationSegments: [     // 轮换班次：按顺序循环，days 为连续天数，名称按序号自动生成
    { name: '班次1', days: 7, startTime: '08:00', endTime: '20:00', lunchStart: '12:00', lunchEnd: '13:00' },
    { name: '班次2', days: 7, startTime: '20:00', endTime: '08:00', lunchStart: '00:00', lunchEnd: '01:00' }
  ],
  commuteMinutes: 0,      // 每日通勤合计（分钟，往返）；纳入时薪时按往返各半拆分
  commuteInputMode: 'total', // 通勤计时方式：total 一天合计自动÷2 / split 往返分开填
  commuteMorning: 0,      // 早通勤（去程，分钟），仅 split 模式使用
  commuteEvening: 0,      // 晚通勤（返程，分钟），仅 split 模式使用
  commuteInHourly: false, // 通勤时间是否纳入时薪折算
  overtimeSettle: 'money', // 加班结算方式：money 给钱 / leave 调休（已休的调休记录在请假页）
  overtimeSync: false,     // 加班金额是否计入计时页（仅给钱模式有效）
  overtimePanelShow: 'auto', // 计时页加班费卡片展示：auto 无数据不展示 / always 始终展示 / off 隐藏
  tieredRateTiers: [        // 累计工时模式下的阶梯门槛（累计工时）与对应倍率，门槛以下按 1 倍
    { hours: 168, rate: 1.5 },
    { hours: 252, rate: 2 }
  ],
  calcMode: 'monthly',      // 计算方式：monthly 固定月薪 / hourly 累计工时（按时薪计薪，工时每月重置）
  hourlyRate: 0,            // 累计工时模式下的税前时薪（元/小时）
  foreignEnabled: false,   // 计时页是否附加展示外币换算
  foreignCurrency: 'USD'   // 外币换算币种代码
};

// 专项附加扣除分项（元/月），key 同时用作设置页输入框 id
const SPECIAL_ITEMS = [
  { key: 'specialChild',     label: '子女教育' },
  { key: 'specialBaby',      label: '3岁以下婴幼儿照护' },
  { key: 'specialEducation', label: '继续教育' },
  { key: 'specialLoan',      label: '住房贷款利息' },
  { key: 'specialRent',      label: '住房租金' },
  { key: 'specialElder',     label: '赡养老人' }
];
SPECIAL_ITEMS.forEach(it => { DEFAULTS[it.key] = 0; });

const QUOTES = [
  '下班不是奖励，是应得。',
  '摸鱼不是偷懒，是拿回属于你的时间。',
  '你卖的不是时间，是生命。',
  '上班如上坟，下班如出狱。',
  '工资到账的那天，是一月中最快乐的一天。',
  '不是工作需要你，是你需要工资。',
  '打工人的快乐，就是发工资和下班。',
  '每一分钟的摸鱼，都是对资本的微小胜利。',
  '上班痛苦没有关系，下班快乐就好。',
  '你的时间很贵，别浪费在不值得的事情上。'
];

let settings = {};
let devices = [];
const MAX_DEVICES = 10;
let paidLeaveSessions = [];
let calcMode = 'slack'; // 反向计算器模式：slack 摸鱼白拿 / goal 熬班换钱
let paidLeaveActive = false;
let paidLeaveStart = null;
let overtimeRecords = [];  // 加班记录
let overtimeUnit = 'hour'; // 录入时长单位：hour 小时 / day 天
let overtimeRateMode = '1.5'; // 录入倍率档位：'1.5' | '2' | '3' | 'custom'
let overtimeJobId = 'main'; // 加班记在哪份工作：main 主业 / 副业 id
let ledgerRecords = [];       // 记账记录
let ledgerCategories = [];    // 自定义记账项目
let ledgerMonth = '';         // 记账/统计页当前月份（YYYY-MM）
let ledgerViewDate = '';      // 记账页当前选中的日期（YYYY-MM-DD）
let ledgerStatsScope = 'month'; // 图表统计范围：month 月度 / year 年度累计
let lifeScope = 'current';      // 生命消耗大盘口径：current 仅当前工作 / all 累计全部工作
let ledgerPickerYear = 0;     // 月份快速选择弹窗当前显示的年份
let ledgerDate = '';          // 当前正在记账的日期（YYYY-MM-DD）
let ledgerEditingId = null;   // 为空表示新增，否则为正在修改的记录编号
let ledgerSelectedCategory = '';
let ledgerCustomIcon = '🏷️';
let ledgerPricingMode = 'normal';   // 手动记账计费方式：normal / metro / bus
let ledgerManualRuleId = '';        // 手动地铁记录选中的城市规则
let ledgerManualCityId = '';        // 手动公交记录选中的城市
let cityPickerTarget = 'recurring'; // 城市选择器回填目标：recurring / ledger
let ledgerRecurring = [];           // 周期支出模板
let recurringEditingId = null;      // 正在编辑的周期模板 id，空表示新增
let recurringDraft = null;          // 周期模板表单草稿
let cityPickerFor = 'metro';        // 城市选择器用途：metro 地铁规则 / bus 公交折扣
let ledgerPricingRules = [];        // 预置城市折扣规则（只读）
const LEDGER_RECURRING_KEY = 'qianxwk_ledger_recurring';
const LEDGER_TRANSIT_KEY = 'qianxwk_ledger_transit'; // 手动记账上次使用的交通计费方式与城市

// ============ 请假 ============
// 请假记录与加班独立存储：「调休」只作为请假类型之一，不抵扣加班换来的调休时长
let leaveRecords = [];        // { id, date, kind, amount, unit, paid, ts }
let leaveRecordMonth = '';    // 请假页当前查看的月份（YYYY-MM）
let leaveKind = 'personal';   // 录入的请假类型
let leaveRecUnit = 'hour';    // 录入时长单位：hour 小时 / day 天
let leaveRecPaid = false;     // 是否带薪
let leaveSkipCommute = true;  // 新增请假时是否跳过当天的自动通勤记账（默认开启）
const LEAVE_RECORD_KEY = 'qianxwk_leave_records';
const LEAVE_KINDS = {
  personal:     { label: '事假', paid: false },
  comp:         { label: '调休', paid: true },
  annual:       { label: '年假', paid: true },
  sick:         { label: '病假', paid: true },
  marriage:     { label: '婚假', paid: true },
  maternity:    { label: '产假', paid: true },
  paternity:    { label: '陪产假', paid: true },
  bereavement:  { label: '丧假', paid: true },
  parental:     { label: '育儿假', paid: true },
  injury:       { label: '工伤假', paid: true },
  other:        { label: '其他', paid: true }
};
// 各请假类型的默认计薪比例（%）：无薪假不扣，带薪假按类型比例折算
const DEFAULT_LEAVE_RATIOS = {
  personal: 100,
  sick: 80,
  annual: 100,
  comp: 100,
  marriage: 100,
  maternity: 100,
  paternity: 100,
  bereavement: 100,
  parental: 100,
  injury: 100,
  other: 100
};

// ============ 历史工作 ============
// 历史工作保存与当前工作完全一致的工作参数快照；
// 工资口径、外币、已工作天数小数位等属于全局展示偏好，不随某一段工作单独保存
const JOB_HISTORY_KEY = 'qianxwk_job_history';
const JOB_FIELDS = [
  'monthlySalary', 'salaryHistory', 'hourlySalaryHistory', 'allowances',
  'socialBase', 'fundBase', 'pensionRate', 'medicalRate', 'unemploymentRate', 'fundRate', 'medicalExtra',
  'specialChild', 'specialBaby', 'specialEducation', 'specialLoan', 'specialRent', 'specialElder',
  'hireDate', 'probationMonths', 'regularDate', 'probationRatio',
  'workDayMode', 'workDaysPerMonth', 'customWorkMonth', 'customWorkDates', 'customWorkCalendars',
  'bigSmallWeekStart', 'bigSmallWeekType',
  'startTime', 'endTime', 'lunchStart', 'lunchEnd',
  'shiftRotationEnabled', 'shiftRotationStart', 'shiftRotationSegments',
  'commuteMinutes', 'commuteInputMode', 'commuteMorning', 'commuteEvening', 'commuteInHourly',
  'calcMode', 'hourlyRate', 'tieredRateTiers'
];
let jobHistory = [];      // 历史工作列表（每项含 name / endDate / id + 工作参数快照）
let jobModalDraft = null; // 历史工作弹窗中正在编辑的草稿
let jobModalIsNew = false; // 当前弹窗是否为新增

// ============ 副业（与主业并行） ============
// 副业只按到手时薪累加，不参与个税、社保、调薪与历史统计
const SIDE_JOB_KEY = 'qianxwk_side_jobs';
const SIDE_JOB_DEFAULTS = {
  startTime: '19:00',
  endTime: '22:00',
  workDayMode: 'double',
  workdays: [1, 2, 3, 4, 5],
  bigSmallWeekType: 'big'
};
let sideJobs = [];             // 副业列表：{ id, name, startDate, hourlyRate, workDayMode, workdays, bigSmallWeekType, bigSmallWeekStart, startTime, endTime }
let sideJobDraftWorkdays = [];   // 自定义休息制度下未使用日历时的兜底星期（0=周日）
let sideJobDraftCalendars = {};  // 副业草稿的自定义上班日历：{ 'YYYY-MM': ['YYYY-MM-DD', ...] }
let sideJobDraftWorkMode = 'double';   // 副业休息制度：double / single / bigsmall / custom
let sideJobDraftBigSmallType = 'big';  // 大小周基准周类型：big 双休周 / small 单休周
let activeJobEditor = 'main';    // 参数区当前展示：main 主工作 / side 副业
let activeSideJobId = '';        // 副业参数区正在编辑的副业 id，空表示新增

// ============ 每月补贴 ============
// 补贴按月录入，作为税前收入计入应发工资，并参与个税测算
const ALLOWANCE_KEY = 'qianxwk_allowances';
let allowances = [];             // { id, month: 'YYYY-MM', name, amount, taxable, repeat, endMonth }
let allowanceMonth = currentMonthKey(); // 补贴录入当前查看的月份
let allowanceTaxableDraft = true;       // 新增补贴是否计税，默认计税
let allowanceRepeatDraft = true;        // 新增补贴是否从下月起每月同步，默认同步
let jobAllowanceMonth = currentMonthKey(); // 历史工作补贴当前查看的月份
let jobAllowanceTaxableDraft = true;       // 历史工作新增补贴是否计税
let jobAllowanceRepeatDraft = true;        // 历史工作新增补贴是否同步下月
let monthPickerTarget = 'ledger';       // 月份快速选择回填目标：ledger / allowance / jobAllowance / leave

// ============ 持久化 ============
function load() {
  let hadStoredSettings = false;
  try {
    hadStoredSettings = !!localStorage.getItem('qianxwk_settings');
    settings = JSON.parse(localStorage.getItem('qianxwk_settings')) || {...DEFAULTS};
    devices = JSON.parse(localStorage.getItem('qianxwk_devices')) || [];
    paidLeaveSessions = JSON.parse(localStorage.getItem('qianxwk_leave')) || [];
    overtimeRecords = JSON.parse(localStorage.getItem('qianxwk_overtime')) || [];
    ledgerRecords = JSON.parse(localStorage.getItem('qianxwk_ledger_records')) || [];
    ledgerCategories = JSON.parse(localStorage.getItem('qianxwk_ledger_categories')) || [];
    ledgerRecurring = JSON.parse(localStorage.getItem(LEDGER_RECURRING_KEY)) || [];
    jobHistory = JSON.parse(localStorage.getItem(JOB_HISTORY_KEY)) || [];
    sideJobs = JSON.parse(localStorage.getItem(SIDE_JOB_KEY)) || [];
    allowances = JSON.parse(localStorage.getItem(ALLOWANCE_KEY)) || [];
    leaveRecords = JSON.parse(localStorage.getItem(LEAVE_RECORD_KEY)) || [];
  } catch(e) {
    settings = {...DEFAULTS};
    devices = [];
    paidLeaveSessions = [];
    overtimeRecords = [];
    ledgerRecords = [];
    ledgerCategories = [];
    ledgerRecurring = [];
    jobHistory = [];
    sideJobs = [];
    allowances = [];
    leaveRecords = [];
  }
  if (!Array.isArray(ledgerRecords)) ledgerRecords = [];
  if (!Array.isArray(leaveRecords)) leaveRecords = [];
  if (!Array.isArray(ledgerCategories)) ledgerCategories = [];
  if (!Array.isArray(ledgerRecurring)) ledgerRecurring = [];
  ledgerPricingRules = clonePricingPresets();
  normalizeLedgerRecurring();
  if (!Array.isArray(jobHistory)) jobHistory = [];
  if (!Array.isArray(sideJobs)) sideJobs = [];
  normalizeJobHistory();
  normalizeSideJobs();
  allowances = normalizeAllowances(allowances);
  // 旧历史工作没有独立补贴字段时，把全局补贴按工作时段迁入，保持升级前后的统计一致
  migrateHistoryAllowances();
  // 兼容旧版「整天/小数」开关：小数 -> 1 位，其余（整天/未设置）-> 0 位
  if (settings.workedDaysDecimals === undefined) {
    settings.workedDaysDecimals = settings.workedDaysMode === 'decimal' ? 1 : 0;
  }
  for (const k in DEFAULTS) {
    if (settings[k] === undefined || settings[k] === '') settings[k] = DEFAULTS[k];
  }
  // 主业入职日期不允许为空：缺失时按今天补齐
  if (!settings.hireDate) settings.hireDate = fmtDateKey(new Date());
  // 自定义日历：月份非法或与日期不匹配时按「未选择」处理
  if (!/^\d{4}-\d{2}$/.test(settings.customWorkMonth || '')) settings.customWorkMonth = '';
  if (!Array.isArray(settings.customWorkDates)) settings.customWorkDates = [];
  // 工时阶梯倍率：历史数据没有该字段时补默认档位
  if (!Array.isArray(settings.tieredRateTiers)) {
    settings.tieredRateTiers = DEFAULTS.tieredRateTiers.map(t => ({ ...t }));
  }
  if (settings.calcMode !== 'hourly') settings.calcMode = 'monthly';
  // 旧版独立开关已由「计算方式」取代，清理残留字段
  delete settings.tieredRateEnabled;
  delete settings.tieredRateStart;
  if (!settings.customWorkMonth) {
    settings.customWorkDates = [];
  } else {
    settings.customWorkDates = [...new Set(settings.customWorkDates
      .filter(k => typeof k === 'string' && k.slice(0, 7) === settings.customWorkMonth))].sort();
  }
  // 自定义日历按月留存：旧版单月数据迁移进按月表，便于回看上月的实际工作日
  migrateCustomCalendar(settings);
  normalizeShiftRotation(settings);
  // 调薪记录：已保存过参数的老数据按入职日期补一条初始记录，
  // 首次使用保持为空，等填写薪资时再生成，避免把默认月薪当成历史
  normalizeSalaryHistory(settings);
  if (hadStoredSettings && settings.salaryConfigured !== false) {
    seedSalaryHistory(settings);
    settings.salaryConfigured = true;
  } else if (!hadStoredSettings) {
    // 首次使用还没填过薪资，先不生成记录，避免刷新后把默认值固化成历史
    settings.salaryConfigured = false;
  }
}

// ---------- 工作经历：快照与时间轴 ----------
function newJobId() {
  return 'job_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

// 从当前工作或任意工作对象中提取工作参数快照
function snapshotJob(source) {
  const src = source || settings;
  const job = {};
  JOB_FIELDS.forEach(k => {
    // 数组 / 对象字段整体复制，避免快照与当前工作互相影响
    job[k] = (src[k] && typeof src[k] === 'object') ? JSON.parse(JSON.stringify(src[k])) : src[k];
  });
  return job;
}

// 规范化「月份 -> 上班日期」表：过滤非法月份与不属于该月的日期
function normalizeCustomCalendars(map) {
  const out = {};
  if (!map || typeof map !== 'object' || Array.isArray(map)) return out;
  Object.keys(map).forEach(mk => {
    if (!/^\d{4}-\d{2}$/.test(mk)) return;
    const list = Array.isArray(map[mk]) ? map[mk] : [];
    const dates = [...new Set(list.filter(k => typeof k === 'string' && k.slice(0, 7) === mk))].sort();
    if (dates.length) out[mk] = dates;
  });
  return out;
}

// 兼容旧版单月自定义日历：把 customWorkMonth / customWorkDates 补进按月表
function migrateCustomCalendar(job) {
  job.customWorkCalendars = normalizeCustomCalendars(job.customWorkCalendars);
  if (job.customWorkMonth && Array.isArray(job.customWorkDates) && job.customWorkDates.length
    && !job.customWorkCalendars[job.customWorkMonth]) {
    job.customWorkCalendars[job.customWorkMonth] = [...job.customWorkDates];
  }
  return job;
}

// 「HH:MM」格式校验
function isClockKey(v) {
  return /^\d{1,2}:\d{2}$/.test(String(v || ''));
}

// 班次轮换：补齐默认班次、裁剪非法天数与时间，起始日非法时按未设置处理
function normalizeShiftRotation(job) {
  const list = Array.isArray(job.shiftRotationSegments) ? job.shiftRotationSegments : [];
  const segments = list
    .filter(s => s && typeof s === 'object')
    .map((s, i) => ({
      name: `班次${i + 1}`,
      days: Math.min(31, Math.max(0, parseInt(s.days, 10) || 0)),
      startTime: isClockKey(s.startTime) ? s.startTime : DEFAULTS.startTime,
      endTime: isClockKey(s.endTime) ? s.endTime : DEFAULTS.endTime,
      lunchStart: isClockKey(s.lunchStart) ? s.lunchStart : DEFAULTS.lunchStart,
      lunchEnd: isClockKey(s.lunchEnd) ? s.lunchEnd : DEFAULTS.lunchEnd
    }));
  job.shiftRotationSegments = segments.length
    ? segments
    : DEFAULTS.shiftRotationSegments.map(s => ({ ...s }));
  job.shiftRotationEnabled = !!job.shiftRotationEnabled;
  const rotationStart = parseDateKey(job.shiftRotationStart || '');
  job.shiftRotationStart = rotationStart ? fmtDateKey(rotationStart) : '';
  return job;
}

// 兼容旧数据：补齐缺失字段、标准化字段类型
function normalizeJobHistory() {
  jobHistory = jobHistory
    .filter(o => o && typeof o === 'object')
    .map(o => {
      const job = normalizeShiftRotation(migrateCustomCalendar(snapshotJob({ ...DEFAULTS, ...o })));
      job.id = typeof o.id === 'string' && o.id ? o.id : newJobId();
      job.name = typeof o.name === 'string' ? o.name : '';
      job.endDate = typeof o.endDate === 'string' ? o.endDate : '';
      if (!Array.isArray(job.customWorkDates)) job.customWorkDates = [];
      // 已有独立补贴的历史工作做一次规范化；缺失的留到全局补贴迁移时再补
      if (Array.isArray(job.allowances)) job.allowances = normalizeAllowances(job.allowances);
      // 历史工作都已是既定经历，没有调薪记录时按入职日期补一条初始记录
      seedSalaryHistory(job);
      return job;
    });
}

function saveJobHistory() {
  try { localStorage.setItem(JOB_HISTORY_KEY, JSON.stringify(jobHistory)); } catch (e) { /* 写入失败不影响使用 */ }
}

// ---------- 副业 ----------
function newSideJobId() {
  return 'side_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

// 副业数据规范化：过滤非法日期、补齐时间默认值
function normalizeSideJobs() {
  sideJobs = sideJobs
    .filter(o => o && typeof o === 'object')
    .map(o => {
      const days = Array.isArray(o.workdays)
        ? [...new Set(o.workdays.map(d => parseInt(d, 10)).filter(d => d >= 0 && d <= 6))]
        : [];
      // 旧数据没有休息制度时按自定义处理，保留原有星期选择
      const mode = ['double', 'single', 'bigsmall', 'custom'].includes(o.workDayMode)
        ? o.workDayMode
        : 'custom';
      let workdays = days;
      if (mode === 'double') workdays = [1, 2, 3, 4, 5];
      else if (mode === 'single') workdays = [1, 2, 3, 4, 5, 6];
      else if (!workdays.length) workdays = [...SIDE_JOB_DEFAULTS.workdays];
      const bsStart = parseDateKey(o.bigSmallWeekStart || '');
      // 自定义日历按月留存：过滤非法月份与日期，只保留当月记录
      const calendars = {};
      if (o.customWorkCalendars && typeof o.customWorkCalendars === 'object') {
        Object.keys(o.customWorkCalendars).forEach(mk => {
          if (!/^\d{4}-\d{2}$/.test(mk)) return;
          const list = Array.isArray(o.customWorkCalendars[mk]) ? o.customWorkCalendars[mk] : [];
          const valid = [...new Set(list.filter(k => typeof k === 'string' && k.slice(0, 7) === mk))].sort();
          if (valid.length) calendars[mk] = valid;
        });
      }
      return {
        id: typeof o.id === 'string' && o.id ? o.id : newSideJobId(),
        name: typeof o.name === 'string' ? o.name : '',
        // 开始日期不允许为空：早于这天的班次与收益不计，缺失时按今天补齐
        startDate: parseDateKey(o.startDate || '') ? o.startDate : fmtDateKey(new Date()),
        hourlyRate: Math.max(0, parseFloat(o.hourlyRate) || 0),
        workDayMode: mode,
        workdays: workdays.slice().sort((a, b) => a - b),
        customWorkCalendars: calendars,
        bigSmallWeekType: o.bigSmallWeekType === 'small' ? 'small' : 'big',
        bigSmallWeekStart: bsStart ? fmtDateKey(bsStart) : '',
        startTime: isClockKey(o.startTime) ? o.startTime : SIDE_JOB_DEFAULTS.startTime,
        endTime: isClockKey(o.endTime) ? o.endTime : SIDE_JOB_DEFAULTS.endTime,
        // 通勤时长按副业保存，计时方式与开关统一来自设置页
        commuteMinutes: Math.max(0, parseFloat(o.commuteMinutes) || 0),
        commuteMorning: Math.max(0, parseFloat(o.commuteMorning) || 0),
        commuteEvening: Math.max(0, parseFloat(o.commuteEvening) || 0)
      };
    });
}

function saveSideJobs() {
  try { localStorage.setItem(SIDE_JOB_KEY, JSON.stringify(sideJobs)); } catch (e) { /* 写入失败不影响使用 */ }
}

// 某段工作的薪资摘要：累计工时展示时薪，固定月薪展示月薪
function jobSalarySummary(job, refDate) {
  const rec = salaryRecordAt(job, refDate || new Date());
  return rec.calcMode === 'hourly'
    ? `税前时薪 ¥${(parseFloat(rec.hourlyRate) || 0).toFixed(2)}/时`
    : `税前月薪 ¥${Math.round(parseFloat(rec.monthlySalary) || 0).toLocaleString()}`;
}

function mainJobShiftSummary(job) {
  if (job.shiftRotationEnabled) return '班次轮换';
  return `${job.startTime || DEFAULTS.startTime}–${job.endTime || DEFAULTS.endTime}`;
}

// 副业休息制度文案：双休 / 单休 / 大小周 / 自定义日历
function sideJobWorkModeLabel(job) {
  if (job.workDayMode === 'double') return '双休';
  if (job.workDayMode === 'single') return '单休';
  if (job.workDayMode === 'bigsmall') return '大小周';
  return '自定义日历';
}

function sideJobMeta(job) {
  const rate = (parseFloat(job.hourlyRate) || 0).toFixed(2);
  const commute = sideJobCommute(job).total;
  return `副业 · 到手 ¥${rate}/时 · ${sideJobWorkModeLabel(job)} ${job.startTime}–${job.endTime}`
    + ` · 自 ${formatDateSlash(job.startDate)}`
    + (commute > 0 ? ` · 通勤 ${commute} 分钟` : '');
}

// 某段工作的转正日期：优先由入职日期 + 试用期月数计算
function getRegularDateOf(job) {
  const cfg = job || settings;
  const hire = cfg.hireDate || '';
  if (hire) {
    const months = parseFloat(cfg.probationMonths);
    if (!isNaN(months) && months > 0) return addMonths(hire, months);
    return '';
  }
  return cfg.regularDate || '';
}

function jobKeyOf(job) {
  return job === settings ? 'current' : (job && job.id) || 'job';
}

// ============ 调薪记录 ============
// 固定月薪与累计工时各自维护一套调薪记录，互不影响：
// 切换计算方式后只读写对应模式的记录，历史月份按该模式的记录计算
let salaryRecordCtx = null; // 调薪弹窗上下文：{ target: 'settings' | 'job', id }
let salaryInputTouched = false; // 首次配置时，只有真正改过薪资输入框才生成初始记录

function newSalaryRecordId() {
  return 'sal_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

function salaryHistoryFieldOf(mode) {
  return mode === 'hourly' ? 'hourlySalaryHistory' : 'salaryHistory';
}

function sortSalaryRecords(list) {
  return list.sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
}

// 规范化两套调薪记录：旧版单列表按记录自带的 calcMode 拆分，
// 各自过滤非法项、按生效日期升序、同一天只保留最后一条
function normalizeSalaryHistory(job) {
  const monthly = new Map();
  const hourly = new Map();
  const absorb = (r, forcedMode) => {
    if (!r || typeof r !== 'object') return;
    const date = parseDateKey(r.effectiveDate);
    if (!date) return;
    const key = fmtDateKey(date);
    const mode = forcedMode || (r.calcMode === 'hourly' ? 'hourly' : 'monthly');
    const rec = {
      id: typeof r.id === 'string' && r.id ? r.id : newSalaryRecordId(),
      effectiveDate: key,
      calcMode: mode,
      monthlySalary: Math.max(0, parseFloat(r.monthlySalary) || 0),
      hourlyRate: Math.max(0, parseFloat(r.hourlyRate) || 0),
      socialBase: Math.max(0, parseFloat(r.socialBase) || 0),
      fundBase: Math.max(0, parseFloat(r.fundBase) || 0)
    };
    (mode === 'hourly' ? hourly : monthly).set(key, rec);
  };
  (Array.isArray(job.salaryHistory) ? job.salaryHistory : []).forEach(r => absorb(r));
  (Array.isArray(job.hourlySalaryHistory) ? job.hourlySalaryHistory : []).forEach(r => absorb(r, 'hourly'));
  job.salaryHistory = sortSalaryRecords([...monthly.values()]);
  job.hourlySalaryHistory = sortSalaryRecords([...hourly.values()]);
  return job.salaryHistory;
}

// 当前计算方式对应的记录列表：固定月薪 / 累计工时互不混用
function salaryRecordsOf(job) {
  const cfg = job || settings;
  const field = salaryHistoryFieldOf(cfg.calcMode === 'hourly' ? 'hourly' : 'monthly');
  return Array.isArray(cfg[field]) ? cfg[field] : [];
}

// 指定模式的记录列表，用于同步另一套薪资字段
function salaryRecordsForMode(job, mode) {
  const cfg = job || settings;
  const field = salaryHistoryFieldOf(mode === 'hourly' ? 'hourly' : 'monthly');
  return Array.isArray(cfg[field]) ? cfg[field] : [];
}

// 指定列表中生效日期不晚于该天的最后一条
function salaryRecordInListAt(list, dateKey) {
  let picked = null;
  (Array.isArray(list) ? list : []).forEach(r => {
    if (r.effectiveDate <= dateKey) picked = r;
  });
  return picked;
}

// 用当前字段生成一条临时记录：没有调薪记录时用于兜底，不写入存储
function transientSalaryRecord(job) {
  const cfg = job || settings;
  return {
    id: '',
    effectiveDate: cfg.hireDate || fmtDateKey(new Date()),
    calcMode: cfg.calcMode === 'hourly' ? 'hourly' : 'monthly',
    monthlySalary: Math.max(0, parseFloat(cfg.monthlySalary) || 0),
    hourlyRate: Math.max(0, parseFloat(cfg.hourlyRate) || 0),
    socialBase: Math.max(0, parseFloat(cfg.socialBase) || 0),
    fundBase: Math.max(0, parseFloat(cfg.fundBase) || 0)
  };
}

// 老数据迁移：当前计算方式下没有记录时，按入职日期（未填则今天）补一条初始记录，
// 另一套模式的记录保持为空，切换后各自独立维护
function seedSalaryHistory(job) {
  normalizeSalaryHistory(job);
  const mode = job.calcMode === 'hourly' ? 'hourly' : 'monthly';
  const field = salaryHistoryFieldOf(mode);
  if (!job[field].length) {
    const rec = transientSalaryRecord(job);
    const amount = mode === 'hourly' ? rec.hourlyRate : rec.monthlySalary;
    // 没填薪资（如未设置时薪）时不生成空记录，等真正输入后再补
    if (!(amount > 0)) return job[field];
    rec.id = newSalaryRecordId();
    rec.calcMode = mode;
    if (mode === 'hourly') rec.monthlySalary = 0;
    else rec.hourlyRate = 0;
    job[field] = [rec];
  }
  return job[field];
}

// 指定日期适用的调薪记录：取生效日期不晚于该天的最后一条；
// 早于全部记录时回落到当前字段，避免未来生效的调薪提前影响今天
function salaryRecordAt(job, date) {
  const cfg = job || settings;
  const d = date instanceof Date ? date : parseDateKey(date);
  const key = fmtDateKey(d || new Date());
  return salaryRecordInListAt(salaryRecordsOf(cfg), key) || transientSalaryRecord(cfg);
}

// 指定日期适用的薪资与缴费基数
function payConfigAt(job, date) {
  const rec = salaryRecordAt(job, date);
  return {
    calcMode: rec.calcMode,
    monthlySalary: rec.monthlySalary,
    hourlyRate: rec.hourlyRate,
    socialBase: rec.socialBase,
    fundBase: rec.fundBase
  };
}

// 单条记录对应的整月工资：固定月薪取月薪，累计工时按时薪 × 日均工时 × 月工作日
function monthlyGrossOfRecord(job, rec) {
  const cfg = job || settings;
  if (!rec) return 0;
  if (rec.calcMode === 'hourly') {
    const workDays = Math.max(1, parseFloat(cfg.workDaysPerMonth) || DEFAULTS.workDaysPerMonth);
    return Math.max(0, rec.hourlyRate) * getAvgDailyHours(cfg) * workDays;
  }
  return Math.max(0, rec.monthlySalary);
}

// 某月名义月工资：月内调薪时按实际工作日拆分，月初生效直接归入当月；
// 与转正当月一样按 21.75 天折算，并以月末生效薪资封顶
function monthBasePayOf(job, year, month) {
  const cfg = job || settings;
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const startRec = salaryRecordAt(cfg, monthStart);
  const endRec = salaryRecordAt(cfg, monthEnd);
  const changed = salaryRecordsOf(cfg).some(r => {
    const d = parseDateKey(r.effectiveDate);
    return d && d > monthStart && d <= monthEnd;
  });
  if (!changed) return monthlyGrossOfRecord(cfg, startRec);
  if (endRec.calcMode === 'hourly') {
    const avgHours = getAvgDailyHours(cfg);
    let sum = 0;
    for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
      if (!isWorkdayByConfig(d, cfg) || !jobCoversDate(cfg, d)) continue;
      sum += Math.max(0, salaryRecordAt(cfg, d).hourlyRate) * avgHours;
    }
    return sum;
  }
  let sum = 0;
  for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
    if (!isWorkdayByConfig(d, cfg) || !jobCoversDate(cfg, d)) continue;
    sum += Math.max(0, salaryRecordAt(cfg, d).monthlySalary) / STANDARD_MONTH_DAYS;
  }
  return Math.min(monthlyGrossOfRecord(cfg, endRec), sum);
}

// 两套薪资字段分别同步为「今天生效」的记录；缴费基数取当前计算方式的记录，
// 保证切换固定月薪 / 累计工时后互不串数据
function syncCurrentSalaryFields(job) {
  const cfg = job || settings;
  normalizeSalaryHistory(cfg);
  const todayKey = fmtDateKey(new Date());
  const monthly = salaryRecordInListAt(cfg.salaryHistory, todayKey);
  if (monthly) cfg.monthlySalary = monthly.monthlySalary;
  const hourly = salaryRecordInListAt(cfg.hourlySalaryHistory, todayKey);
  if (hourly) cfg.hourlyRate = hourly.hourlyRate;
  const active = salaryRecordAt(cfg, todayKey);
  cfg.socialBase = active.socialBase;
  cfg.fundBase = active.fundBase;
}

// 单条记录时把生效日期对齐到入职日期，修正首次配置顺序不同导致日期不准
function alignSingleSalaryRecord(job) {
  const list = salaryRecordsOf(job);
  if (list.length !== 1) return false;
  const recordDate = parseDateKey(list[0].effectiveDate);
  const today = new Date();
  if (recordDate && recordDate > today) return false;
  const hire = parseDateKey(job.hireDate || '');
  if (!hire || hire > today) return false;
  const key = fmtDateKey(hire);
  if (list[0].effectiveDate === key) return false;
  list[0].effectiveDate = key;
  return true;
}

// 设置页 / 历史工作里修改当前薪资：只写入当前计算方式的记录列表；
// 没有记录时生成初始记录，已有记录时写入「今天起」的新记录（同日覆盖）
function applyCurrentSalary(job, values) {
  const cfg = job || settings;
  const mode = values.calcMode === 'hourly' ? 'hourly' : 'monthly';
  const field = salaryHistoryFieldOf(mode);
  normalizeSalaryHistory(cfg);
  const list = cfg[field];
  const todayKey = fmtDateKey(new Date());
  const amountField = mode === 'hourly' ? 'hourlyRate' : 'monthlySalary';
  const amount = Math.max(0, values[amountField] || 0);
  const recordValues = {
    calcMode: mode,
    monthlySalary: mode === 'monthly' ? amount : 0,
    hourlyRate: mode === 'hourly' ? amount : 0,
    socialBase: Math.max(0, values.socialBase || 0),
    fundBase: Math.max(0, values.fundBase || 0)
  };
  const diff = (a, b) => Math.abs((a || 0) - (b || 0)) > 0.005;
  if (!list.length) {
    // 空值（如尚未填写时薪）不固化成记录，等真正输入后再生成
    if (!(amount > 0)) return false;
    const hire = parseDateKey(cfg.hireDate || '');
    cfg[field] = [{
      id: newSalaryRecordId(),
      effectiveDate: hire ? fmtDateKey(hire) : todayKey,
      ...recordValues
    }];
    cfg.salaryConfigured = true;
    return true;
  }
  const current = salaryRecordInListAt(list, todayKey);
  const changed = !current
    || diff(current[amountField], amount)
    || diff(current.socialBase, recordValues.socialBase)
    || diff(current.fundBase, recordValues.fundBase);
  if (!changed) return false;
  let target = list.find(r => r.effectiveDate === todayKey);
  if (!target) {
    target = { id: newSalaryRecordId(), effectiveDate: todayKey };
    list.push(target);
  }
  Object.assign(target, recordValues);
  normalizeSalaryHistory(cfg);
  return true;
}

// 某段工作是否覆盖指定日期；当前工作入职日期必填，历史工作仍需校验
function jobCoversDate(job, date) {
  if (!job) return false;
  const hire = parseDateKey(job.hireDate || '');
  if (!hire || date < hire) return false;
  if (job === settings) return true;
  const end = parseDateKey(job.endDate || '');
  return !end || date <= end;
}

// 指定日期所属的工作：历史工作优先（入职更晚者优先），都没有时回落到当前工作
function jobOnDate(date) {
  let picked = null;
  let pickedHire = null;
  jobHistory.forEach(job => {
    if (!jobCoversDate(job, date)) return;
    const hire = parseDateKey(job.hireDate || '');
    if (!picked || (hire && (!pickedHire || hire > pickedHire))) {
      picked = job;
      pickedHire = hire;
    }
  });
  if (picked) return picked;
  return jobCoversDate(settings, date) ? settings : null;
}

// 时间轴上的全部工作：历史工作 + 当前工作
function getAllJobs() {
  return jobHistory.concat([settings]);
}

// 指定日期适用的时薪（用于历史加班、按日收入等），grossOnly 时取税前口径
function hourlyRateForDate(dateKey, grossOnly) {
  const d = parseDateKey(dateKey);
  if (!d) return grossOnly ? getGrossHourlyRate() : getHourlyRate();
  const job = jobOnDate(d);
  if (!job) return grossOnly ? getGrossHourlyRate() : getHourlyRate();
  return jobHourlyAt(job, d, grossOnly);
}

// 工作参数变化后清空按工作/月份缓存的薪资结果
let jobPayCache = new Map();
let tierCumCache = new Map(); // 工时阶梯倍率：按工作+月份缓存每日累计工时
function invalidateJobCaches() {
  jobPayCache = new Map();
  tierCumCache = new Map();
  hourlyTrendSig = '';
  achieveSig = '';
}

function selectWorkDayMode(mode, openPicker) {
  settings.workDayMode = mode;
  const input = document.getElementById('workDaysPerMonth');
  const hint = document.getElementById('workDaysHint');
  if (mode === 'custom') {
    // 自定义：每月工作天数由当月日历自动计算，不允许手改
    const days = autoWorkDaysPerMonth('custom');
    input.value = days;
    settings.workDaysPerMonth = days;
    input.disabled = true;
    if (hint) {
      hint.textContent = hasCustomWorkDatesFor(settings, currentMonthKey())
        ? `按本月日历自动计算：本月 ${days} 天上班`
        : '未调整本月日历，暂按双休（周一至周五）自动计算';
    }
    if (openPicker) openCustomWorkdayModal();
  } else {
    // 双休/单休/大小周：按当月实际工作日自动取值，不允许手改
    const days = autoWorkDaysPerMonth(mode);
    input.value = days;
    settings.workDaysPerMonth = days; // 同步统计口径，避免展示与实际计算不一致
    input.disabled = true;
    if (hint) hint.textContent = '自动计算，已含法定节假日与调休补班';
  }
  const modeHint = document.getElementById('workDayModeHint');
  if (modeHint) {
    modeHint.textContent = mode === 'bigsmall'
      ? '双休周与单休周每周交替，先在下方确认本周类型'
      : '';
  }
  // 首次切到大小周时，以当前周作为基准周
  if (mode === 'bigsmall' && !settings.bigSmallWeekStart) {
    settings.bigSmallWeekStart = fmtDateKey(weekStart(new Date()));
  }
  const group = document.getElementById('bigSmallWeekGroup');
  if (group) group.style.display = mode === 'bigsmall' ? '' : 'none';
  if (mode === 'bigsmall') renderBigSmallWeek();
  document.querySelectorAll('#workDayMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
}

// ============ 自定义工作日（当月日历） ============
let customCalendarMonth = ''; // 弹窗展示的月份（YYYY-MM）
let customDateDraft = null;   // 弹窗内临时选择（Set<YYYY-MM-DD>）
let customCalendarTarget = 'settings'; // 日历保存目标：settings 当前工作 / side 副业草稿

function monthKeyOf(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function currentMonthKey() {
  return monthKeyOf(new Date());
}

// 指定月份的自定义上班日期：优先取按月留存，旧版单月字段兜底
function customWorkDatesFor(cfg, monthKey) {
  const mk = monthKey || currentMonthKey();
  const map = cfg && cfg.customWorkCalendars;
  if (map && Array.isArray(map[mk]) && map[mk].length) return map[mk];
  if (cfg && cfg.customWorkMonth === mk && Array.isArray(cfg.customWorkDates)) return cfg.customWorkDates;
  return [];
}

// 指定月度配置是否已有自定义日历（无则按双休兜底）
function hasCustomWorkDatesFor(cfg, monthKey) {
  return customWorkDatesFor(cfg, monthKey).length > 0;
}

// 按双休预填某月上班日（法定节假日除外，调休补班计入）
function defaultWorkDatesOfMonth(year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  const list = [];
  for (let i = 1; i <= days; i++) {
    const d = new Date(year, month, i);
    if (isWorkday(d, 'double')) list.push(fmtDateKey(d));
  }
  return list;
}

// 有副业时，在弹窗标题旁标明当前编辑的是主业还是哪份副业，避免主副业日历混淆
function updateCustomWorkdayTargetBadge() {
  const badge = document.getElementById('customWorkdayTarget');
  if (!badge) return;
  if (!sideJobs.length) {
    badge.style.display = 'none';
    badge.textContent = '';
    return;
  }
  let text;
  if (customCalendarTarget === 'side') {
    const input = document.getElementById('sideJobName');
    const typed = input ? input.value.trim() : '';
    const job = activeSideJobId ? sideJobs.find(j => j.id === activeSideJobId) : null;
    text = `副业 · ${typed || (job && job.name) || '未命名副业'}`;
  } else {
    text = `主业 · ${settings.companyName || '当前工作'}`;
  }
  badge.textContent = text;
  badge.style.display = '';
}

// 打开弹窗：默认本月，已保存过则带入，否则按双休预填
function openCustomWorkdayModal() {
  customCalendarTarget = 'settings';
  customCalendarMonth = currentMonthKey();
  loadCustomCalendarDraft();
  updateCustomWorkdayTargetBadge();
  renderCustomCalendar();
  document.getElementById('customWorkdayModal').classList.add('show');
}

// 副业自定义日历：复用同一弹窗，保存到副业草稿
function openSideJobCalendar() {
  if (sideJobDraftWorkMode !== 'custom') return;
  customCalendarTarget = 'side';
  customCalendarMonth = currentMonthKey();
  loadCustomCalendarDraft();
  updateCustomWorkdayTargetBadge();
  renderCustomCalendar();
  document.getElementById('customWorkdayModal').classList.add('show');
}

// 载入当前编辑月份：优先取该月已保存的日历，否则按双休预填
function loadCustomCalendarDraft() {
  const [y, m] = customCalendarMonth.split('-').map(Number);
  const cfg = customCalendarTarget === 'side' ? { customWorkCalendars: sideJobDraftCalendars } : settings;
  const seed = customWorkDatesFor(cfg, customCalendarMonth);
  customDateDraft = new Set(seed.length ? seed : defaultWorkDatesOfMonth(y, m - 1));
}

// 切换月份：可向前补录以前月份，最多到当前月
function shiftCustomCalendarMonth(delta) {
  if (!customCalendarMonth) return;
  const [y, m] = customCalendarMonth.split('-').map(Number);
  const next = monthKeyOf(new Date(y, m - 1 + delta, 1));
  if (next > currentMonthKey()) return;
  customCalendarMonth = next;
  loadCustomCalendarDraft();
  renderCustomCalendar();
}

function closeCustomWorkdayModal() {
  const overlay = document.getElementById('customWorkdayModal');
  if (overlay) overlay.classList.remove('show');
  customDateDraft = null;
  customCalendarMonth = '';
  customCalendarTarget = 'settings';
}

// ---------- 自定义工作日：月份快速选择 ----------
let customPickerYear = 0;

// 点击标题打开月份选择面板，快速跳到任意历史月份
function openCustomMonthPicker() {
  if (!customCalendarMonth) return;
  customPickerYear = Number(customCalendarMonth.split('-')[0]);
  renderCustomMonthPicker();
  document.getElementById('customMonthModal').classList.add('show');
}

function closeCustomMonthModal() {
  const overlay = document.getElementById('customMonthModal');
  if (overlay) overlay.classList.remove('show');
}

function shiftCustomPickerYear(delta) {
  customPickerYear += delta;
  renderCustomMonthPicker();
}

function renderCustomMonthPicker() {
  const yearEl = document.getElementById('customPickerYear');
  const gridEl = document.getElementById('customPickerMonths');
  if (!yearEl || !gridEl) return;
  yearEl.textContent = customPickerYear + ' 年';
  const current = currentMonthKey();
  let html = '';
  for (let m = 1; m <= 12; m++) {
    const key = `${customPickerYear}-${String(m).padStart(2, '0')}`;
    const cls = ['month-picker-item'];
    if (key === customCalendarMonth) cls.push('active');
    if (key === current) cls.push('today');
    const future = key > current;
    html += `<button type="button" class="${cls.join(' ')}"${future ? ' disabled' : ` onclick="pickCustomMonth('${key}')"`}>${m} 月</button>`;
  }
  gridEl.innerHTML = html;
}

function pickCustomMonth(monthKey) {
  closeCustomMonthModal();
  customCalendarMonth = monthKey;
  loadCustomCalendarDraft();
  renderCustomCalendar();
}

function renderCustomCalendar() {
  const grid = document.getElementById('customCalendarGrid');
  const title = document.getElementById('customCalendarTitle');
  if (!grid || !customDateDraft || !customCalendarMonth) return;

  const [y, m] = customCalendarMonth.split('-').map(Number);
  if (title) title.textContent = `${y} 年 ${m} 月`;
  // 最远只能录到本月，避免提前生成未来月份的日历
  const nextBtn = document.getElementById('customNextMonth');
  if (nextBtn) nextBtn.disabled = customCalendarMonth >= currentMonthKey();

  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7; // 周一排第一列
  const days = new Date(y, m, 0).getDate();
  let html = '';
  for (let i = 0; i < offset; i++) html += '<span class="cal-day empty"></span>';
  for (let day = 1; day <= days; day++) {
    const key = `${customCalendarMonth}-${String(day).padStart(2, '0')}`;
    const work = customDateDraft.has(key);
    html += `<button type="button" class="cal-day${work ? ' work' : ''}" data-date="${key}" onclick="toggleCustomDate('${key}')">
      <span class="cal-num">${day}</span>
      <span class="cal-tag">${work ? '班' : '休'}</span>
    </button>`;
  }
  grid.innerHTML = html;
  updateCustomWorkdayHint();
}

function updateCustomWorkdayHint() {
  const hint = document.getElementById('customWorkdayHint');
  if (!hint || !customDateDraft) return;
  const isCurrent = customCalendarMonth === currentMonthKey();
  hint.textContent = customDateDraft.size
    ? (isCurrent
      ? `本月上班 ${customDateDraft.size} 天 · 每月工作天数将同步为 ${customDateDraft.size}`
      : `该月上班 ${customDateDraft.size} 天 · 仅用于回看该月收入，不影响本月工作天数`)
    : '至少选择一天上班；未选择时按双休（周一至周五）计算';
}

function toggleCustomDate(key) {
  if (!customDateDraft) return;
  if (customDateDraft.has(key)) customDateDraft.delete(key);
  else customDateDraft.add(key);
  renderCustomCalendar();
}

// 保存本月具体上班日期，月工作天数自动同步
function saveCustomCalendar() {
  if (!customDateDraft || !customDateDraft.size) {
    showToast('至少选择一天上班');
    return;
  }
  const mk = customCalendarMonth || currentMonthKey();
  const dates = [...customDateDraft].sort();
  // 副业自定义日历只写入副业草稿，点「保存副业」后才真正落盘
  if (customCalendarTarget === 'side') {
    sideJobDraftCalendars = { ...(sideJobDraftCalendars || {}), [mk]: dates };
    closeCustomWorkdayModal();
    renderSideJobDays();
    return;
  }
  settings.workDayMode = 'custom';
  const isCurrentMonth = mk === currentMonthKey();
  // 按月留存，换月后上个月的工作日仍然保留，用于回看当月收入
  settings.customWorkCalendars = {
    ...(settings.customWorkCalendars || {}),
    [mk]: dates
  };
  // 只有保存本月时才同步「每月工作天数」等当月口径，补录历史月份不影响本月
  if (isCurrentMonth) {
    settings.customWorkMonth = mk;
    settings.customWorkDates = dates;
    settings.customWorkdayPromptMonth = mk;
    settings.workDaysPerMonth = customDateDraft.size;
    const input = document.getElementById('workDaysPerMonth');
    if (input) input.value = customDateDraft.size;
  }
  persistSettings();
  closeCustomWorkdayModal();
  selectWorkDayMode('custom');
  updateAll();
}

// 自定义模式下每月自动弹窗一次；未选择时保持双休兜底
function maybePromptCustomWorkday() {
  if (settings.workDayMode !== 'custom') return;
  const mk = currentMonthKey();
  if (settings.customWorkdayPromptMonth === mk) return;
  settings.customWorkdayPromptMonth = mk;
  try { localStorage.setItem('qianxwk_settings', JSON.stringify(settings)); } catch (e) { /* 写入失败不影响使用 */ }
  openCustomWorkdayModal();
}

// ============ 统一日期 / 时间选择器 ============
// 用同一套自定义弹层替代浏览器原生 date/time 控件，保证各浏览器表现一致
let pickerTarget = null;
let pickerMode = 'date';
let pickerSelected = '';
let pickerViewYear = 0;
let pickerViewMonth = 0;

function pickerPad(n) {
  return String(n).padStart(2, '0');
}

function openPickerForInput(input) {
  if (!input || input.disabled) return;
  pickerTarget = input;
  pickerMode = input.dataset.picker === 'time' ? 'time' : 'date';
  const raw = (input.value || '').trim();

  if (pickerMode === 'date') {
    const d = parseDateKey(raw) || new Date();
    pickerSelected = fmtDateKey(d);
    pickerViewYear = d.getFullYear();
    pickerViewMonth = d.getMonth();
    document.getElementById('pickerTitle').textContent = '选择日期';
    document.getElementById('pickerDateView').style.display = '';
    document.getElementById('pickerTimeView').style.display = 'none';
    renderPickerDate();
  } else {
    const m = /^(\d{1,2}):(\d{2})$/.exec(raw);
    const now = new Date();
    const h = m ? Math.min(23, parseInt(m[1], 10)) : now.getHours();
    const min = m ? Math.min(59, parseInt(m[2], 10)) : now.getMinutes();
    pickerSelected = `${pickerPad(h)}:${pickerPad(min)}`;
    document.getElementById('pickerTitle').textContent = '选择时间';
    document.getElementById('pickerDateView').style.display = 'none';
    document.getElementById('pickerTimeView').style.display = '';
    renderPickerTime();
  }

  const overlay = document.getElementById('pickerModal');
  overlay.classList.add('show');
  overlay.scrollTop = 0;
}

function renderPickerDate() {
  document.getElementById('pickerMonthLabel').textContent = `${pickerViewYear} 年 ${pickerViewMonth + 1} 月`;
  const offset = (new Date(pickerViewYear, pickerViewMonth, 1).getDay() + 6) % 7;
  const days = new Date(pickerViewYear, pickerViewMonth + 1, 0).getDate();
  const todayKey = fmtDateKey(new Date());
  const maxKey = pickerTarget ? pickerTarget.getAttribute('max') : '';
  const maxDate = parseDateKey(maxKey);
  let html = '';
  for (let i = 0; i < offset; i++) html += '<span class="cal-day empty"></span>';
  for (let day = 1; day <= days; day++) {
    const key = `${pickerViewYear}-${pickerPad(pickerViewMonth + 1)}-${pickerPad(day)}`;
    const dayDate = new Date(pickerViewYear, pickerViewMonth, day);
    const disabled = maxDate && dayDate > maxDate;
    const cls = ['cal-day'];
    if (key === pickerSelected) cls.push('selected');
    if (key === todayKey) cls.push('today');
    html += `<button type="button" class="${cls.join(' ')}"${disabled ? ' disabled' : ''} onclick="selectPickerDay('${key}')">
      <span class="cal-num">${day}</span>
    </button>`;
  }
  document.getElementById('pickerGrid').innerHTML = html;
}

function selectPickerDay(key) {
  pickerSelected = key;
  renderPickerDate();
}

function shiftPickerMonth(delta) {
  const d = new Date(pickerViewYear, pickerViewMonth + delta, 1);
  pickerViewYear = d.getFullYear();
  pickerViewMonth = d.getMonth();
  renderPickerDate();
}

function shiftPickerYear(delta) {
  pickerViewYear += delta;
  renderPickerDate();
}

function pickToday() {
  const now = new Date();
  pickerSelected = fmtDateKey(now);
  pickerViewYear = now.getFullYear();
  pickerViewMonth = now.getMonth();
  renderPickerDate();
}

// 选中当前浏览月份的 1 号
function pickMonthStart() {
  pickerSelected = fmtDateKey(new Date(pickerViewYear, pickerViewMonth, 1));
  renderPickerDate();
}

// 选中当前浏览月份的最后一天
function pickMonthEnd() {
  const lastDay = new Date(pickerViewYear, pickerViewMonth + 1, 0).getDate();
  pickerSelected = fmtDateKey(new Date(pickerViewYear, pickerViewMonth, lastDay));
  renderPickerDate();
}

function renderPickerTime() {
  const parts = pickerSelected.split(':');
  const hour = parseInt(parts[0], 10) || 0;
  const minute = parseInt(parts[1], 10) || 0;
  let hours = '';
  for (let i = 0; i < 24; i++) {
    hours += `<button type="button" data-hour="${i}" class="${i === hour ? 'active' : ''}" onclick="selectPickerHour(${i})">${pickerPad(i)}</button>`;
  }
  let minutes = '';
  for (let i = 0; i < 60; i++) {
    minutes += `<button type="button" data-minute="${i}" class="${i === minute ? 'active' : ''}" onclick="selectPickerMinute(${i})">${pickerPad(i)}</button>`;
  }
  document.getElementById('pickerHours').innerHTML = hours;
  document.getElementById('pickerMinutes').innerHTML = minutes;
  requestAnimationFrame(() => {
    centerPickerCol('pickerHours');
    centerPickerCol('pickerMinutes');
  });
}

// 只更新选中态，不重绘列表，避免每次选择后滚动位置被重置到顶部
function updatePickerTimeActive() {
  const parts = pickerSelected.split(':');
  const hour = parseInt(parts[0], 10) || 0;
  const minute = parseInt(parts[1], 10) || 0;
  document.querySelectorAll('#pickerHours button').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.hour, 10) === hour);
  });
  document.querySelectorAll('#pickerMinutes button').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.minute, 10) === minute);
  });
}

function centerPickerCol(id) {
  const col = document.getElementById(id);
  if (!col) return;
  const active = col.querySelector('button.active');
  if (!active) return;
  // 用相对列顶部的位置计算，避免 offsetTop 受其它定位父级影响
  const colRect = col.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  col.scrollTop += activeRect.top - colRect.top - (col.clientHeight - activeRect.height) / 2;
}

function selectPickerHour(hour) {
  const minute = pickerSelected.split(':')[1] || '00';
  pickerSelected = `${pickerPad(hour)}:${minute}`;
  updatePickerTimeActive();
}

function selectPickerMinute(minute) {
  const hour = pickerSelected.split(':')[0] || '00';
  pickerSelected = `${hour}:${pickerPad(minute)}`;
  updatePickerTimeActive();
}

function pickNowTime() {
  const now = new Date();
  pickerSelected = `${pickerPad(now.getHours())}:${pickerPad(now.getMinutes())}`;
  updatePickerTimeActive();
  requestAnimationFrame(() => {
    centerPickerCol('pickerHours');
    centerPickerCol('pickerMinutes');
  });
}

function confirmPicker() {
  if (!pickerTarget) return;
  const value = pickerMode === 'date'
    ? (pickerSelected ? formatDateSlash(pickerSelected) : '')
    : pickerSelected;
  pickerTarget.value = value;
  pickerTarget.dispatchEvent(new Event('input', { bubbles: true }));
  pickerTarget.dispatchEvent(new Event('change', { bubbles: true }));
  closePicker();
}

function closePicker() {
  const overlay = document.getElementById('pickerModal');
  if (overlay) overlay.classList.remove('show');
  pickerTarget = null;
}

// 取某天所在自然周的周一（零点），用于大小周按周交替
function weekStart(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

// 大小周：以基准周（bigSmallWeekStart）的类型为锚点，按相隔周数奇偶交替
function bigSmallWeekTypeOf(date, cfg) {
  const job = cfg || settings;
  const anchorKey = job.bigSmallWeekStart;
  if (!anchorKey) return job.bigSmallWeekType === 'small' ? 'small' : 'big';
  const anchor = new Date(anchorKey + 'T00:00:00');
  if (isNaN(anchor.getTime())) return 'big';
  const base = job.bigSmallWeekType === 'small' ? 'small' : 'big';
  const weeks = Math.round((weekStart(date) - weekStart(anchor)) / (7 * 86400000));
  return ((weeks % 2) + 2) % 2 === 0 ? base : (base === 'big' ? 'small' : 'big');
}

// 把「本周类型」控件同步为当前编辑工作的推导结果
function renderBigSmallWeek() {
  const type = bigSmallWeekTypeOf(new Date(), settings);
  document.querySelectorAll('#bigSmallWeekType .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.week === type);
  });
  const hint = document.getElementById('bigSmallWeekHint');
  if (hint) {
    hint.textContent = type === 'big'
      ? '本周双休（大周），下周单休，依次交替'
      : '本周单休（小周），下周双休，依次交替';
  }
}

// 以「本周」为基准记录大/小周，后续每周自动交替
function selectBigSmallWeek(type) {
  const job = settings;
  job.bigSmallWeekStart = fmtDateKey(weekStart(new Date()));
  job.bigSmallWeekType = type === 'small' ? 'small' : 'big';
  renderBigSmallWeek();
}

// 已工作天数小数位：0 整数（今天按一整天计）/ 1、2 按已工作时长折算并保留对应位数
function selectWorkedDaysDecimals(n) {
  settings.workedDaysDecimals = n;
  document.querySelectorAll('#workedDaysDecimals .seg-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.decimals, 10) === n);
  });
  const hint = document.getElementById('workedDaysDecimalsHint');
  if (hint) {
    hint.textContent = n === 0
      ? '今天一律按一整天计入，只显示整天数'
      : `今天按已工作时长折算，最多保留 ${n} 位小数，随计时实时增长`;
  }
}

function selectSalaryMode(mode) {
  settings.salaryMode = mode;
  invalidateJobCaches();
  document.querySelectorAll('#salaryMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  // 税前口径不做任何扣除；税后与对比口径都按参数折算到手金额，需要展开缴费参数
  const needsTaxParams = mode !== 'gross';
  const taxCard = document.getElementById('taxCard');
  if (taxCard) taxCard.style.display = needsTaxParams ? '' : 'none';
  const modeHint = document.getElementById('salaryModeHint');
  if (modeHint) {
    if (mode === 'net') {
      modeHint.textContent = '统计按下方参数算出的税后到手金额';
    } else if (mode === 'compare') {
      modeHint.textContent = '统计口径为税后到手，首页额外并列展示税前金额以便对照';
    } else {
      modeHint.textContent = '只统计税前数据，不做五险一金与个税扣除';
    }
  }
}

// 当前月的到手明细：当月五险一金、累计预扣个税与累计已缴
function currentMonthTax(p) {
  const rows = buildMonthlySchedule(p);
  const month = new Date().getMonth();
  return rows.find(r => r.month === month) || rows[rows.length - 1];
}

// 月份加法：按 yyyy-MM-dd 本地日期计算，避免时区与月底溢出（如 1月31日 + 1月 → 2月28/29日）
// 支持小数月（如 3.5）：小数部分按目标月天数比例折算成天数
function addMonths(dateStr, months) {
  if (!dateStr) return '';
  const m = /^(\d{4})[-\/](\d{2})[-\/](\d{2})$/.exec(dateStr);
  if (!m) return '';
  const year = parseInt(m[1], 10);
  const month = parseInt(m[2], 10) - 1;
  const day = parseInt(m[3], 10);
  const whole = Math.floor(months);
  const frac = months - whole;
  // 先定位到目标月 1 号
  const base = new Date(year, month + whole, 1);
  const targetYear = base.getFullYear();
  const targetMonth = base.getMonth();
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  // 日对齐：原日期夹逼到目标月最后一天，再加上小数月折算的天数
  let targetDay = Math.min(day, daysInTargetMonth) + Math.round(frac * daysInTargetMonth);
  const result = new Date(targetYear, targetMonth, targetDay);
  const y = result.getFullYear();
  const mo = String(result.getMonth() + 1).padStart(2, '0');
  const da = String(result.getDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

// 入职日期 / 试用期月数变化时：重算转正日期、同步试用期比例可用状态、刷新提示
function onProbationParamsChange() {
  const job = settings;
  const hireInput = document.getElementById('hireDate');
  const monthsInput = document.getElementById('probationMonths');
  const regularInput = document.getElementById('regularDate');
  if (hireInput) job.hireDate = hireInput.value;
  if (monthsInput) job.probationMonths = parseFloat(monthsInput.value) || 0;
  if (regularInput) regularInput.value = formatDateSlash(getRegularDateOf(job));
  syncProbationFields();
}

// 未配置试用期（无入职日期或试用期月数<=0）时，试用期比例禁用并置空；配置后恢复可编辑
function syncProbationFields() {
  const ratioInput = document.getElementById('probationRatio');
  if (!ratioInput) return;
  const job = settings;
  const hasProbation = !!getRegularDateOf(job);
  ratioInput.disabled = !hasProbation;
  if (!hasProbation) {
    ratioInput.value = '';
  } else if (ratioInput.value === '') {
    const saved = job.probationRatio;
    ratioInput.value = (saved === undefined || saved === '') ? DEFAULTS.probationRatio : saved;
  }
  updateProbationHint();
}

// 试用期提示：直接读表单当前值，改动时实时反馈当前处于哪个阶段
function updateProbationHint() {
  const hint = document.getElementById('probationHint');
  if (!hint) return;
  const dateStr = getRegularDateOf(settings);
  const ratioInput = parseFloat(document.getElementById('probationRatio').value);
  const ratio = isNaN(ratioInput) ? 100 : Math.min(100, Math.max(0, ratioInput));
  const salary = parseFloat(document.getElementById('monthlySalary').value) || 0;
  const months = parseFloat(document.getElementById('probationMonths').value);
  // 累计工时模式下输入框是时薪，提示文案同步切换
  const hourly = isHourlyMode();
  const unit = hourly ? '时薪' : '月薪';
  const suffix = hourly ? '/小时' : '/月';
  const digits = hourly ? 2 : 0;
  const amount = v => `¥${v.toFixed(digits)}${suffix}`;

  if (!dateStr) {
    hint.textContent = `试用期月数留空表示无试用期，全部按正式期${unit}计算`;
    return;
  }
  const regular = parseDateKey(dateStr);
  const today = new Date();
  const day = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const dateLabel = formatDateSlash(dateStr);
  if (!regular || day >= regular) {
    hint.textContent = `${dateLabel} 起已转正，按正式期${unit} ${amount(salary)} 计算`;
  } else {
    const mLabel = (isNaN(months) || months <= 0) ? '' : `（${months} 个月）`;
    hint.textContent = `试用期至 ${dateLabel}${mLabel} 前，${unit}按正式期的 ${ratio}% 计算（${amount(salary * ratio / 100)}）`;
  }
}

// ============ 计算方式：固定月薪 / 累计工时 ============
// 累计工时模式下，月薪输入框改为时薪输入框，并展开每月重置的倍率阶梯
function selectSalaryCalcMode(mode) {
  settings.calcMode = mode === 'hourly' ? 'hourly' : 'monthly';
  // 切换后按新模式自己的记录回填薪资与基数，不沿用另一套数据
  salaryInputTouched = false;
  syncCurrentSalaryFields(settings);
  refreshSettingsSalaryInputs();
  document.querySelectorAll('#salaryCalcMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === settings.calcMode);
  });
  syncSalaryInputForMode();
  const tierGroup = document.getElementById('tieredRateGroup');
  if (tierGroup) tierGroup.style.display = isHourlyMode() ? '' : 'none';
  updateSalaryCalcModeHint();
  updateRateTierHint();
  updateProbationHint();
  renderSalaryRecords();
}

// 输入框在月薪 / 时薪之间切换，并同步标签
function syncSalaryInputForMode() {
  const hourly = isHourlyMode();
  const label = document.getElementById('salaryInputLabel');
  if (label) label.textContent = hourly ? '税前时薪 (¥/小时)' : '税前月薪 (¥)';
  const input = document.getElementById('monthlySalary');
  if (input) {
    const v = hourly ? jobHourlyInput(settings) : Math.max(0, parseFloat(settings.monthlySalary) || 0);
    input.value = v > 0 ? v : '';
    input.placeholder = hourly ? '例如：30' : '例如：3000';
  }
}

function updateSalaryCalcModeHint() {
  const hint = document.getElementById('salaryCalcModeHint');
  if (!hint) return;
  hint.textContent = isHourlyMode()
    ? '按税前时薪 × 工时计薪，累计工时每月重置；超出门槛的阶梯加成只计入正常工资，不计入加班费'
    : '按税前月薪折算时薪，维持原有的月薪计算逻辑';
}

// ============ 班次轮换 ============
// 开启/关闭轮换：开启时隐藏固定班次输入，改为按循环班次计算
function selectShiftRotationEnabled(on) {
  settings.shiftRotationEnabled = !!on;
  if (on && !settings.shiftRotationStart) settings.shiftRotationStart = fmtDateKey(new Date());
  if (on && (!Array.isArray(settings.shiftRotationSegments) || !settings.shiftRotationSegments.length)) {
    settings.shiftRotationSegments = DEFAULTS.shiftRotationSegments.map(s => ({ ...s }));
  }
  document.querySelectorAll('#shiftRotationMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.on === (on ? 'on' : 'off'));
  });
  ['startTimeGroup', 'endTimeGroup', 'lunchStartGroup', 'lunchEndGroup'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = on ? 'none' : '';
  });
  const startGroup = document.getElementById('shiftRotationStartGroup');
  const listGroup = document.getElementById('shiftRotationListGroup');
  if (startGroup) startGroup.style.display = on ? '' : 'none';
  if (listGroup) listGroup.style.display = on ? '' : 'none';
  const startInput = document.getElementById('shiftRotationStart');
  if (startInput) startInput.value = settings.shiftRotationStart ? formatDateSlash(settings.shiftRotationStart) : '';
  renderShiftRotations();
  invalidateJobCaches();
  updateShiftHint(settings);
  updateCommuteHint();
  localStorage.setItem('qianxwk_settings', JSON.stringify(settings));
}

// 渲染轮换班次行：名称 + 连续天数 + 上下班/休息时间
function renderShiftRotations() {
  const list = document.getElementById('shiftRotationList');
  if (!list) return;
  const segments = Array.isArray(settings.shiftRotationSegments) ? settings.shiftRotationSegments : [];
  list.innerHTML = segments.map((s, i) => `
    <div class="shift-rotation-row">
      <div class="shift-rotation-head">
        <span class="shift-label">班次${i + 1}</span>
        <span class="shift-unit">连续</span>
        <input type="number" class="shift-days" min="1" max="31" step="1" placeholder="天数" value="${parseInt(s.days, 10) || ''}" oninput="persistSettings()">
        <span class="shift-unit">天</span>
        <button type="button" class="tier-del" onclick="removeShiftRotation(${i})" title="删除">×</button>
      </div>
      <div class="shift-rotation-times">
        <label><span>上班</span><input type="text" class="shift-start" data-picker="time" readonly value="${s.startTime}" onchange="persistSettings()"></label>
        <label><span>下班</span><input type="text" class="shift-end" data-picker="time" readonly value="${s.endTime}" onchange="persistSettings()"></label>
        <label><span>休息</span><input type="text" class="shift-lunch-start" data-picker="time" readonly value="${s.lunchStart}" onchange="persistSettings()"></label>
        <label><span>结束</span><input type="text" class="shift-lunch-end" data-picker="time" readonly value="${s.lunchEnd}" onchange="persistSettings()"></label>
      </div>
    </div>`).join('');
  updateShiftHint(settings);
}

// 新增一段班次：沿用上一段的上下班时间，连续天数留空由用户填写
function addShiftRotation() {
  const segments = (Array.isArray(settings.shiftRotationSegments) ? settings.shiftRotationSegments : [])
    .map(s => ({ ...s }));
  const base = segments.length ? segments[segments.length - 1] : DEFAULTS.shiftRotationSegments[0];
  segments.push({
    name: `班次${segments.length + 1}`,
    days: 0,
    startTime: base.startTime,
    endTime: base.endTime,
    lunchStart: base.lunchStart,
    lunchEnd: base.lunchEnd
  });
  settings.shiftRotationSegments = segments;
  renderShiftRotations();
  persistSettings();
}

function removeShiftRotation(index) {
  const segments = Array.isArray(settings.shiftRotationSegments) ? settings.shiftRotationSegments : [];
  if (segments.length <= 1) {
    showToast('至少保留一个班次');
    return;
  }
  settings.shiftRotationSegments = segments.filter((_, i) => i !== index).map(s => ({ ...s }));
  renderShiftRotations();
  persistSettings();
}

// 渲染倍率阶梯行；每行从上一档之后开始按对应倍率计薪
function renderRateTiers() {
  const list = document.getElementById('tieredRateList');
  if (!list) return;
  const tiers = Array.isArray(settings.tieredRateTiers) ? settings.tieredRateTiers : [];
  list.innerHTML = tiers.map((t, i) => `
    <div class="tier-row">
      <span class="tier-index">第 ${i + 1} 档</span>
      <span class="tier-unit">累计满</span>
      <input type="number" class="tier-hours" min="0" step="1" value="${Number(t.hours) || ''}">
      <span class="tier-unit">小时后</span>
      <input type="number" class="tier-rate" min="0" step="0.1" value="${Number(t.rate) || ''}">
      <span class="tier-unit">倍</span>
      <button type="button" class="tier-del" onclick="removeRateTier(${i})" title="删除">×</button>
    </div>`).join('');
  updateRateTierHint();
}

// 新增一档：默认在上一档基础上加 84 小时（约 7 天 × 12 小时），倍率加 0.5
function addRateTier() {
  const tiers = Array.isArray(settings.tieredRateTiers) ? settings.tieredRateTiers : [];
  const last = tiers.length ? tiers[tiers.length - 1] : null;
  const lastHours = last ? (parseFloat(last.hours) || 0) : 0;
  const lastRate = last ? (parseFloat(last.rate) || 1) : 1;
  settings.tieredRateTiers = tiers.map(t => ({ ...t }))
    .concat([{ hours: lastHours + 84, rate: Math.round((lastRate + 0.5) * 10) / 10 }]);
  renderRateTiers();
}

function removeRateTier(index) {
  const tiers = Array.isArray(settings.tieredRateTiers) ? settings.tieredRateTiers : [];
  settings.tieredRateTiers = tiers.filter((t, i) => i !== index).map(t => ({ ...t }));
  renderRateTiers();
}

// 阶梯倍率提示：说明累计周期与门槛顺延逻辑
function updateRateTierHint() {
  const hint = document.getElementById('tieredRateHint');
  if (!hint) return;
  if (!isHourlyMode()) {
    hint.textContent = '切换到「累计工时」后，按当前时薪与累计工时计算收入';
    return;
  }
  const tiers = jobRateTiers(settings);
  if (!tiers.length) {
    hint.textContent = '先填写有效的累计工时门槛与倍率';
    return;
  }
  const start = formatDateSlash(settings.hireDate || '');
  hint.textContent = `累计工时每月 1 号重置${start ? `（首月从 ${start} 入职起算）` : ''}；休息日不计工时，门槛会自然顺延；门槛前按 1 倍计薪；阶梯加成计入正常工资，不计入加班费`;
}

// 收集设置页表单写入当前工作并持久化；forceSalaryCommit 用于输入框失焦 / change 时立即落盘
function persistSettings(forceSalaryCommit) {
  const job = settings;
  const num = (id, fallback) => {
    const v = parseFloat(document.getElementById(id).value);
    return isNaN(v) ? fallback : v;
  };
  const companyInput = document.getElementById('companyName');
  if (companyInput) settings.companyName = companyInput.value.trim();
  // 计算方式：固定月薪读月薪字段，累计工时读时薪字段（同一个输入框，按模式写回）
  job.calcMode = job.calcMode === 'hourly' ? 'hourly' : 'monthly';
  const salaryInputVal = num('monthlySalary', 0);
  // 时薪下限 0.01；留空视为未设置，保留「未设置时薪」提示
  const nextMonthlySalary = job.calcMode === 'hourly'
    ? Math.max(0, parseFloat(job.monthlySalary) || 0)
    : (salaryInputVal > 0 ? Math.max(0.01, salaryInputVal) : DEFAULTS.monthlySalary);
  const nextHourlyRate = job.calcMode === 'hourly'
    ? (salaryInputVal > 0 ? Math.max(0.01, salaryInputVal) : 0)
    : Math.max(0, parseFloat(job.hourlyRate) || 0);
  settings.salaryMode = settings.salaryMode || DEFAULTS.salaryMode;
  const nextSocialBase = Math.max(0, num('socialBase', 0));
  const nextFundBase = Math.max(0, num('fundBase', 0));
  job.monthlySalary = nextMonthlySalary;
  job.hourlyRate = nextHourlyRate;
  job.socialBase = nextSocialBase;
  job.fundBase = nextFundBase;
  job.pensionRate = num('pensionRate', DEFAULTS.pensionRate);
  job.medicalRate = num('medicalRate', DEFAULTS.medicalRate);
  job.unemploymentRate = num('unemploymentRate', DEFAULTS.unemploymentRate);
  job.fundRate = num('fundRate', DEFAULTS.fundRate);
  job.medicalExtra = Math.max(0, num('medicalExtra', 0));
  SPECIAL_ITEMS.forEach(it => { job[it.key] = num(it.key, 0); });
  job.hireDate = document.getElementById('hireDate').value || '';
  job.probationMonths = num('probationMonths', 0);
  job.regularDate = document.getElementById('regularDate').value || getRegularDateOf(job);
  job.probationRatio = num('probationRatio', DEFAULTS.probationRatio);
  job.workDaysPerMonth = parseFloat(document.getElementById('workDaysPerMonth').value) || DEFAULTS.workDaysPerMonth;
  job.workDayMode = job.workDayMode || 'double';
  job.bigSmallWeekType = job.bigSmallWeekType === 'small' ? 'small' : 'big';
  settings.workedDaysDecimals = getWorkedDaysDecimals();
  job.startTime = document.getElementById('startTime').value || DEFAULTS.startTime;
  job.endTime = document.getElementById('endTime').value || DEFAULTS.endTime;
  job.lunchStart = document.getElementById('lunchStart').value || DEFAULTS.lunchStart;
  job.lunchEnd = document.getElementById('lunchEnd').value || DEFAULTS.lunchEnd;
  // 班次轮换：以页面上的班次行为准，避免增删后与存储状态不同步
  const rotationList = document.getElementById('shiftRotationList');
  if (rotationList) {
    const rows = [...rotationList.querySelectorAll('.shift-rotation-row')];
    if (rows.length) {
      job.shiftRotationSegments = rows.map((row, i) => ({
        // 名称按当前顺序自动编号，删除或新增后序号自动补齐
        name: `班次${i + 1}`,
        days: Math.min(31, Math.max(0, parseInt(row.querySelector('.shift-days').value, 10) || 0)),
        startTime: row.querySelector('.shift-start').value || DEFAULTS.startTime,
        endTime: row.querySelector('.shift-end').value || DEFAULTS.endTime,
        lunchStart: row.querySelector('.shift-lunch-start').value || DEFAULTS.lunchStart,
        lunchEnd: row.querySelector('.shift-lunch-end').value || DEFAULTS.lunchEnd
      }));
    }
  }
  const rotationStartInput = document.getElementById('shiftRotationStart');
  if (rotationStartInput) job.shiftRotationStart = rotationStartInput.value || '';
  // 通勤：两种录入方式各自保存，合计始终同步，供计时与时薪折算使用
  job.commuteInputMode = job.commuteInputMode === 'split' ? 'split' : 'total';
  job.commuteMorning = Math.max(0, num('commuteMorning', 0));
  job.commuteEvening = Math.max(0, num('commuteEvening', 0));
  const commuteTotalInput = Math.max(0, num('commuteMinutes', 0));
  job.commuteMinutes = job.commuteInputMode === 'split'
    ? job.commuteMorning + job.commuteEvening
    : commuteTotalInput;
  job.commuteInHourly = !!job.commuteInHourly;
  // 倍率阶梯：以页面上的阶梯行为准，避免增删档位后与存储状态不同步
  const tierList = document.getElementById('tieredRateList');
  if (tierList) {
    job.tieredRateTiers = [...tierList.querySelectorAll('.tier-row')].map(row => ({
      hours: Math.max(0, parseFloat(row.querySelector('.tier-hours').value) || 0),
      rate: Math.max(0, parseFloat(row.querySelector('.tier-rate').value) || 0)
    }));
  }
  settings.foreignEnabled = !!settings.foreignEnabled;
  settings.foreignCurrency = currencyOf(settings.foreignCurrency).code;
  // 调薪记录：输入框仍在输入时先不落盘，失焦或点击其他控件后再写入，避免逐字生成记录；
  // 没有记录时视为首次配置，已有记录时视为从今天起调薪
  const activeEl = document.activeElement;
  const typingSalary = !forceSalaryCommit && !!activeEl
    && ['monthlySalary', 'socialBase', 'fundBase'].includes(activeEl.id);
  if (!typingSalary) {
    const aligned = alignSingleSalaryRecord(job);
    // 首次配置时先点别的开关不应把默认月薪固化成历史，只有真正改过薪资才生成初始记录
    const canCommit = salaryRecordsOf(job).length > 0 || salaryInputTouched;
    if (canCommit) {
      const salaryChanged = applyCurrentSalary(job, {
        calcMode: job.calcMode,
        monthlySalary: nextMonthlySalary,
        hourlyRate: nextHourlyRate,
        socialBase: nextSocialBase,
        fundBase: nextFundBase
      });
      syncCurrentSalaryFields(job);
      if (aligned || salaryChanged) renderSalaryRecords();
    }
  }
  updateShiftHint(job);
  updateCommuteHint();
  invalidateJobCaches();
  localStorage.setItem('qianxwk_settings', JSON.stringify(settings));
  renderMyJobs();
}

function saveLeave() {
  localStorage.setItem('qianxwk_leave', JSON.stringify(paidLeaveSessions));
}

function fillSettingsForm() {
  const job = settings;
  // 先取「今天生效」的调薪记录同步薪资与缴费基数，再写入表单
  syncCurrentSalaryFields(job);
  const set = (id, v) => { document.getElementById(id).value = v; };
  const companyInput = document.getElementById('companyName');
  if (companyInput) companyInput.value = job.companyName || '';
  set('monthlySalary', job.monthlySalary);
  set('hireDate', formatDateSlash(job.hireDate || ''));
  set('probationMonths', job.probationMonths || '');
  set('regularDate', formatDateSlash(getRegularDateOf(job)));
  set('probationRatio', job.probationRatio);
  set('socialBase', job.socialBase > 0 ? job.socialBase : '');
  set('fundBase', job.fundBase > 0 ? job.fundBase : '');
  set('pensionRate', job.pensionRate);
  set('medicalRate', job.medicalRate);
  set('unemploymentRate', job.unemploymentRate);
  set('fundRate', job.fundRate);
  set('medicalExtra', job.medicalExtra > 0 ? job.medicalExtra : '');
  SPECIAL_ITEMS.forEach(it => set(it.key, job[it.key] > 0 ? job[it.key] : ''));
  // 放在赋值之后：口径开关会顺带刷新字段显隐、补默认到手值并重算提示
  selectSalaryMode(settings.salaryMode || DEFAULTS.salaryMode);
  document.getElementById('workDaysPerMonth').value = job.workDaysPerMonth;
  // 放在赋值之后：双休/单休时用自动算出的天数覆盖，自定义时保留已存值
  selectWorkDayMode(job.workDayMode || 'double');
  selectWorkedDaysDecimals(getWorkedDaysDecimals());
  document.getElementById('startTime').value = job.startTime;
  document.getElementById('endTime').value = job.endTime;
  document.getElementById('lunchStart').value = job.lunchStart;
  document.getElementById('lunchEnd').value = job.lunchEnd;
  updateShiftHint(job);
  // 班次轮换：同步开关、起始日与班次行（内部会刷新班次提示）
  selectShiftRotationEnabled(!!job.shiftRotationEnabled);
  document.getElementById('commuteMinutes').value = job.commuteMinutes > 0 ? job.commuteMinutes : '';
  document.getElementById('commuteMorning').value = job.commuteMorning > 0 ? job.commuteMorning : '';
  document.getElementById('commuteEvening').value = job.commuteEvening > 0 ? job.commuteEvening : '';
  selectCommuteInputMode(job.commuteInputMode || DEFAULTS.commuteInputMode);
  selectCommuteInHourly(job.commuteInHourly);
  selectOvertimeSettle(settings.overtimeSettle || DEFAULTS.overtimeSettle);
  selectOvertimeSync(settings.overtimeSync);
  selectOvertimePanelShow(overtimePanelMode());
  // 计算方式：先按模式同步输入框标签与取值，再渲染倍率阶梯
  selectSalaryCalcMode(job.calcMode || DEFAULTS.calcMode);
  renderRateTiers();
  syncProbationFields();
  // 外币：先选中币种，再按开关同步控件的可用状态
  selectForeignCurrency(settings.foreignCurrency || DEFAULTS.foreignCurrency);
  selectForeignEnabled(settings.foreignEnabled);
  renderSalaryRecords();
  renderMyJobs();
  renderSideCommuteList();
}

// ============ 历史工作界面 ============
// 日期统一显示为 YYYY/MM/DD
function formatDateSlash(key) {
  const parts = String(key || '').split(/[-\/]/);
  if (parts.length !== 3) return key || '';
  return `${parts[0]}/${parts[1]}/${parts[2]}`;
}

// 工作经历的时间区间文案
function jobPeriodLabel(job) {
  const hire = job.hireDate ? formatDateSlash(job.hireDate) : '未填入职';
  const end = job === settings ? '至今' : (job.endDate ? formatDateSlash(job.endDate) : '未填离职');
  return `${hire} — ${end}`;
}

// 我的工作：主业 + 副业，一份工作一行；历史工作单独放在调薪记录下方
function renderMyJobs() {
  const list = document.getElementById('myJobsList');
  if (!list) return;
  const rows = [];

  // 主工作：有副业时才展示这一行用于主副切换；没有副业时下方参数区即为主工作
  if (sideJobs.length) {
    rows.push(`<div class="job-item${activeJobEditor === 'main' ? ' active' : ''}" role="button" tabindex="0" onclick="event.stopPropagation(); selectMainJobEditor()">
      <div class="job-item-main">
        <div class="job-item-name">${escapeLedgerText(settings.companyName || '当前工作')}</div>
        <div class="job-item-meta">主业 · ${jobSalarySummary(settings)} · ${mainJobShiftSummary(settings)}</div>
      </div>
      <div class="job-side">
        <span class="job-tag job-tag-accent">主业</span>
      </div>
    </div>`);
  }

  // 副业：点击后参数区切换为该副业的表单
  sideJobs.forEach(job => {
    const editing = activeJobEditor === 'side' && activeSideJobId === job.id;
    rows.push(`<div class="job-item${editing ? ' active' : ''}" role="button" tabindex="0" onclick="event.stopPropagation(); selectSideJob('${job.id}')">
      <div class="job-item-main">
        <div class="job-item-name">${escapeLedgerText(job.name || '副业')}</div>
        <div class="job-item-meta">${sideJobMeta(job)}</div>
      </div>
      <div class="job-side">
        <span class="job-tag job-tag-accent">副业</span>
        <button type="button" class="job-del" title="删除" onclick="event.stopPropagation(); deleteSideJob('${job.id}')">×</button>
      </div>
    </div>`);
  });

  // 没有副业时把「添加副业」的引导合并到卡片顶部说明，列表区域不再单独占位
  const desc = document.getElementById('myJobsDesc');
  if (desc) {
    desc.textContent = sideJobs.length
      ? '主业与副业并行记录，已结束的工作统一放在下方「历史工作」里'
      : '主业与副业可并行记录，点下方「添加工作」选择「副业工作」即可添加，已结束的工作会归入下方「历史工作」';
  }
  list.innerHTML = rows.join('');
  renderHistoryJobs();
}

// 历史工作：单独放在「调薪记录」下方，只展示已结束的工作
function renderHistoryJobs() {
  const list = document.getElementById('jobHistoryList');
  if (!list) return;
  const ts = s => {
    const d = parseDateKey(s);
    return d ? d.getTime() : 0;
  };
  const jobs = jobHistory
    .slice()
    .sort((a, b) => ts(b.hireDate) - ts(a.hireDate) || ts(b.endDate) - ts(a.endDate));
  if (!jobs.length) {
    list.innerHTML = '<div class="job-empty">还没有历史工作。跳槽时可在上方「我的工作」归档当前工作，或点「添加历史工作」补录。</div>';
    return;
  }
  list.innerHTML = jobs.map(job => {
    const name = job.name || '历史工作';
    // 展示离职时生效的薪资；累计工时工作没有月薪，展示时薪，避免误导
    const payRec = salaryRecordAt(job, job.endDate || new Date());
    const payLabel = payRec.calcMode === 'hourly'
      ? `税前时薪 ¥${(parseFloat(payRec.hourlyRate) || 0).toFixed(2)}/小时 · 累计工时`
      : `税前月薪 ¥${Math.round(parseFloat(payRec.monthlySalary) || 0).toLocaleString()}`;
    // 时薪预览按离职日期所在月份折算
    const ref = parseDateKey(job.endDate || '') || parseDateKey(job.hireDate || '') || new Date();
    const hourly = jobHourlyAt(job, ref);
    return `<div class="job-item" role="button" tabindex="0" onclick="event.stopPropagation(); editHistoryJob('${job.id}')">
      <div class="job-item-main">
        <div class="job-item-name">${escapeLedgerText(name)}</div>
        <div class="job-item-meta">${jobPeriodLabel(job)}<br>${payLabel}</div>
      </div>
      <div class="job-item-pay">${hourly > 0 ? formatMoney(hourly) + '/小时' : '—'}</div>
      <button type="button" class="job-del" title="删除" onclick="event.stopPropagation(); deleteHistoryJob('${job.id}')">×</button>
    </div>`;
  }).join('');
}

// 参数区：主工作与副业之间切换，同一时间只展示一份
function syncJobEditorVisibility() {
  const main = document.getElementById('currentJobEditor');
  const side = document.getElementById('sideJobEditor');
  if (main) main.style.display = activeJobEditor === 'main' ? '' : 'none';
  if (side) side.style.display = activeJobEditor === 'side' ? '' : 'none';
}

function scrollJobEditorIntoView(id) {
  const box = document.getElementById(id);
  if (box) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function selectMainJobEditor() {
  activeJobEditor = 'main';
  activeSideJobId = '';
  syncJobEditorVisibility();
  renderMyJobs();
}

function selectSideJob(id) {
  const job = sideJobs.find(j => j.id === id);
  if (!job) return;
  activeJobEditor = 'side';
  activeSideJobId = job.id;
  fillSideJobEditor(job);
  syncJobEditorVisibility();
  renderMyJobs();
  scrollJobEditorIntoView('sideJobEditor');
}

// ============ 调薪记录界面 ============
function salaryAmountLabel(rec) {
  return rec.calcMode === 'hourly'
    ? `税前时薪 ¥${(parseFloat(rec.hourlyRate) || 0).toFixed(2)}/小时`
    : `税前月薪 ¥${Math.round(parseFloat(rec.monthlySalary) || 0).toLocaleString()}`;
}

function salaryBaseLabel(rec) {
  const parts = [];
  if (rec.socialBase > 0) parts.push(`社保基数 ¥${Math.round(rec.socialBase).toLocaleString()}`);
  if (rec.fundBase > 0) parts.push(`公积金基数 ¥${Math.round(rec.fundBase).toLocaleString()}`);
  return parts.length ? parts.join(' · ') : '缴费基数跟随当月工资';
}

function salaryRecordRowHtml(rec, target, activeId, activeLabel) {
  const active = rec.id === activeId
    ? `<span class="salary-record-badge">${activeLabel}</span>`
    : '';
  return `<div class="salary-record-row">
    <div class="salary-record-main">
      <div class="salary-record-head"><span>${formatDateSlash(rec.effectiveDate)} 起</span></div>
      <div class="salary-record-amount">${salaryAmountLabel(rec)}</div>
      <div class="salary-record-meta">${salaryBaseLabel(rec)}</div>
    </div>
    <div class="salary-record-side">
      ${active}
      <div class="salary-record-actions">
        <button type="button" class="salary-record-edit" onclick="openSalaryRecordModal('${target}','${rec.id}')">编辑</button>
        <button type="button" class="salary-record-del" title="删除" onclick="deleteSalaryRecord('${target}','${rec.id}')">×</button>
      </div>
    </div>
  </div>`;
}

function renderSalaryRecords() {
  const box = document.getElementById('salaryRecordList');
  if (!box) return;
  const list = salaryRecordsOf(settings);
  if (!list.length) {
    const modeLabel = isHourlyMode(settings) ? '累计工时（时薪）' : '固定月薪';
    box.innerHTML = `<div class="job-empty">还没有${modeLabel}的调薪记录，修改上方薪资后会自动记录生效日期；两种计算方式的数据分开保存。</div>`;
    return;
  }
  const current = salaryRecordAt(settings, new Date());
  box.innerHTML = list.map(r => salaryRecordRowHtml(r, 'settings', current.id, '当前')).join('');
}

function renderJobSalaryRecords() {
  const box = document.getElementById('hjSalaryRecordList');
  if (!box || !jobModalDraft) return;
  const list = salaryRecordsOf(jobModalDraft);
  if (!list.length) {
    const modeLabel = jobModalCalcMode() === 'hourly' ? '累计工时（时薪）' : '固定月薪';
    box.innerHTML = `<div class="job-empty">还没有${modeLabel}的调薪记录，保存时会按入职日期生成初始记录。</div>`;
    return;
  }
  const latest = list[list.length - 1];
  box.innerHTML = list.map(r => salaryRecordRowHtml(r, 'job', latest.id, '最新')).join('');
}

// 设置页薪资 / 基数输入框回写为「今天生效」的记录
function refreshSettingsSalaryInputs() {
  const job = settings;
  const input = document.getElementById('monthlySalary');
  if (input) {
    const v = isHourlyMode(job) ? jobHourlyInput(job) : Math.max(0, parseFloat(job.monthlySalary) || 0);
    input.value = v > 0 ? v : '';
  }
  const socialInput = document.getElementById('socialBase');
  if (socialInput) socialInput.value = job.socialBase > 0 ? job.socialBase : '';
  const fundInput = document.getElementById('fundBase');
  if (fundInput) fundInput.value = job.fundBase > 0 ? job.fundBase : '';
  updateProbationHint();
}

// 历史工作草稿：两套薪资字段分别同步为各自最后一条记录，
// 缴费基数取当前计算方式的最新记录
function syncLatestSalaryFields(job) {
  normalizeSalaryHistory(job);
  const monthly = salaryRecordsForMode(job, 'monthly');
  if (monthly.length) job.monthlySalary = monthly[monthly.length - 1].monthlySalary;
  const hourly = salaryRecordsForMode(job, 'hourly');
  if (hourly.length) job.hourlyRate = hourly[hourly.length - 1].hourlyRate;
  const list = salaryRecordsOf(job);
  if (list.length) {
    const latest = list[list.length - 1];
    job.socialBase = latest.socialBase;
    job.fundBase = latest.fundBase;
  }
}

function fillJobModalSalaryFields(job) {
  setJobModalSeg('hjCalcMode', 'mode', job.calcMode === 'hourly' ? 'hourly' : 'monthly');
  syncJobModalSalaryInput();
  const socialInput = document.getElementById('hjSocialBase');
  if (socialInput) socialInput.value = job.socialBase > 0 ? job.socialBase : '';
  const fundInput = document.getElementById('hjFundBase');
  if (fundInput) fundInput.value = job.fundBase > 0 ? job.fundBase : '';
}

function openSalaryRecordModal(target, id) {
  const isJob = target === 'job';
  const job = isJob ? jobModalDraft : settings;
  if (!job) return;
  const list = salaryRecordsOf(job);
  const rec = id ? list.find(r => r.id === id) : null;
  salaryRecordCtx = { target: isJob ? 'job' : 'settings', id: rec ? rec.id : '' };
  const todayKey = fmtDateKey(new Date());
  const latest = list.length ? list[list.length - 1] : null;
  const base = rec || (isJob ? latest : salaryRecordAt(job, todayKey)) || transientSalaryRecord(job);
  const calcMode = (rec && rec.calcMode)
    || (isJob ? jobModalCalcMode() : (job.calcMode === 'hourly' ? 'hourly' : 'monthly'));
  const hourly = calcMode === 'hourly';
  const dateInput = document.getElementById('srEffectiveDate');
  if (dateInput) dateInput.value = formatDateSlash(rec ? rec.effectiveDate : todayKey);
  const label = document.getElementById('srSalaryLabel');
  if (label) label.textContent = hourly ? '调整后税前时薪 (¥/小时)' : '调整后税前月薪 (¥)';
  const amountInput = document.getElementById('srSalary');
  if (amountInput) {
    const v = hourly ? (parseFloat(base.hourlyRate) || 0) : (parseFloat(base.monthlySalary) || 0);
    amountInput.value = v > 0 ? v : '';
    amountInput.placeholder = hourly ? '例如：30' : '例如：12000';
  }
  const socialInput = document.getElementById('srSocialBase');
  if (socialInput) socialInput.value = base.socialBase > 0 ? base.socialBase : '';
  const fundInput = document.getElementById('srFundBase');
  if (fundInput) fundInput.value = base.fundBase > 0 ? base.fundBase : '';
  const title = document.getElementById('salaryRecordTitle');
  if (title) title.textContent = rec ? '编辑调薪记录' : '记录一次调薪';
  const overlay = document.getElementById('salaryRecordModal');
  if (overlay) overlay.classList.add('show');
}

function closeSalaryRecordModal() {
  const overlay = document.getElementById('salaryRecordModal');
  if (overlay) overlay.classList.remove('show');
  salaryRecordCtx = null;
}

function saveSalaryRecordModal() {
  const ctx = salaryRecordCtx;
  if (!ctx) return;
  const isJob = ctx.target === 'job';
  const job = isJob ? jobModalDraft : settings;
  if (!job) return;
  const date = parseDateKey(document.getElementById('srEffectiveDate').value);
  if (!date) { showToast('请选择生效日期'); return; }
  const amount = Math.max(0, parseFloat(document.getElementById('srSalary').value) || 0);
  if (!(amount > 0)) { showToast('请填写调整后的薪资'); return; }
  const socialBase = Math.max(0, parseFloat(document.getElementById('srSocialBase').value) || 0);
  const fundBase = Math.max(0, parseFloat(document.getElementById('srFundBase').value) || 0);
  const calcMode = ((isJob ? jobModalCalcMode() : job.calcMode) === 'hourly') ? 'hourly' : 'monthly';
  const field = salaryHistoryFieldOf(calcMode);
  const hire = parseDateKey(job.hireDate || '');
  let dateKey = fmtDateKey(date);
  if (hire && date < hire) dateKey = fmtDateKey(hire);
  const list = Array.isArray(job[field]) ? job[field] : [];
  let target = ctx.id ? list.find(r => r.id === ctx.id) : null;
  if (!target) target = list.find(r => r.effectiveDate === dateKey) || null;
  const values = {
    calcMode,
    monthlySalary: calcMode === 'hourly' ? 0 : amount,
    hourlyRate: calcMode === 'hourly' ? amount : 0,
    socialBase,
    fundBase
  };
  if (target) {
    // 同一天只保留一条：编辑时若与其他记录撞日，以编辑的这条为准
    job[field] = list.filter(r => r.id === target.id || r.effectiveDate !== dateKey);
    const kept = job[field].find(r => r.id === target.id);
    Object.assign(kept, values, { effectiveDate: dateKey });
  } else {
    job[field] = list.concat([{ id: newSalaryRecordId(), effectiveDate: dateKey, ...values }]);
  }
  normalizeSalaryHistory(job);
  job.salaryConfigured = true;
  closeSalaryRecordModal();
  if (isJob) {
    syncLatestSalaryFields(job);
    fillJobModalSalaryFields(job);
    renderJobSalaryRecords();
  } else {
    syncCurrentSalaryFields(settings);
    refreshSettingsSalaryInputs();
    renderSalaryRecords();
    persistSettings();
    updateAll();
  }
}

async function deleteSalaryRecord(target, id) {
  const isJob = target === 'job';
  const job = isJob ? jobModalDraft : settings;
  if (!job) return;
  const list = salaryRecordsOf(job);
  if (list.length <= 1) {
    showToast('至少保留一条调薪记录');
    return;
  }
  if (!(await showConfirm('删除这条调薪记录？对应月份的收入会按剩余记录重新计算。', {
    title: '删除调薪记录', okText: '删除'
  }))) return;
  job[salaryHistoryFieldOf(job.calcMode === 'hourly' ? 'hourly' : 'monthly')] = list.filter(r => r.id !== id);
  normalizeSalaryHistory(job);
  if (isJob) {
    syncLatestSalaryFields(job);
    fillJobModalSalaryFields(job);
    renderJobSalaryRecords();
  } else {
    syncCurrentSalaryFields(settings);
    refreshSettingsSalaryInputs();
    renderSalaryRecords();
    persistSettings();
    updateAll();
  }
}

// 补贴只能录入已经到来的月份，不允许提前录入未来月份
function isFutureMonth(monthKey) {
  return monthKey > currentMonthKey();
}

function shiftAllowanceMonth(delta) {
  const [y, m] = (allowanceMonth || currentMonthKey()).split('-').map(Number);
  const next = monthKeyOf(new Date(y, m - 1 + delta, 1));
  if (isFutureMonth(next)) {
    showToast('补贴只能录入到当前月份');
    return;
  }
  allowanceMonth = next;
  renderAllowance();
}

function jumpAllowanceMonth(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(monthKey || '')) return;
  if (isFutureMonth(monthKey)) {
    showToast('补贴只能录入到当前月份');
    return;
  }
  allowanceMonth = monthKey;
  renderAllowance();
}

function openAllowanceMonthPicker() {
  monthPickerTarget = 'allowance';
  openMonthPickerFor(allowanceMonth);
}

// 新增补贴的计税 / 同步开关：默认计税、下月同步
function syncAllowanceFormUI() {
  document.querySelectorAll('#allowanceTaxable .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.taxable === 'on') === allowanceTaxableDraft);
  });
  document.querySelectorAll('#allowanceRepeat .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.repeat === 'on') === allowanceRepeatDraft);
  });
}

function selectAllowanceTaxable(on) {
  allowanceTaxableDraft = !!on;
  syncAllowanceFormUI();
}

function selectAllowanceRepeat(on) {
  allowanceRepeatDraft = !!on;
  syncAllowanceFormUI();
}

function renderAllowance() {
  const label = document.getElementById('allowanceMonthLabel');
  if (!label) return;
  if (!/^\d{4}-\d{2}$/.test(allowanceMonth || '')) allowanceMonth = currentMonthKey();
  const [y, m] = allowanceMonth.split('-').map(Number);
  label.textContent = `${y} 年 ${m} 月`;
  const nextBtn = document.getElementById('allowanceNextMonthBtn');
  if (nextBtn) nextBtn.disabled = allowanceMonth >= currentMonthKey();
  syncAllowanceFormUI();

  const listEl = document.getElementById('allowanceList');
  const totalEl = document.getElementById('allowanceTotal');
  const rows = allowancesOfMonth(allowanceMonth);
  const total = allowanceTotalOfMonth(allowanceMonth);

  if (totalEl) {
    totalEl.textContent = `本月补贴合计 ${formatMoney(total)}`;
    totalEl.style.display = rows.length ? '' : 'none';
  }
  if (!listEl) return;
  if (!rows.length) {
    listEl.innerHTML = '<div class="allowance-empty">本月还没有补贴，填一笔加上</div>';
    return;
  }
  listEl.innerHTML = rows.map(a => {
    const meta = `计入应发工资 · ${a.taxable ? '参与个税测算' : '不计税'}` +
      (a.repeat ? ' · 每月同步' : '');
    const stopBtn = a.repeat
      ? `<button type="button" class="allowance-stop" onclick="stopAllowanceSync('${a.id}')" title="从当前查看月份起停止同步">停止同步</button>`
      : '';
    const delTitle = a.repeat ? '删除（含后续同步）' : '删除';
    return `
    <div class="overtime-item allowance-item">
      <button class="overtime-del" onclick="deleteAllowance('${a.id}')" title="${delTitle}">×</button>
      <div>
        <div class="overtime-date">${escapeLedgerText(a.name)}</div>
        <div class="overtime-meta">${meta}${stopBtn}</div>
      </div>
      <div class="overtime-amount">${formatMoney(a.amount)}</div>
    </div>`;
  }).join('');
}

function addAllowance() {
  if (isFutureMonth(allowanceMonth)) {
    showToast('补贴只能录入到当前月份');
    return;
  }
  const nameEl = document.getElementById('allowanceName');
  const amountEl = document.getElementById('allowanceAmount');
  if (!amountEl) return;
  const amount = Math.max(0, parseFloat(amountEl.value) || 0);
  if (!(amount > 0)) {
    showToast('请填写补贴金额');
    amountEl.focus();
    return;
  }
  const name = ((nameEl && nameEl.value) || '').trim().slice(0, 12) || '补贴';
  const repeat = allowanceRepeatDraft;
  allowances.push({
    id: newAllowanceId(),
    month: allowanceMonth,
    name,
    amount: Math.round(amount * 100) / 100,
    taxable: allowanceTaxableDraft,
    repeat,
    endMonth: ''
  });
  saveAllowances();
  if (nameEl) nameEl.value = '';
  amountEl.value = '';
  // 每条补贴单独选择计税与同步方式，添加后回到默认值（计税、同步下月）
  allowanceTaxableDraft = true;
  allowanceRepeatDraft = true;
  renderAllowance();
  updateAll();
  showToast(repeat ? '补贴已添加，下月起每月同步' : '补贴已添加');
}

// 停止同步：从当前查看的月份起不再生效，之前的月份保留
function stopAllowanceSync(id) {
  const item = allowances.find(a => a.id === id);
  if (!item || !item.repeat) return;
  const [y, m] = allowanceMonth.split('-').map(Number);
  const endMonth = monthKeyOf(new Date(y, m - 2, 1));
  if (endMonth < item.month) {
    // 起始月就停止，等价于删除整条补贴
    allowances = allowances.filter(a => a.id !== id);
  } else {
    item.endMonth = endMonth;
  }
  saveAllowances();
  renderAllowance();
  updateAll();
  showToast('已停止同步');
}

function deleteAllowance(id) {
  const idx = allowances.findIndex(a => a.id === id);
  if (idx < 0) return;
  allowances.splice(idx, 1);
  saveAllowances();
  renderAllowance();
  updateAll();
}

// ---------- 历史工作：收入补贴 ----------
// 补贴保存在每段工作自己的 allowances 中，与当前工作的全局补贴互不影响
function jobAllowanceList() {
  return jobModalDraft && Array.isArray(jobModalDraft.allowances) ? jobModalDraft.allowances : [];
}

// 历史工作补贴可选的月份范围：入职月 ~ min(离职月, 当前月)
function jobAllowanceMonthLimits() {
  const job = jobModalDraft;
  const hire = job ? parseDateKey(job.hireDate || '') : null;
  const end = job ? parseDateKey(job.endDate || '') : null;
  const current = currentMonthKey();
  let max = end ? monthKeyOf(end) : current;
  if (max > current) max = current;
  return { min: hire ? monthKeyOf(hire) : '', max };
}

// 补贴月份不能早于入职、晚于离职或未来
function validateJobAllowanceMonth(monthKey) {
  const limits = jobAllowanceMonthLimits();
  if (limits.min && monthKey < limits.min) {
    showToast('补贴只能从入职月份开始');
    return false;
  }
  if (monthKey > limits.max) {
    const end = jobModalDraft ? parseDateKey(jobModalDraft.endDate || '') : null;
    showToast(end && limits.max === monthKeyOf(end) ? '同步补贴只到离职月份' : '补贴只能录入到当前月份');
    return false;
  }
  return true;
}

function syncJobAllowanceFormUI() {
  document.querySelectorAll('#hjAllowanceTaxable .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.taxable === 'on') === jobAllowanceTaxableDraft);
  });
  document.querySelectorAll('#hjAllowanceRepeat .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.repeat === 'on') === jobAllowanceRepeatDraft);
  });
}

function selectJobAllowanceTaxable(on) {
  jobAllowanceTaxableDraft = !!on;
  syncJobAllowanceFormUI();
}

function selectJobAllowanceRepeat(on) {
  jobAllowanceRepeatDraft = !!on;
  syncJobAllowanceFormUI();
}

function shiftJobAllowanceMonth(delta) {
  const [y, m] = (jobAllowanceMonth || currentMonthKey()).split('-').map(Number);
  const next = monthKeyOf(new Date(y, m - 1 + delta, 1));
  if (!validateJobAllowanceMonth(next)) return;
  jobAllowanceMonth = next;
  renderJobAllowance();
}

function jumpJobAllowanceMonth(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(monthKey || '')) return;
  if (!validateJobAllowanceMonth(monthKey)) return;
  jobAllowanceMonth = monthKey;
  renderJobAllowance();
}

function openJobAllowanceMonthPicker() {
  monthPickerTarget = 'jobAllowance';
  openMonthPickerFor(jobAllowanceMonth);
}

function renderJobAllowance() {
  const label = document.getElementById('hjAllowanceMonthLabel');
  if (!label || !jobModalDraft) return;
  if (!/^\d{4}-\d{2}$/.test(jobAllowanceMonth || '')) jobAllowanceMonth = currentMonthKey();
  // 工作的入职 / 离职日期变化后，把查看月份收回到有效区间
  const limits = jobAllowanceMonthLimits();
  if (limits.min && jobAllowanceMonth < limits.min) jobAllowanceMonth = limits.min;
  if (jobAllowanceMonth > limits.max) jobAllowanceMonth = limits.max;
  const [y, m] = jobAllowanceMonth.split('-').map(Number);
  label.textContent = `${y} 年 ${m} 月`;
  const nextBtn = document.getElementById('hjAllowanceNextMonthBtn');
  if (nextBtn) nextBtn.disabled = jobAllowanceMonth >= limits.max;
  const prevBtn = document.getElementById('hjAllowancePrevMonthBtn');
  if (prevBtn) prevBtn.disabled = !!limits.min && jobAllowanceMonth <= limits.min;
  syncJobAllowanceFormUI();

  const rows = jobAllowanceList().filter(a => allowanceAppliesTo(a, jobAllowanceMonth));
  const totalEl = document.getElementById('hjAllowanceTotal');
  const listEl = document.getElementById('hjAllowanceList');
  const total = rows.reduce((sum, a) => sum + a.amount, 0);
  if (totalEl) {
    totalEl.textContent = `本月补贴合计 ${formatMoney(total)}`;
    totalEl.style.display = rows.length ? '' : 'none';
  }
  if (!listEl) return;
  if (!rows.length) {
    listEl.innerHTML = '<div class="allowance-empty">本月还没有补贴，填一笔加上</div>';
    return;
  }
  listEl.innerHTML = rows.map(a => {
    const meta = `计入应发工资 · ${a.taxable ? '参与个税测算' : '不计税'}` +
      (a.repeat ? ' · 每月同步' : '');
    const stopBtn = a.repeat
      ? `<button type="button" class="allowance-stop" onclick="stopJobAllowanceSync('${a.id}')" title="从当前查看月份起停止同步">停止同步</button>`
      : '';
    const delTitle = a.repeat ? '删除（含后续同步）' : '删除';
    return `
    <div class="overtime-item allowance-item">
      <button class="overtime-del" onclick="deleteJobAllowance('${a.id}')" title="${delTitle}">×</button>
      <div>
        <div class="overtime-date">${escapeLedgerText(a.name)}</div>
        <div class="overtime-meta">${meta}${stopBtn}</div>
      </div>
      <div class="overtime-amount">${formatMoney(a.amount)}</div>
    </div>`;
  }).join('');
}

function addJobAllowance() {
  if (!jobModalDraft) return;
  if (!validateJobAllowanceMonth(jobAllowanceMonth)) return;
  const nameEl = document.getElementById('hjAllowanceName');
  const amountEl = document.getElementById('hjAllowanceAmount');
  if (!amountEl) return;
  const amount = Math.max(0, parseFloat(amountEl.value) || 0);
  if (!(amount > 0)) {
    showToast('请填写补贴金额');
    amountEl.focus();
    return;
  }
  const name = ((nameEl && nameEl.value) || '').trim().slice(0, 12) || '补贴';
  const repeat = jobAllowanceRepeatDraft;
  jobModalDraft.allowances = jobAllowanceList().concat([{
    id: newAllowanceId(),
    month: jobAllowanceMonth,
    name,
    amount: Math.round(amount * 100) / 100,
    taxable: jobAllowanceTaxableDraft,
    repeat,
    endMonth: ''
  }]);
  if (nameEl) nameEl.value = '';
  amountEl.value = '';
  jobAllowanceTaxableDraft = true;
  jobAllowanceRepeatDraft = true;
  renderJobAllowance();
  showToast(repeat ? '补贴已添加，下月起每月同步' : '补贴已添加');
}

// 停止同步：从当前查看的月份起不再生效，之前的月份保留
function stopJobAllowanceSync(id) {
  if (!jobModalDraft) return;
  const list = jobAllowanceList();
  const item = list.find(a => a.id === id);
  if (!item || !item.repeat) return;
  const [y, m] = jobAllowanceMonth.split('-').map(Number);
  const endMonth = monthKeyOf(new Date(y, m - 2, 1));
  if (endMonth < item.month) {
    jobModalDraft.allowances = list.filter(a => a.id !== id);
  } else {
    item.endMonth = endMonth;
  }
  renderJobAllowance();
  showToast('已停止同步');
}

function deleteJobAllowance(id) {
  if (!jobModalDraft) return;
  jobModalDraft.allowances = jobAllowanceList().filter(a => a.id !== id);
  renderJobAllowance();
}

// ============ 历史工作弹窗 ============
// 历史工作录入弹窗：字段与当前工作保持一致，并额外提供离职日期
function setJobModalSeg(containerId, attr, value) {
  document.querySelectorAll(`#${containerId} .seg-btn`).forEach(b => {
    b.classList.toggle('active', b.dataset[attr] === value);
  });
}

function jobModalWorkDayMode() {
  const btn = document.querySelector('#hjWorkDayMode .seg-btn.active');
  return btn ? btn.dataset.mode : 'double';
}

function jobModalCommuteMode() {
  const btn = document.querySelector('#hjCommuteMode .seg-btn.active');
  return btn ? btn.dataset.mode : 'total';
}

function jobModalCommuteOn() {
  const btn = document.querySelector('#hjCommuteInHourly .seg-btn.active');
  return btn ? btn.dataset.on === 'on' : false;
}

// 历史工作的计算方式：固定月薪 / 累计工时
function jobModalCalcMode() {
  const btn = document.querySelector('#hjCalcMode .seg-btn.active');
  return btn && btn.dataset.mode === 'hourly' ? 'hourly' : 'monthly';
}

// 同一个输入框承载月薪 / 时薪：切换前先把当前值写回草稿，再展示另一套字段
function selectJobModalCalcMode(mode) {
  if (!jobModalDraft) return;
  const next = mode === 'hourly' ? 'hourly' : 'monthly';
  const input = document.getElementById('hjSalary');
  const v = Math.max(0, parseFloat(input.value) || 0);
  if (jobModalCalcMode() === 'hourly') jobModalDraft.hourlyRate = v;
  else jobModalDraft.monthlySalary = v;
  jobModalDraft.calcMode = next;
  setJobModalSeg('hjCalcMode', 'mode', next);
  // 切换后基数与调薪记录都取新模式自己的那套
  const list = salaryRecordsOf(jobModalDraft);
  if (list.length) {
    const latest = list[list.length - 1];
    jobModalDraft.socialBase = latest.socialBase;
    jobModalDraft.fundBase = latest.fundBase;
  }
  fillJobModalSalaryFields(jobModalDraft);
  renderJobSalaryRecords();
}

function syncJobModalSalaryInput() {
  const hourly = jobModalCalcMode() === 'hourly';
  const label = document.getElementById('hjSalaryLabel');
  const input = document.getElementById('hjSalary');
  if (label) label.textContent = hourly ? '税前时薪 (¥/小时)' : '税前月薪 (¥)';
  if (!input) return;
  const v = hourly
    ? (parseFloat(jobModalDraft && jobModalDraft.hourlyRate) || 0)
    : (parseFloat(jobModalDraft && jobModalDraft.monthlySalary) || 0);
  input.value = v > 0 ? v : '';
  input.placeholder = hourly ? '例如：30' : '例如：3000';
}

// 计算弹窗里「每月工作天数」：按离职日期（没有则入职日期）所在月份折算
function updateJobModalWorkDays() {
  const el = document.getElementById('hjWorkDays');
  if (!el) return;
  const hire = parseDateKey(document.getElementById('hjHireDate').value);
  const end = parseDateKey(document.getElementById('hjEndDate').value);
  const ref = end || hire || new Date();
  const mode = jobModalWorkDayMode();
  const days = countWorkdaysInMonthFor(ref.getFullYear(), ref.getMonth(), jobModalDraft || settings, mode);
  el.value = Math.max(1, days);
}

function updateJobModalRegularDate() {
  const el = document.getElementById('hjRegularDate');
  if (!el) return;
  const hire = document.getElementById('hjHireDate').value;
  const months = parseFloat(document.getElementById('hjProbationMonths').value);
  el.value = (hire && months > 0) ? formatDateSlash(addMonths(hire, months)) : '';
}

function updateJobModalCommuteUI() {
  const on = jobModalCommuteOn();
  const split = jobModalCommuteMode() === 'split';
  document.getElementById('hjCommuteTotalField').style.display = (on && !split) ? '' : 'none';
  document.getElementById('hjCommuteMorningField').style.display = (on && split) ? '' : 'none';
  document.getElementById('hjCommuteEveningField').style.display = (on && split) ? '' : 'none';
  ['hjCommuteMinutes', 'hjCommuteMorning', 'hjCommuteEvening'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.disabled = !on;
  });
  const hint = document.getElementById('hjCommuteHint');
  if (hint) {
    hint.textContent = on
      ? '通勤会计入时薪分母；往返分开填写时，去程、返程各自计时'
      : '未纳入时薪折算时，只按每日工作时间计算';
  }
}

function selectJobModalWorkDayMode(mode) {
  if (!jobModalDraft) return;
  jobModalDraft.workDayMode = mode;
  setJobModalSeg('hjWorkDayMode', 'mode', mode);
  updateJobModalWorkDays();
}

function selectJobModalCommuteInHourly(on) {
  if (!jobModalDraft) return;
  jobModalDraft.commuteInHourly = !!on;
  setJobModalSeg('hjCommuteInHourly', 'on', on ? 'on' : 'off');
  updateJobModalCommuteUI();
}

function selectJobModalCommuteMode(mode) {
  if (!jobModalDraft) return;
  const next = mode === 'split' ? 'split' : 'total';
  const prev = jobModalDraft.commuteInputMode === 'split' ? 'split' : 'total';
  jobModalDraft.commuteInputMode = next;
  setJobModalSeg('hjCommuteMode', 'mode', next);
  // 与设置页一致：切换方式时用已有数据互填，避免重复录入
  if (next !== prev) {
    if (next === 'split') {
      const total = Math.max(0, parseFloat(document.getElementById('hjCommuteMinutes').value) || 0);
      const half = Math.round(total / 2);
      document.getElementById('hjCommuteMorning').value = half || '';
      document.getElementById('hjCommuteEvening').value = Math.max(0, total - half) || '';
    } else {
      const total = Math.max(0, parseFloat(document.getElementById('hjCommuteMorning').value) || 0)
        + Math.max(0, parseFloat(document.getElementById('hjCommuteEvening').value) || 0);
      document.getElementById('hjCommuteMinutes').value = total || '';
    }
  }
  updateJobModalCommuteUI();
}

// 把历史工作草稿填入弹窗
function fillJobHistoryModal(job) {
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.value = v;
  };
  // 已有调薪记录时，主薪资 / 基数展示当前计算方式最新的一条
  normalizeSalaryHistory(job);
  syncLatestSalaryFields(job);
  // 收入补贴：历史工作使用自己的记录，默认定位到离职月（不超过当前月）
  job.allowances = normalizeAllowances(job.allowances || []);
  const allowanceRef = parseDateKey(job.endDate || '') || new Date();
  const allowanceLimits = jobAllowanceMonthLimits();
  jobAllowanceMonth = monthKeyOf(allowanceRef);
  if (allowanceLimits.min && jobAllowanceMonth < allowanceLimits.min) jobAllowanceMonth = allowanceLimits.min;
  if (jobAllowanceMonth > allowanceLimits.max) jobAllowanceMonth = allowanceLimits.max;
  jobAllowanceTaxableDraft = true;
  jobAllowanceRepeatDraft = true;
  set('hjName', job.name || '');
  set('hjHireDate', formatDateSlash(job.hireDate || ''));
  set('hjEndDate', formatDateSlash(job.endDate || ''));
  setJobModalSeg('hjCalcMode', 'mode', job.calcMode === 'hourly' ? 'hourly' : 'monthly');
  syncJobModalSalaryInput();
  set('hjProbationMonths', job.probationMonths || '');
  set('hjProbationRatio', job.probationRatio === undefined ? DEFAULTS.probationRatio : job.probationRatio);
  set('hjStartTime', job.startTime || DEFAULTS.startTime);
  set('hjEndTime', job.endTime || DEFAULTS.endTime);
  set('hjLunchStart', job.lunchStart || DEFAULTS.lunchStart);
  set('hjLunchEnd', job.lunchEnd || DEFAULTS.lunchEnd);
  set('hjCommuteMinutes', job.commuteMinutes > 0 ? job.commuteMinutes : '');
  set('hjCommuteMorning', job.commuteMorning > 0 ? job.commuteMorning : '');
  set('hjCommuteEvening', job.commuteEvening > 0 ? job.commuteEvening : '');
  set('hjSocialBase', job.socialBase > 0 ? job.socialBase : '');
  set('hjFundBase', job.fundBase > 0 ? job.fundBase : '');
  set('hjPensionRate', job.pensionRate === undefined ? DEFAULTS.pensionRate : job.pensionRate);
  set('hjMedicalRate', job.medicalRate === undefined ? DEFAULTS.medicalRate : job.medicalRate);
  set('hjUnemploymentRate', job.unemploymentRate === undefined ? DEFAULTS.unemploymentRate : job.unemploymentRate);
  set('hjFundRate', job.fundRate === undefined ? DEFAULTS.fundRate : job.fundRate);
  set('hjMedicalExtra', job.medicalExtra > 0 ? job.medicalExtra : '');
  SPECIAL_ITEMS.forEach(it => set('hj' + it.key[0].toUpperCase() + it.key.slice(1), job[it.key] > 0 ? job[it.key] : ''));
  setJobModalSeg('hjWorkDayMode', 'mode', job.workDayMode || 'double');
  setJobModalSeg('hjCommuteInHourly', 'on', job.commuteInHourly ? 'on' : 'off');
  setJobModalSeg('hjCommuteMode', 'mode', job.commuteInputMode === 'split' ? 'split' : 'total');
  updateJobModalRegularDate();
  updateJobModalWorkDays();
  updateJobModalCommuteUI();
  renderJobSalaryRecords();
  renderJobAllowance();
}

// 从弹窗读取历史工作
function readJobHistoryModal() {
  const job = jobModalDraft || snapshotJob(settings);
  const num = (id, fallback) => {
    const v = parseFloat(document.getElementById(id).value);
    return isNaN(v) ? fallback : v;
  };
  job.name = document.getElementById('hjName').value.trim();
  job.hireDate = document.getElementById('hjHireDate').value || '';
  job.endDate = document.getElementById('hjEndDate').value || '';
  job.calcMode = jobModalCalcMode();
  // 薪资下限 0.01（月薪 / 时薪同一输入框）
  const salaryVal = Math.max(0, num('hjSalary', 0));
  const salaryFloor = salaryVal > 0 ? Math.max(0.01, salaryVal) : 0;
  if (job.calcMode === 'hourly') job.hourlyRate = salaryFloor;
  else job.monthlySalary = salaryFloor;
  job.workDayMode = jobModalWorkDayMode();
  job.workDaysPerMonth = Math.max(1, num('hjWorkDays', DEFAULTS.workDaysPerMonth));
  job.probationMonths = Math.max(0, num('hjProbationMonths', 0));
  job.probationRatio = num('hjProbationRatio', DEFAULTS.probationRatio);
  job.regularDate = getRegularDateOf(job);
  job.startTime = document.getElementById('hjStartTime').value || DEFAULTS.startTime;
  job.endTime = document.getElementById('hjEndTime').value || DEFAULTS.endTime;
  job.lunchStart = document.getElementById('hjLunchStart').value || DEFAULTS.lunchStart;
  job.lunchEnd = document.getElementById('hjLunchEnd').value || DEFAULTS.lunchEnd;
  job.commuteInHourly = jobModalCommuteOn();
  job.commuteInputMode = jobModalCommuteMode();
  job.commuteMorning = Math.max(0, num('hjCommuteMorning', 0));
  job.commuteEvening = Math.max(0, num('hjCommuteEvening', 0));
  job.commuteMinutes = job.commuteInputMode === 'split'
    ? job.commuteMorning + job.commuteEvening
    : Math.max(0, num('hjCommuteMinutes', 0));
  job.socialBase = num('hjSocialBase', 0);
  job.fundBase = num('hjFundBase', 0);
  // 调薪记录：只维护当前计算方式的一套；没有记录时按入职日期生成初始记录，
  // 已有记录时主输入框视为最新一条的修正，另一套模式的数据保持不动
  normalizeSalaryHistory(job);
  const salaryField = salaryHistoryFieldOf(job.calcMode);
  const activeRecords = Array.isArray(job[salaryField]) ? job[salaryField] : [];
  if (!activeRecords.length) {
    job[salaryField] = [{
      id: newSalaryRecordId(),
      effectiveDate: job.hireDate || fmtDateKey(new Date()),
      calcMode: job.calcMode,
      monthlySalary: job.calcMode === 'hourly' ? 0 : salaryFloor,
      hourlyRate: job.calcMode === 'hourly' ? salaryFloor : 0,
      socialBase: Math.max(0, job.socialBase || 0),
      fundBase: Math.max(0, job.fundBase || 0)
    }];
  } else {
    const latest = activeRecords[activeRecords.length - 1];
    latest.calcMode = job.calcMode;
    latest.monthlySalary = job.calcMode === 'hourly' ? 0 : salaryFloor;
    latest.hourlyRate = job.calcMode === 'hourly' ? salaryFloor : 0;
    latest.socialBase = Math.max(0, job.socialBase || 0);
    latest.fundBase = Math.max(0, job.fundBase || 0);
  }
  normalizeSalaryHistory(job);
  alignSingleSalaryRecord(job);
  job.pensionRate = num('hjPensionRate', DEFAULTS.pensionRate);
  job.medicalRate = num('hjMedicalRate', DEFAULTS.medicalRate);
  job.unemploymentRate = num('hjUnemploymentRate', DEFAULTS.unemploymentRate);
  job.fundRate = num('hjFundRate', DEFAULTS.fundRate);
  job.medicalExtra = Math.max(0, num('hjMedicalExtra', 0));
  SPECIAL_ITEMS.forEach(it => {
    const key = 'hj' + it.key[0].toUpperCase() + it.key.slice(1);
    job[it.key] = num(key, 0);
  });
  // 大小周历史数据沿用原来的基准周；首次配置时以今天所在周为基准
  if (job.workDayMode === 'bigsmall' && !job.bigSmallWeekStart) {
    job.bigSmallWeekStart = fmtDateKey(weekStart(new Date()));
  }
  return job;
}

function openJobHistoryModal(draft, isNew) {
  jobModalDraft = draft;
  jobModalIsNew = !!isNew;
  const overlay = document.getElementById('jobHistoryModal');
  if (!overlay) return;
  overlay.classList.add('show');
  overlay.scrollTop = 0;
  // 先让弹窗完成布局，再写入日期，避免移动端原生日期控件按隐藏时的宽度换行
  void overlay.offsetWidth;
  fillJobHistoryModal(draft);
}

function closeJobHistoryModal() {
  closeSalaryRecordModal();
  const overlay = document.getElementById('jobHistoryModal');
  if (overlay) overlay.classList.remove('show');
  jobModalDraft = null;
  jobModalIsNew = false;
}

function saveJobHistoryModal() {
  if (!jobModalDraft) return;
  const job = readJobHistoryModal();
  const hire = parseDateKey(job.hireDate);
  const end = parseDateKey(job.endDate);
  if (!hire) { showToast('请选择入职日期'); return; }
  if (!end) { showToast('请选择离职日期'); return; }
  if (end < hire) { showToast('离职日期不能早于入职日期'); return; }
  if (job.calcMode === 'hourly') {
    if (!(job.hourlyRate > 0)) { showToast('请填写税前时薪'); return; }
  } else if (!(job.monthlySalary > 0)) { showToast('请填写税前月薪'); return; }

  const isNew = jobModalIsNew;
  if (isNew) {
    jobHistory.push(job);
  } else {
    const idx = jobHistory.findIndex(j => j.id === job.id);
    if (idx >= 0) jobHistory[idx] = job;
    else jobHistory.push(job);
  }
  saveJobHistory();
  closeJobHistoryModal();
  renderMyJobs();
  invalidateJobCaches();
  updateAll();
  showToast(isNew ? '已添加历史工作' : '历史工作已保存');
}

// 新增一段历史工作：沿用当前工作的作息 / 通勤 / 税后参数，薪资与起止日期留空待填
function addHistoryJob() {
  const draft = snapshotJob(settings);
  draft.id = newJobId();
  draft.name = '';
  if (draft.calcMode === 'hourly') draft.hourlyRate = '';
  else draft.monthlySalary = '';
  draft.hireDate = '';
  draft.endDate = '';
  draft.regularDate = '';
  draft.salaryHistory = [];
  draft.hourlySalaryHistory = [];
  draft.allowances = [];
  openJobHistoryModal(draft, true);
}

// ---------- 添加工作：先选类型 ----------
function openJobKindChooser() {
  const overlay = document.getElementById('jobKindModal');
  if (overlay) overlay.classList.add('show');
}

function closeJobKindChooser() {
  const overlay = document.getElementById('jobKindModal');
  if (overlay) overlay.classList.remove('show');
}

function chooseAddSideJob() {
  closeJobKindChooser();
  activeJobEditor = 'side';
  activeSideJobId = '';
  fillSideJobEditor(null);
  syncJobEditorVisibility();
  renderMyJobs();
  scrollJobEditorIntoView('sideJobEditor');
}

function chooseAddHistoryJob() {
  closeJobKindChooser();
  addHistoryJob();
}

// ---------- 副业参数区 ----------
function fillSideJobEditor(job) {
  sideJobDraftWorkMode = job ? (job.workDayMode || 'custom') : SIDE_JOB_DEFAULTS.workDayMode;
  sideJobDraftBigSmallType = job && job.bigSmallWeekType === 'small' ? 'small' : 'big';
  sideJobDraftWorkdays = job ? [...job.workdays] : [...SIDE_JOB_DEFAULTS.workdays];
  sideJobDraftCalendars = job && job.customWorkCalendars ? JSON.parse(JSON.stringify(job.customWorkCalendars)) : {};
  const title = document.getElementById('sideJobEditorTitle');
  if (title) title.textContent = job ? '副业参数' : '新增副业';
  const setVal = (elId, v) => {
    const el = document.getElementById(elId);
    if (el) el.value = v;
  };
  setVal('sideJobName', job ? job.name : '');
  setVal('sideJobRate', job && job.hourlyRate > 0 ? job.hourlyRate : '');
  // 新增副业默认从今天开始，编辑时展示已保存的开始日期
  setVal('sideJobStartDate', job ? job.startDate : fmtDateKey(new Date()));
  setVal('sideJobStart', job ? job.startTime : SIDE_JOB_DEFAULTS.startTime);
  setVal('sideJobEnd', job ? job.endTime : SIDE_JOB_DEFAULTS.endTime);
  syncSideJobWorkModeUI();
}

// 副业通勤（设置页「通勤时间」内，按副业逐个设置；没有副业时不展示）
function sideCommuteFieldId(suffix, id) {
  return 'sideCommute' + suffix + '_' + id;
}

function sideCommuteJobOf(id) {
  return sideJobs.find(j => j.id === id) || null;
}

function sideCommuteNumVal(v) {
  const n = Math.max(0, parseFloat(v) || 0);
  return n > 0 ? n : '';
}

function sideCommuteBlockHtml(job) {
  const id = job.id;
  // 计时方式与主业共用同一套设置
  const split = (settings.commuteInputMode || DEFAULTS.commuteInputMode) === 'split';
  return `
    <div class="settings-subhead">副业通勤 · ${escapeLedgerText(job.name || '副业')}</div>
    <div class="settings-grid">
      <div class="field-group" style="grid-column:1/-1;${split ? ' display:none' : ''}">
        <label>每日通勤合计 (分钟)</label>
        <input type="number" step="5" min="0" placeholder="0" id="${sideCommuteFieldId('Minutes', id)}" value="${sideCommuteNumVal(job.commuteMinutes)}" oninput="onSideCommuteInput('${id}')">
      </div>
      <div class="field-group" style="${split ? '' : 'display:none'}">
        <label>去程 (分钟)</label>
        <input type="number" step="5" min="0" placeholder="0" id="${sideCommuteFieldId('Morning', id)}" value="${sideCommuteNumVal(job.commuteMorning)}" oninput="onSideCommuteInput('${id}')">
      </div>
      <div class="field-group" style="${split ? '' : 'display:none'}">
        <label>返程 (分钟)</label>
        <input type="number" step="5" min="0" placeholder="0" id="${sideCommuteFieldId('Evening', id)}" value="${sideCommuteNumVal(job.commuteEvening)}" oninput="onSideCommuteInput('${id}')">
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <div class="field-hint" id="${sideCommuteFieldId('Hint', id)}"></div>
      </div>
    </div>`;
}

function renderSideCommuteList() {
  const box = document.getElementById('sideCommuteList');
  if (!box) return;
  box.innerHTML = sideJobs.length ? sideJobs.map(job => sideCommuteBlockHtml(job)).join('') : '';
  sideJobs.forEach(job => updateSideCommuteHint(job.id));
}

function onSideCommuteInput(id) {
  const job = sideCommuteJobOf(id);
  if (!job) return;
  const read = suffix => Math.max(0, parseFloat((document.getElementById(sideCommuteFieldId(suffix, id)) || {}).value) || 0);
  job.commuteMinutes = read('Minutes');
  job.commuteMorning = read('Morning');
  job.commuteEvening = read('Evening');
  saveSideJobs();
  updateSideCommuteHint(id);
  renderMyJobs();
}

// 提示：跟随上方「纳入时薪计算」总开关，按「关闭 / 合计 / 往返」合并成一条
function updateSideCommuteHint(id) {
  const job = sideCommuteJobOf(id);
  const hint = document.getElementById(sideCommuteFieldId('Hint', id));
  if (!job || !hint) return;
  const workMinutes = sideJobShiftBounds(job, new Date()).workMinutes;
  if (!settings.commuteInHourly) {
    hint.textContent = `未纳入计时：只按每日 ${fmtDurationMinutes(workMinutes)} 折算；开启上方「纳入时薪计算」后通勤会并入副业计时`;
    return;
  }
  const morning = Math.max(0, parseFloat(job.commuteMorning) || 0);
  const evening = Math.max(0, parseFloat(job.commuteEvening) || 0);
  if ((settings.commuteInputMode || DEFAULTS.commuteInputMode) === 'split') {
    const total = morning + evening;
    hint.textContent = total > 0
      ? `往返：分别填去程、返程分钟；当前每天 ${fmtDurationMinutes(workMinutes)} 工作 + ${fmtDurationMinutes(morning)} 去程 + ${fmtDurationMinutes(evening)} 返程，共 ${fmtDurationMinutes(workMinutes + total)} 折算时薪`
      : '往返：分别填去程、返程分钟；当前通勤为 0，暂不影响副业计时';
    return;
  }
  const total = Math.max(0, parseFloat(job.commuteMinutes) || 0);
  hint.textContent = total > 0
    ? `合计：填一天往返总分钟，自动往返各半；当前每天 ${fmtDurationMinutes(workMinutes)} 工作 + ${fmtDurationMinutes(total)} 通勤，共 ${fmtDurationMinutes(workMinutes + total)} 折算时薪`
    : '合计：填一天往返总分钟，自动往返各半；当前通勤为 0，暂不影响副业计时';
}

// 副业休息制度：双休 / 单休 / 大小周 / 自定义日历
function selectSideJobWorkMode(mode) {
  sideJobDraftWorkMode = mode;
  if (mode === 'double') sideJobDraftWorkdays = [1, 2, 3, 4, 5];
  else if (mode === 'single') sideJobDraftWorkdays = [1, 2, 3, 4, 5, 6];
  else if (mode === 'bigsmall') sideJobDraftWorkdays = sideJobDraftBigSmallType === 'small' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
  syncSideJobWorkModeUI();
  // 自定义沿用主业的日历弹窗，直接选具体上班日期
  if (mode === 'custom') openSideJobCalendar();
}

function selectSideJobBigSmallWeek(type) {
  sideJobDraftBigSmallType = type === 'small' ? 'small' : 'big';
  sideJobDraftWorkdays = sideJobDraftBigSmallType === 'small' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
  syncSideJobWorkModeUI();
}

function syncSideJobWorkModeUI() {
  document.querySelectorAll('#sideJobWorkMode .seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === sideJobDraftWorkMode);
  });
  document.querySelectorAll('#sideJobBigSmallWeek .seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.week === sideJobDraftBigSmallType);
  });
  const bigGroup = document.getElementById('sideJobBigSmallGroup');
  if (bigGroup) bigGroup.style.display = sideJobDraftWorkMode === 'bigsmall' ? '' : 'none';
  const daysGroup = document.getElementById('sideJobDaysGroup');
  if (daysGroup) daysGroup.style.display = sideJobDraftWorkMode === 'custom' ? '' : 'none';
  renderSideJobDays();
}

// 自定义日历提示：展示本月已选上班天数，未选择时按周一至周五兜底
function renderSideJobDays() {
  const hint = document.getElementById('sideJobDaysHint');
  if (!hint) return;
  const mk = currentMonthKey();
  const dates = sideJobDraftCalendars[mk] || [];
  hint.textContent = dates.length
    ? `本月已选 ${dates.length} 天上班 · 点击「自定义」可重新选择，各月日历分别保存`
    : '尚未选择本月上班日，暂按周一至周五；点击「自定义」打开日历选择';
}

function saveSideJob() {
  const rateInput = document.getElementById('sideJobRate');
  const rate = parseFloat(rateInput && rateInput.value);
  if (!(rate > 0)) { showToast('请填写到手时薪'); return; }
  if (sideJobDraftWorkMode === 'custom' && !sideJobDraftWorkdays.length) {
    showToast('请至少选择一个上班日');
    return;
  }
  const nameInput = document.getElementById('sideJobName');
  const startDateInput = document.getElementById('sideJobStartDate');
  const startInput = document.getElementById('sideJobStart');
  const endInput = document.getElementById('sideJobEnd');
  const existing = activeSideJobId ? sideJobs.find(j => j.id === activeSideJobId) : null;
  // 开始日期必填，不允许保存空值
  const startDateKey = startDateInput && parseDateKey(startDateInput.value)
    ? startDateInput.value.trim()
    : '';
  if (!startDateKey) { showToast('请选择副业开始日期'); return; }
  const mode = sideJobDraftWorkMode;
  // 双休 / 单休 / 大小周由制度推导上班日，自定义沿用勾选的星期
  const derivedDays = mode === 'double' ? [1, 2, 3, 4, 5]
    : mode === 'single' ? [1, 2, 3, 4, 5, 6]
    : mode === 'bigsmall' ? (sideJobDraftBigSmallType === 'small' ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5])
    : sideJobDraftWorkdays;
  const job = {
    id: activeSideJobId || newSideJobId(),
    name: (nameInput && nameInput.value.trim()) || '副业',
    startDate: startDateKey,
    hourlyRate: rate,
    workDayMode: mode,
    workdays: [...new Set(derivedDays)].sort((a, b) => a - b),
    // 自定义日历逐月保存，未选择时按上面的兜底星期计算
    customWorkCalendars: JSON.parse(JSON.stringify(sideJobDraftCalendars)),
    bigSmallWeekType: sideJobDraftBigSmallType,
    bigSmallWeekStart: mode === 'bigsmall'
      ? ((existing && existing.bigSmallWeekStart) || fmtDateKey(weekStart(new Date())))
      : '',
    startTime: (startInput && startInput.value) || SIDE_JOB_DEFAULTS.startTime,
    endTime: (endInput && endInput.value) || SIDE_JOB_DEFAULTS.endTime,
    // 通勤开关与计时方式统一来自设置页，这里只保留各副业自己的通勤时长
    commuteMinutes: Math.max(0, parseFloat(existing && existing.commuteMinutes) || 0),
    commuteMorning: Math.max(0, parseFloat(existing && existing.commuteMorning) || 0),
    commuteEvening: Math.max(0, parseFloat(existing && existing.commuteEvening) || 0)
  };
  const idx = sideJobs.findIndex(j => j.id === job.id);
  if (idx >= 0) sideJobs[idx] = job;
  else sideJobs.push(job);
  saveSideJobs();
  activeJobEditor = 'side';
  activeSideJobId = job.id;
  fillSideJobEditor(job);
  syncJobEditorVisibility();
  renderMyJobs();
  renderSideCommuteList();
  showToast(idx >= 0 ? '副业已保存' : '已添加副业');
}

async function deleteSideJob(id) {
  const job = sideJobs.find(j => j.id === id);
  if (!job) return;
  if (!(await showConfirm(`删除副业「${job.name || '副业'}」？`, { title: '删除副业', okText: '删除' }))) return;
  sideJobs = sideJobs.filter(j => j.id !== id);
  saveSideJobs();
  renderSideCommuteList();
  if (activeJobEditor === 'side' && activeSideJobId === id) {
    selectMainJobEditor();
  } else {
    renderMyJobs();
  }
}

// 跳槽：一键把当前工作归档为历史工作，当前工作顺延到明天开始，等待填写新工作
async function archiveCurrentJob() {
  const today = fmtDateKey(new Date());
  if (jobModalDraft) {
    showToast('先完成历史工作录入');
    return;
  }
  const hireD = parseDateKey(settings.hireDate);
  const todayD = parseDateKey(today);
  if (hireD && todayD && hireD > todayD) {
    showToast('当前工作还没开始，无需归档');
    return;
  }
  if (!(await showConfirm('把当前工作归档到历史？归档后当前工作会从明天开始，作为一段新的工作，记得重新填写新工作的月薪与入职时间。', {
    title: '归档当前工作', okText: '归档'
  }))) return;

  const job = snapshotJob(settings);
  job.id = newJobId();
  job.name = settings.companyName || '';
  job.endDate = today;
  // 归档时把这段工作期间内生效的补贴一并快照到历史工作
  job.allowances = allowancesForJobPeriod(job.hireDate, today);
  jobHistory.push(job);
  saveJobHistory();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  settings.hireDate = fmtDateKey(tomorrow);
  settings.regularDate = getRegularDateOf(settings);
  settings.companyName = '';
  // 新工作重新开始，清空两套调薪记录，填入新薪资时再生成初始记录
  settings.salaryHistory = [];
  settings.hourlySalaryHistory = [];
  settings.salaryConfigured = false;
  try { localStorage.setItem('qianxwk_settings', JSON.stringify(settings)); } catch (e) { /* 写入失败不影响使用 */ }

  invalidateJobCaches();
  fillSettingsForm();
  // 归档后参数区切回主工作，方便直接填写新工作的薪资与入职时间
  selectMainJobEditor();
  scrollJobEditorIntoView('currentJobEditor');
  updateAll();
  showToast('已归档，当前工作已从明天开始，请填写新工作信息');
}

function editHistoryJob(id) {
  const job = jobHistory.find(j => j.id === id);
  if (!job) return;
  // 编辑副本，取消时不影响原记录
  openJobHistoryModal({
    ...job,
    customWorkDates: [...(job.customWorkDates || [])],
    customWorkCalendars: JSON.parse(JSON.stringify(job.customWorkCalendars || {})),
    salaryHistory: JSON.parse(JSON.stringify(job.salaryHistory || [])),
    hourlySalaryHistory: JSON.parse(JSON.stringify(job.hourlySalaryHistory || [])),
    allowances: JSON.parse(JSON.stringify(job.allowances || [])),
    tieredRateTiers: (job.tieredRateTiers || []).map(t => ({ ...t }))
  }, false);
}

async function deleteHistoryJob(id) {
  const job = jobHistory.find(j => j.id === id);
  if (!job) return;
  if (!(await showConfirm(`删除历史工作「${job.name || jobPeriodLabel(job)}」？删除后相关统计会重新计算。`, {
    title: '删除历史工作', okText: '删除'
  }))) return;
  jobHistory = jobHistory.filter(j => j.id !== id);
  saveJobHistory();
  if (jobModalDraft && jobModalDraft.id === id) closeJobHistoryModal();
  renderMyJobs();
  invalidateJobCaches();
  updateAll();
}

// ============ 计算 ============
// 个税税率表（综合所得年度税率；累计预扣法下，全年税额与按年计算一致）
const IIT_BRACKETS = [
  { limit: 36000,   rate: 0.03, quick: 0 },
  { limit: 144000,  rate: 0.10, quick: 2520 },
  { limit: 300000,  rate: 0.20, quick: 16920 },
  { limit: 420000,  rate: 0.25, quick: 31920 },
  { limit: 660000,  rate: 0.30, quick: 52920 },
  { limit: 960000,  rate: 0.35, quick: 85920 },
  { limit: Infinity, rate: 0.45, quick: 181920 }
];
const IIT_THRESHOLD_MONTHLY = 5000; // 个税起征点（元/月）
const STANDARD_MONTH_DAYS = 21.75;  // 首月工资折算用的月计薪天数

function calcIIT(annualTaxable) {
  if (!(annualTaxable > 0)) return 0;
  const b = IIT_BRACKETS.find(x => annualTaxable <= x.limit);
  return annualTaxable * b.rate - b.quick;
}

// 单月五险一金个人部分：缴费基数留空（<=0）时按整月工资计算（首月折算不影响缴费基数）
function calcMonthlyInsurance(gross, o, baseGross) {
  const base = baseGross === undefined ? gross : baseGross;
  const socialBase = o.socialBase > 0 ? o.socialBase : base;
  const fundBase = o.fundBase > 0 ? o.fundBase : base;
  // 大额医疗互助是固定金额，不与缴费基数挂钩（如北京按医疗 2% + 3 元）
  const social = socialBase * (o.pensionRate + o.medicalRate + o.unemploymentRate) / 100
    + Math.max(0, o.medicalExtra || 0);
  const fund = fundBase * o.fundRate / 100;
  return { social, fund, insurance: social + fund };
}

// 「yyyy-MM-dd」或「yyyy/MM/dd」-> 本地日期，非法返回 null
function parseDateKey(str) {
  const m = /^(\d{4})[-\/](\d{2})[-\/](\d{2})$/.exec(str || '');
  if (!m) return null;
  const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
  return isNaN(d.getTime()) ? null : d;
}

// ============ 每月补贴 ============
function newAllowanceId() {
  return 'allowance_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

// 兼容历史 / 手工修改的数据：月份非法或金额非正的记录直接丢弃；旧数据默认计税、不重复
function normalizeAllowances(list) {
  if (!Array.isArray(list)) return [];
  return list.map(a => {
    if (!a || typeof a !== 'object') return null;
    const month = /^\d{4}-\d{2}$/.test(a.month || '') ? a.month : '';
    const amount = parseFloat(a.amount);
    if (!month || !(amount > 0)) return null;
    const repeat = a.repeat === true;
    const endMonth = /^\d{4}-\d{2}$/.test(a.endMonth || '') ? a.endMonth : '';
    // 已停止且结束月早于起始月的同步补贴不再生效
    if (repeat && endMonth && endMonth < month) return null;
    return {
      id: a.id || newAllowanceId(),
      month,
      name: String(a.name || '补贴').slice(0, 12),
      amount: Math.round(amount * 100) / 100,
      taxable: a.taxable !== false,
      repeat,
      endMonth
    };
  }).filter(Boolean);
}

function saveAllowances() {
  try { localStorage.setItem(ALLOWANCE_KEY, JSON.stringify(allowances)); } catch (e) { /* 本地存储不可用时忽略 */ }
  invalidateJobCaches();
}

// 单条补贴是否在指定月份生效：普通补贴只看当月，同步补贴从起始月延续到结束月（空表示一直延续）
function allowanceAppliesTo(a, monthKey) {
  if (!a.repeat) return a.month === monthKey;
  if (monthKey < a.month) return false;
  return !a.endMonth || monthKey <= a.endMonth;
}

// 收集某段工作期间内生效的全局补贴（用于归档与老数据迁移）
function allowancesForJobPeriod(hireKey, endKey) {
  const hire = parseDateKey(hireKey || '');
  const end = parseDateKey(endKey || '') || new Date();
  if (!hire) return [];
  const picked = new Map();
  const start = new Date(hire.getFullYear(), hire.getMonth(), 1);
  const last = new Date(end.getFullYear(), end.getMonth(), 1);
  for (let d = new Date(start); d <= last; d.setMonth(d.getMonth() + 1)) {
    const mk = monthKeyOf(d);
    allowances.forEach(a => {
      if (allowanceAppliesTo(a, mk) && !picked.has(a.id)) picked.set(a.id, { ...a });
    });
  }
  return normalizeAllowances([...picked.values()]);
}

// 旧历史工作没有补贴字段时，把全局补贴里属于该工作时段的记录迁入；
// 之后每段工作的补贴各自独立维护，不再共用全局补贴
function migrateHistoryAllowances() {
  jobHistory.forEach(job => {
    if (Array.isArray(job.allowances)) return;
    job.allowances = allowancesForJobPeriod(job.hireDate, job.endDate);
  });
}

// 当前工作使用设置页录入的全局补贴；历史工作使用自己保存的补贴记录
function allowancesSourceOf(job) {
  const cfg = job || settings;
  if (cfg === settings) return allowances;
  return Array.isArray(cfg.allowances) ? cfg.allowances : [];
}

// 历史工作的补贴只在任职月份内生效：同步补贴不会延续到离职之后，也不会早于入职
function allowanceMonthInJobRange(job, monthKey) {
  const cfg = job || settings;
  if (cfg === settings) return true;
  const hire = parseDateKey(cfg.hireDate || '');
  const end = parseDateKey(cfg.endDate || '');
  if (hire && monthKey < monthKeyOf(hire)) return false;
  if (end && monthKey > monthKeyOf(end)) return false;
  return true;
}

function allowancesOfMonth(monthKey, job) {
  const cfg = job || settings;
  if (!allowanceMonthInJobRange(cfg, monthKey)) return [];
  return allowancesSourceOf(cfg).filter(a => allowanceAppliesTo(a, monthKey));
}

// 某月补贴合计（税前收入，计入应发工资）
function allowanceTotalOfMonth(monthKey, job) {
  return allowancesOfMonth(monthKey, job).reduce((sum, a) => sum + a.amount, 0);
}

// 某月计税补贴合计（不计税的补贴只计入收入，不并入个税应纳税所得额）
function allowanceTaxableTotalOfMonth(monthKey, job) {
  return allowancesOfMonth(monthKey, job).reduce((sum, a) => sum + (a.taxable ? a.amount : 0), 0);
}

// 以入职时间为起点生成当年的逐月明细：入职前不计收入，转正前按试用期比例计薪，
// 入职当月按 21.75 天折算实际出勤工资，每月补贴计入应发工资，个税按累计预扣法逐月计算
// （累计应纳所得额 × 年税率 - 速算扣除数，再减去已预扣部分）
function buildMonthlySchedule(o, job, year) {
  const cfg = job || settings;
  const now = new Date();
  year = year || now.getFullYear();
  const special = o.special || 0;
  const ratioPct = parseFloat(o.probationRatio);
  const ratio = (isNaN(ratioPct) || ratioPct <= 0 ? 100 : Math.min(100, ratioPct)) / 100;

  const hire = parseDateKey(cfg.hireDate || '');
  // 入职日期在当前年份则从入职当月起算；跨年或未填则按整年处理
  const startMonth = (hire && hire.getFullYear() === year) ? hire.getMonth() : 0;
  const regular = parseDateKey(getRegularDateOf(cfg));

  const rows = [];
  let cumTaxable = 0;
  let prevTax = 0;
  for (let m = startMonth; m < 12; m++) {
    const monthStart = new Date(year, m, 1);
    const monthEnd = new Date(year, m + 1, 0);
    // 当月适用的薪资：月内调薪按工作日拆分，历史月份自然沿用当时的记录
    const monthGross = monthBasePayOf(cfg, year, m);
    const monthRec = salaryRecordAt(cfg, monthStart);
    // 缴费基数跟随当月的调薪记录；记录里为 0 时按当月工资
    const monthOpts = { ...o, socialBase: monthRec.socialBase, fundBase: monthRec.fundBase };
    const probation = !!regular && monthStart < regular;
    const monthPay = probation ? monthGross * ratio : monthGross;
    let basePay;
    if (regular && regular > monthStart && regular <= monthEnd) {
      // 转正当月：转正前按试用期比例、转正后按正式月薪，按实际工作日加权折算
      let probationDays = 0;
      let regularDays = 0;
      for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
        if (!isWorkdayByConfig(d, cfg)) continue;
        if (hire && d < hire) continue;
        if (d < regular) probationDays++;
        else regularDays++;
      }
      const weighted = (probationDays * ratio + regularDays) / STANDARD_MONTH_DAYS;
      basePay = monthGross * Math.min(1, weighted);
    } else if (hire && hire.getFullYear() === year && hire.getMonth() === m) {
      // 入职当月按 21.75 天折算：只计入职日到月底的工作日；五险一金仍按整月工资作基数
      let attended = 0;
      for (let d = new Date(hire); d <= monthEnd; d.setDate(d.getDate() + 1)) {
        if (isWorkdayByConfig(d, cfg)) attended++;
      }
      basePay = monthPay * Math.min(1, attended / STANDARD_MONTH_DAYS);
    } else {
      basePay = monthPay;
    }
    // 请假扣薪：按当月请假折算后的工资系数缩放应发工资，五险一金基数仍按名义月薪
    const leaveFactor = leaveMonthPayFactor(cfg, year, m);
    basePay *= leaveFactor;
    // 当月补贴计入应发工资；只有计税补贴参与个税，五险一金缴费基数仍按月薪计算
    const monthKey = `${year}-${String(m + 1).padStart(2, '0')}`;
    const allowance = allowanceTotalOfMonth(monthKey, cfg);
    const taxableAllowance = allowanceTaxableTotalOfMonth(monthKey, cfg);
    const gross = basePay + allowance;
    const ins = calcMonthlyInsurance(gross, monthOpts, monthPay);
    const taxable = basePay + taxableAllowance - ins.insurance - special - IIT_THRESHOLD_MONTHLY;
    cumTaxable += taxable;
    const cumTax = calcIIT(cumTaxable);
    const tax = Math.max(0, cumTax - prevTax);
    prevTax = cumTax;
    rows.push({
      month: m, probation, gross, allowance, taxableAllowance,
      social: ins.social, fund: ins.fund, insurance: ins.insurance,
      tax, cumTax, net: gross - ins.insurance - tax
    });
  }
  return rows;
}

// 指定日期是否处于某段工作的试用期（未配置试用期时视为已转正）
function isInProbationAt(date, job) {
  const regular = parseDateKey(getRegularDateOf(job));
  if (!regular) return false;
  const d = date || new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()) < regular;
}

// 收集测算参数，read(id) 决定数据来自设置页表单还是已保存的 settings
function readTaxParams(read) {
  return {
    gross: read('monthlySalary'),
    socialBase: read('socialBase'),
    fundBase: read('fundBase'),
    pensionRate: read('pensionRate'),
    medicalRate: read('medicalRate'),
    unemploymentRate: read('unemploymentRate'),
    fundRate: read('fundRate'),
    medicalExtra: read('medicalExtra'),
    probationRatio: read('probationRatio'),
    special: SPECIAL_ITEMS.reduce((sum, it) => sum + read(it.key), 0)
  };
}

// ============ 计算方式：固定月薪 / 累计工时 ============
// 累计工时模式直接按税前时薪计薪，月薪相关口径按「时薪 × 每日工时 × 月工作日」折算
function isHourlyMode(job) {
  return (job || settings).calcMode === 'hourly';
}

function jobHourlyInput(job) {
  return Math.max(0, parseFloat((job || settings).hourlyRate) || 0);
}

// 整月税前工资：固定月薪取当月生效的记录，累计工时取「时薪 × 每日实际工时 × 月工作日」折算
// （通勤不是工资，不参与整月工资；开启通勤折算后只影响展示的等效时薪）
function monthlyGrossOfJob(job, date) {
  const cfg = job || settings;
  const d = date || new Date();
  return monthBasePayOf(cfg, d.getFullYear(), d.getMonth());
}

function taxParamsFromJob(job, date) {
  const cfg = job || settings;
  const rec = salaryRecordAt(cfg, date || new Date());
  const params = readTaxParams(key => {
    const v = parseFloat(cfg[key]);
    return isNaN(v) ? 0 : v;
  });
  // 缴费基数同样取指定日期生效的记录，逐月明细里会再按当月记录校正
  params.socialBase = rec.socialBase;
  params.fundBase = rec.fundBase;
  params.gross = monthlyGrossOfJob(cfg, date);
  return params;
}

function taxParamsFromSettings() {
  return taxParamsFromJob(settings);
}

// 转正日期之前为试用期：返回当天的薪资系数（试用期比例/100），已转正或未设置试用期为 1
function salaryFactorFor(date, job) {
  const cfg = job || settings;
  const regularDate = getRegularDateOf(cfg);
  if (!regularDate) return 1;
  const regular = parseDateKey(regularDate);
  if (!regular) return 1;
  const d = date || new Date();
  const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (day >= regular) return 1;
  const ratio = parseFloat(cfg.probationRatio);
  return (isNaN(ratio) ? 100 : Math.min(100, Math.max(0, ratio))) / 100;
}

// 指定月份的逐月明细行（含补贴与当月个税），无该月记录时返回 null
function monthlyScheduleRow(cfg, year, month) {
  const rows = buildMonthlySchedule(taxParamsFromJob(cfg), cfg, year);
  return rows.find(r => r.month === month) || null;
}

// 某个月的收入（含补贴）：税前口径按月薪折算加补贴，税后口径取逐月明细里的当月到手
function monthlyIncomeOf(cfg, date, grossOnly) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const allowance = allowanceTotalOfMonth(monthKeyOf(new Date(year, month, 1)), cfg);
  // 基准薪资取该月适用的调薪记录（月内调薪按工作日拆分）
  const base = monthBasePayOf(cfg, year, month);
  // 税前口径：试用期折算 × 请假扣薪系数（逐月明细里的税后已达同样处理）
  const grossBase = base * salaryFactorFor(date, cfg) * leaveMonthPayFactor(cfg, year, month);
  if (grossOnly) return grossBase + allowance;
  const row = monthlyScheduleRow(cfg, year, month);
  if (row) return row.net;
  // 逐月明细里没有该月（如当年前几个月已跨年）时按税前收入兜底
  return grossBase + allowance;
}

// 统计口径：税前模式只算税前月薪；税后与对比模式取当月逐月明细的到手（含补贴与个税）
function getMonthlyNet(job) {
  const cfg = job || settings;
  const mode = settings.salaryMode || DEFAULTS.salaryMode;
  return monthlyIncomeOf(cfg, new Date(), mode === 'gross');
}

// 税前月薪（不扣五险一金与个税），用于税后/对比口径下的对照展示（含试用期折算与当月补贴）
function getMonthlyGross(job) {
  const cfg = job || settings;
  return monthlyIncomeOf(cfg, new Date(), true);
}

// 「HH:MM」-> 当天分钟数
function timeToMinutes(t) {
  const parts = String(t || '').split(':');
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  return (isNaN(h) ? 0 : h) * 60 + (isNaN(m) ? 0 : m);
}

// 单段班次的时间轴：下班时间早于上班时间时视为跨天夜班，
// 下班与午休统一换算成「距上班当天 0 点」的分钟数（可能超过 1440）
function shiftTimesOf(src) {
  const start = timeToMinutes(src.startTime);
  let end = timeToMinutes(src.endTime);
  const crossDay = end < start;
  if (crossDay) end += 1440;

  let lunchStart = timeToMinutes(src.lunchStart);
  let lunchEnd = timeToMinutes(src.lunchEnd);
  if (lunchEnd < lunchStart) lunchEnd += 1440; // 午休本身跨天（如 23:00-00:00）
  // 夜班午休常落在凌晨（如 02:00-03:00），平移对齐到上班之后的那一次
  while (lunchEnd <= start) {
    lunchStart += 1440;
    lunchEnd += 1440;
  }

  // 只扣完全/部分落在班次内的午休，避免沿用白班午休时间时误扣
  const lunchMinutes = Math.max(0, Math.min(lunchEnd, end) - Math.max(lunchStart, start));
  const duration = Math.max(0, end - start);
  return {
    start,
    end,
    crossDay,
    duration,
    lunchStart,
    lunchEnd,
    lunchMinutes,
    workMinutes: Math.max(0, duration - lunchMinutes)
  };
}

// 两个日期相差的自然天数（忽略时分秒）
function dayDiff(from, to) {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86400000);
}

// 轮换班次：指定日期落在循环中的哪一段；未启用或配置无效时返回 null
function rotationSegmentForDate(job, date) {
  const cfg = job || settings;
  if (!cfg.shiftRotationEnabled) return null;
  const segments = Array.isArray(cfg.shiftRotationSegments) ? cfg.shiftRotationSegments : [];
  if (!segments.length) return null;
  const anchor = parseDateKey(cfg.shiftRotationStart || '');
  if (!anchor) return null;
  const totalDays = segments.reduce((sum, s) => sum + (parseInt(s.days, 10) || 0), 0);
  if (!(totalDays > 0)) return null;
  const ref = date || new Date();
  let pos = ((dayDiff(anchor, ref) % totalDays) + totalDays) % totalDays;
  for (let i = 0; i < segments.length; i++) {
    const days = parseInt(segments[i].days, 10) || 0;
    if (pos < days) {
      return { segment: segments[i], index: i, dayInSegment: pos, totalDays };
    }
    pos -= days;
  }
  return null;
}

// 班次时间轴：指定日期（默认当前班次归属日）适用的班次，
// 启用轮换时取当天所属的那一段，否则取固定上下班时间
function getShiftTimes(job, date) {
  const cfg = job || settings;
  const ref = date || (cfg === settings ? getShiftAnchorDate(new Date()) : new Date());
  const rotation = rotationSegmentForDate(cfg, ref);
  const times = shiftTimesOf(rotation ? rotation.segment : cfg);
  times.rotation = rotation;
  return times;
}

// 计时口径下的「当前班次归属日」：跨天夜班的凌晨时段仍算前一天
function getShiftAnchorDate(now) {
  const d = now || new Date();
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const nowMinutes = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  // 昨天那一班（含返程通勤）还没结束时，仍属于昨天开始的班次
  const paidEnd = getShiftTimes(settings, yesterday).end + getCommuteSplit().after;
  return nowMinutes + 1440 < paidEnd ? yesterday : today;
}

// 每日通勤分钟数：仅在「纳入时薪折算」开启时计入计时
function getCommuteMinutes(job) {
  const cfg = job || settings;
  if (!cfg.commuteInHourly) return 0;
  if ((cfg.commuteInputMode || DEFAULTS.commuteInputMode) === 'split') {
    return Math.max(0, parseFloat(cfg.commuteMorning) || 0)
      + Math.max(0, parseFloat(cfg.commuteEvening) || 0);
  }
  return Math.max(0, parseFloat(cfg.commuteMinutes) || 0);
}

// 通勤拆分：split 模式按往返分别取，total 模式往返各半
function getCommuteSplit(job) {
  const cfg = job || settings;
  const total = getCommuteMinutes(cfg);
  if ((cfg.commuteInputMode || DEFAULTS.commuteInputMode) === 'split') {
    const before = Math.max(0, parseFloat(cfg.commuteMorning) || 0);
    const after = Math.max(0, parseFloat(cfg.commuteEvening) || 0);
    return { before, after, total: before + after };
  }
  return { before: total / 2, after: total / 2, total };
}

// 计入通勤后的每日计时总长（小时），按天折算收益时使用；
// 传入日期时取该日所属班次，否则取当前班次归属日
function getPaidDailyHours(job, date) {
  const cfg = job || settings;
  return (getShiftTimes(cfg, date).workMinutes + getCommuteMinutes(cfg)) / 60;
}

// 轮换周期内按天数加权的平均每日工时：时薪折算用时避免各段班次长短不一产生偏差
function getAvgDailyHours(job) {
  const cfg = job || settings;
  const segments = Array.isArray(cfg.shiftRotationSegments) ? cfg.shiftRotationSegments : [];
  if (!cfg.shiftRotationEnabled || !segments.length || !parseDateKey(cfg.shiftRotationStart || '')) {
    return getDailyHours(cfg);
  }
  const totalDays = segments.reduce((sum, s) => sum + (parseInt(s.days, 10) || 0), 0);
  if (!(totalDays > 0)) return getDailyHours(cfg);
  const minutes = segments.reduce((sum, s) => sum + shiftTimesOf(s).workMinutes * (parseInt(s.days, 10) || 0), 0);
  return minutes / totalDays / 60;
}

// 平均每日计时总长（含通勤）
function getAvgPaidDailyHours(job) {
  const cfg = job || settings;
  return getAvgDailyHours(cfg) + getCommuteMinutes(cfg) / 60;
}

// 月薪 -> 时薪，按每日实际工作时长与月工作天数折算（开启后通勤时长一并计入分母）
function calcHourlyRate(salary, job) {
  const cfg = job || settings;
  const workDays = cfg.workDaysPerMonth;
  const dailyHours = getAvgPaidDailyHours(cfg);
  const monthlyHours = dailyHours * workDays;
  return monthlyHours > 0 ? salary / monthlyHours : 0;
}

// 当前统计口径下的时薪（税后口径即到手时薪）
function getHourlyRate() {
  return calcHourlyRate(getMonthlyNet());
}

// 税前时薪，用于税后口径下的对照展示
function getGrossHourlyRate() {
  return calcHourlyRate(getMonthlyGross());
}

function getMinuteRate() {
  return getHourlyRate() / 60;
}

// 每个工作日的实际工作时长（小时，已扣除午休；跨天夜班按完整班次计）；
// 传入日期时取该日所属班次
function getDailyHours(job, date) {
  return getShiftTimes(job, date).workMinutes / 60;
}

function getCurrentWorkState() {
  const now = new Date();
  // 跨天夜班的凌晨时段仍属于前一天开始的班次
  const anchor = getShiftAnchorDate(now);
  const shift = getShiftTimes(settings, anchor);
  const prevDayShift = fmtDateKey(anchor) !== fmtDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  // 当前时刻距本班次上班的分钟数；负数表示还没上班
  const pos = (prevDayShift ? nowMinutes + 1440 : nowMinutes) - shift.start;

  // 纳入时薪折算的通勤时间：total 模式往返各半，split 模式按往返分别取
  const commuteSplit = getCommuteSplit();
  const commuteBefore = commuteSplit.before;
  const commuteAfter = commuteSplit.after;
  const commuteTotal = commuteSplit.total;
  // 上下班计时只按班次工作时间，通勤单独计时
  const workMinutes = shift.workMinutes;
  const totalPaidMinutes = workMinutes + commuteTotal;

  const base = {
    workedMinutes: 0,
    workWorkedMinutes: 0,
    remainingMinutes: 0,
    totalWorkMinutes: 0,
    totalPaidMinutes,
    isWorking: false,
    isLunch: false,
    isCommuting: false,
    isRest: true,
    progress: 0,
    earnedToday: 0,
    remainingValue: 0,
    tierMultiplier: 1,
    crossDay: shift.crossDay,
    shiftDate: anchor,
    rotation: shift.rotation,
    shiftName: shift.rotation ? shift.rotation.segment.name : '',
    commuteBefore,
    commuteAfter,
    commuteTotal,
    commutePhase: 'none',
    commuteLegElapsed: 0
  };

  // 非工作日（周末/法定节假日）不计时，避免休息日仍在累计工时与收益
  // 当前工作尚未入职（如刚归档后默认明天开始）时同样不计时
  if (!jobCoversDate(settings, anchor) || !isWorkday(anchor)) return base;

  // 班次内的午休区间（相对上班时间）；午休部分落在班次外时只按重叠部分处理
  const lunchS = Math.max(shift.lunchStart, shift.start) - shift.start;
  const lunchE = Math.min(shift.lunchEnd, shift.end) - shift.start;
  const hasLunch = shift.lunchMinutes > 0 && lunchE > lunchS;

  let workWorked = 0;
  let isWorking = false;
  let isLunch = false;

  if (pos <= 0) {
    // 还没上班
    workWorked = 0;
  } else if (pos >= shift.duration) {
    // 已下班
    workWorked = workMinutes;
  } else if (hasLunch && pos < lunchS) {
    isWorking = true;
    workWorked = pos;
  } else if (hasLunch && pos < lunchE) {
    isLunch = true;
    workWorked = lunchS;
  } else {
    isWorking = true;
    workWorked = pos - shift.lunchMinutes;
  }
  workWorked = Math.max(0, Math.min(workMinutes, workWorked));

  // 通勤计时：去程在上班前，返程在下班后，各自独立累计
  let isCommuting = false;
  let commutePhase = 'none';
  let commuteElapsed = 0;
  let commuteLegElapsed = 0;
  if (commuteTotal > 0) {
    if (commuteBefore > 0 && pos >= -commuteBefore && pos < 0) {
      isCommuting = true;
      commutePhase = 'morning';
      commuteLegElapsed = pos + commuteBefore;
      commuteElapsed = commuteLegElapsed;
    } else if (commuteAfter > 0 && pos >= shift.duration && pos < shift.duration + commuteAfter) {
      isCommuting = true;
      commutePhase = 'evening';
      commuteLegElapsed = pos - shift.duration;
      commuteElapsed = commuteBefore + commuteLegElapsed;
    } else if (pos < 0) {
      commutePhase = 'before';
    } else if (pos < shift.duration) {
      commutePhase = 'working';
      commuteElapsed = commuteBefore;
    } else {
      commutePhase = 'done';
      commuteElapsed = commuteTotal;
    }
  }

  // 收益口径仍包含通勤：工作时长 + 已完成的通勤时长
  const paidWorked = Math.max(0, Math.min(totalPaidMinutes, workWorked + commuteElapsed));
  const remainingMinutes = Math.max(0, workMinutes - workWorked);
  // 工时阶梯倍率：按本班次已工作工时落在累计工时的哪一档折算
  const tierMultiplier = tieredMultiplierFor(settings, anchor, workWorked / 60);

  return {
    workedMinutes: paidWorked,
    workWorkedMinutes: workWorked,
    remainingMinutes,
    totalWorkMinutes: workMinutes,
    totalPaidMinutes,
    isWorking,
    isLunch,
    isCommuting,
    isRest: false,
    progress: workMinutes > 0 ? (workWorked / workMinutes) * 100 : 0,
    earnedToday: paidWorked * getMinuteRate() * tierMultiplier,
    remainingValue: Math.max(0, totalPaidMinutes - paidWorked) * getMinuteRate(),
    tierMultiplier,
    crossDay: shift.crossDay,
    shiftDate: anchor,
    rotation: shift.rotation,
    shiftName: shift.rotation ? shift.rotation.segment.name : '',
    commuteBefore,
    commuteAfter,
    commuteTotal,
    commutePhase,
    commuteLegElapsed
  };
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

// 分钟数 -> 「HH:MM」，支持跨天回绕
function minutesToClock(mins) {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function formatMoney(val) {
  return '¥' + val.toFixed(2);
}

// ============ 外币换算 ============
// 币种表：code 用于汇率接口，name 展示，symbol 作为金额前缀
const CURRENCIES = [
  { code: 'USD', name: '美元',     symbol: '$' },
  { code: 'HKD', name: '港币',     symbol: 'HK$' },
  { code: 'EUR', name: '欧元',     symbol: '€' },
  { code: 'GBP', name: '英镑',     symbol: '£' },
  { code: 'JPY', name: '日元',     symbol: '¥' },
  { code: 'KRW', name: '韩元',     symbol: '₩' },
  { code: 'SGD', name: '新加坡元', symbol: 'S$' },
  { code: 'AUD', name: '澳元',     symbol: 'A$' },
  { code: 'CAD', name: '加元',     symbol: 'C$' },
  { code: 'TWD', name: '新台币',   symbol: 'NT$' },
  { code: 'CHF', name: '瑞士法郎', symbol: 'CHF' },
  { code: 'THB', name: '泰铢',     symbol: '฿' }
];

// 内置兜底汇率：1 元人民币可兑换的外币数量；联网获取失败时使用
const FALLBACK_RATES = {
  USD: 0.14, HKD: 1.09, EUR: 0.13, GBP: 0.11, JPY: 21.5, KRW: 195,
  SGD: 0.19, AUD: 0.21, CAD: 0.20, TWD: 4.5, CHF: 0.12, THB: 4.8
};

// 汇率接口：返回「1 CNY = x 外币」的汇率表
const RATE_API = 'https://open.er-api.com/v6/latest/CNY';
const RATE_CACHE_KEY = 'qianxwk_fx_rates';

let fxRates = { ...FALLBACK_RATES }; // 运行时汇率表
let fxRateDate = '';                 // 汇率日期；为空表示用的是内置兜底汇率
let fxDay = fmtDateKey(new Date());  // 上次检查汇率的自然日，用于跨天自动刷新
let fxMonthKey = currentMonthKey();  // 上次检查自定义工作日弹窗的月份，用于每月自动弹窗

function currencyOf(code) {
  return CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
}

function rateOf(code) {
  const r = fxRates[code];
  return typeof r === 'number' && r > 0 ? r : (FALLBACK_RATES[code] || 1);
}

// 读取本地缓存汇率：只要存在就载入「最近一次成功的汇率」，
// 联网失败时继续沿用；返回是否为「今天」写的新鲜缓存（当天已拉取过则无需再联网）
function loadRateCache() {
  try {
    const raw = JSON.parse(localStorage.getItem(RATE_CACHE_KEY));
    if (!raw || !raw.rates) return false;
    fxRates = { ...FALLBACK_RATES, ...raw.rates };
    fxRateDate = raw.date || '';
    return raw.day === fmtDateKey(new Date());
  } catch (e) { return false; }
}

// 联网刷新汇率：成功后写入缓存并刷新界面；失败则保留最近一次成功的汇率（无缓存时用内置汇率）
async function refreshRates() {
  if (loadRateCache()) { updateForeignHint(); updateTimer(); return; }
  try {
    const res = await fetch(RATE_API);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    const rates = json && json.rates;
    if (!rates) throw new Error('数据格式异常');
    const merged = { ...FALLBACK_RATES };
    CURRENCIES.forEach(c => {
      const v = rates[c.code];
      if (typeof v === 'number' && v > 0) merged[c.code] = v;
    });
    fxRates = merged;
    // 接口返回的汇率更新时间取不到时记为今天
    const updated = json.time_last_update_utc;
    fxRateDate = updated ? new Date(updated).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    try {
      // 记录抓取当天，用于判断缓存是否跨天过期
      localStorage.setItem(RATE_CACHE_KEY, JSON.stringify({ day: fmtDateKey(new Date()), date: fxRateDate, rates: merged }));
    } catch (e) { /* 缓存写入失败不影响使用 */ }
  } catch (e) { /* 联网失败：沿用 loadRateCache 载入的上次成功汇率 */ }
  updateForeignHint();
  updateTimer();
}

// 把人民币金额换算为所选外币的展示文本；未开启外币时返回空串
function fxText(cny) {
  if (!settings.foreignEnabled) return '';
  const cur = currencyOf(settings.foreignCurrency);
  const val = cny * rateOf(cur.code);
  // 日元、韩元金额较大，不显示小数
  const digits = (cur.code === 'JPY' || cur.code === 'KRW') ? 0 : 2;
  return `≈ ${cur.symbol}${val.toFixed(digits)}`;
}

// 外币区块的币种名称标签（每张卡片一处，置于外币金额上方）；未开启外币时隐藏
function setFxName(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const on = !!settings.foreignEnabled;
  el.textContent = on ? currencyOf(settings.foreignCurrency).name : '';
  el.style.display = on ? '' : 'none';
}

// 写入卡片内的外币附加行；unit 为金额单位（如 '/小时'）；无内容时不占位
function setFxLine(id, cny, unit) {
  const el = document.getElementById(id);
  if (!el) return;
  const t = fxText(cny);
  el.textContent = t ? t + (unit || '') : '';
  el.style.display = t ? '' : 'none';
}

// 设置页：外币开关
function selectForeignEnabled(on) {
  settings.foreignEnabled = !!on;
  document.querySelectorAll('#foreignEnabled .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.on === 'on') === !!on);
  });
  const sel = document.getElementById('foreignCurrencySelect');
  if (sel) sel.disabled = !on;
  updateForeignHint();
  updateTimer();
}

// 设置页：选择外币币种
function selectForeignCurrency(code) {
  settings.foreignCurrency = currencyOf(code).code;
  const sel = document.getElementById('foreignCurrencySelect');
  if (sel && sel.value !== settings.foreignCurrency) sel.value = settings.foreignCurrency;
  if (sel) syncCustomSelect(sel);
  updateForeignHint();
  updateTimer();
}

// 从币种表填充下拉选项（只需在首次进入时调用）
function populateCurrencySelect() {
  const sel = document.getElementById('foreignCurrencySelect');
  if (!sel) return;
  sel.innerHTML = CURRENCIES.map(c => `<option value="${c.code}">${c.name} ${c.symbol}</option>`).join('');
}

// 设置页：外币选项提示，含当前汇率与来源
function updateForeignHint() {
  const hint = document.getElementById('foreignHint');
  if (!hint) return;
  if (!settings.foreignEnabled) {
    hint.textContent = '开启后，计时页会在人民币金额下方附加所选外币的换算';
    return;
  }
  const cur = currencyOf(settings.foreignCurrency);
  const src = fxRateDate ? `汇率日期 ${fxRateDate}` : '内置汇率，联网后将自动更新';
  hint.textContent = `当前 1 元人民币 ≈ ${Number(rateOf(cur.code).toPrecision(4))} ${cur.name}（${cur.symbol}）· ${src}`;
}

// 设置页：通勤计时方式（合计自动÷2 / 往返分开填），切换时用已有数据互填
function selectCommuteInputMode(mode) {
  const job = settings;
  const next = mode === 'split' ? 'split' : 'total';
  const prev = job.commuteInputMode || DEFAULTS.commuteInputMode;
  job.commuteInputMode = next;
  document.querySelectorAll('#commuteInputMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === next);
  });
  const split = next === 'split';
  syncCommuteVisibility();

  // 仅在用户主动切换时互填，避免进入设置页时覆盖已保存的值
  if (split !== (prev === 'split')) {
    if (split) {
      // 切到往返分开：用当前合计按各半预填，可再单独调整
      const total = Math.max(0, parseFloat(job.commuteMinutes) || 0);
      const half = Math.round(total / 2);
      job.commuteMorning = half;
      job.commuteEvening = Math.max(0, total - half);
      document.getElementById('commuteMorning').value = job.commuteMorning || '';
      document.getElementById('commuteEvening').value = job.commuteEvening || '';
      // 副业共用同一套计时方式，按各自合计各半同步互填
      sideJobs.forEach(side => {
        const sideTotal = Math.max(0, parseFloat(side.commuteMinutes) || 0);
        const sideHalf = Math.round(sideTotal / 2);
        side.commuteMorning = sideHalf;
        side.commuteEvening = Math.max(0, sideTotal - sideHalf);
      });
    } else {
      // 切到一天合计：用往返之和预填
      const total = Math.max(0, parseFloat(job.commuteMorning) || 0)
        + Math.max(0, parseFloat(job.commuteEvening) || 0);
      job.commuteMinutes = total;
      document.getElementById('commuteMinutes').value = total > 0 ? total : '';
      // 副业按各自往返之和回填合计
      sideJobs.forEach(side => {
        side.commuteMinutes = (Math.max(0, parseFloat(side.commuteMorning) || 0))
          + (Math.max(0, parseFloat(side.commuteEvening) || 0));
      });
    }
    if (sideJobs.length) {
      saveSideJobs();
      renderSideCommuteList();
    }
  }
  updateCommuteHint();
}

// 设置页：通勤时间是否纳入时薪折算；该开关同时控制主业与所有副业的通勤
function selectCommuteInHourly(on) {
  const job = settings;
  job.commuteInHourly = !!on;
  document.querySelectorAll('#commuteInHourly .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.on === 'on') === !!on);
  });
  // 关闭时清空通勤时长，输入框一并隐藏
  ['commuteMinutes', 'commuteMorning', 'commuteEvening'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    if (!on) input.value = '';
  });
  if (!on) {
    job.commuteMinutes = 0;
    job.commuteMorning = 0;
    job.commuteEvening = 0;
  }
  syncCommuteVisibility();
  updateCommuteHint();
  renderSideCommuteList();
}

// 通勤字段显隐：计时方式始终展示（关闭时置灰），输入框与副业通勤区随总开关隐藏
function syncCommuteVisibility() {
  const on = !!settings.commuteInHourly;
  const split = (settings.commuteInputMode || DEFAULTS.commuteInputMode) === 'split';
  const modeControl = document.getElementById('commuteInputMode');
  if (modeControl) modeControl.classList.toggle('disabled', !on);
  const totalField = document.getElementById('commuteTotalField');
  const morningField = document.getElementById('commuteMorningField');
  const eveningField = document.getElementById('commuteEveningField');
  if (totalField) totalField.style.display = on && !split ? '' : 'none';
  if (morningField) morningField.style.display = on && split ? '' : 'none';
  if (eveningField) eveningField.style.display = on && split ? '' : 'none';
  ['commuteMinutes', 'commuteMorning', 'commuteEvening'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.disabled = !on;
  });
  // 副业通勤没有独立开关，跟随这个总开关统一显隐
  const sideList = document.getElementById('sideCommuteList');
  if (sideList) sideList.style.display = on ? '' : 'none';
}

// 分钟 -> 「X 小时 Y 分钟」文本
function fmtDurationMinutes(mins) {
  const total = Math.max(0, Math.round(mins));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h <= 0) return `${m} 分钟`;
  return m > 0 ? `${h} 小时 ${m} 分钟` : `${h} 小时`;
}

// 计时卡片顶部：时薪已含通勤时间的标识（仅开启且通勤 > 0 时展示）
function updateCommuteBadge() {
  const el = document.getElementById('commuteBadge');
  if (!el) return;
  const commute = getCommuteMinutes();
  const active = commute > 0;
  el.textContent = active ? `🚌 含通勤 ${fmtDurationMinutes(commute)}` : '';
  el.style.display = active ? '' : 'none';
}

// 设置页：班次提示，轮换时说明当前班次与循环，否则按跨天夜班解释
function updateShiftHint(job) {
  const cfg = job || settings;
  const el = document.getElementById('shiftTimeHint');
  const startLabel = document.getElementById('lunchStartLabel');
  const endLabel = document.getElementById('lunchEndLabel');
  const shift = getShiftTimes(cfg);
  // 跨天夜班里这段休息常落在凌晨，名称改为「休息」更贴切
  if (startLabel) startLabel.textContent = shift.crossDay ? '休息开始' : '午休开始';
  if (endLabel) endLabel.textContent = shift.crossDay ? '休息结束' : '午休结束';
  if (!el) return;

  if (shift.rotation) {
    const rot = shift.rotation;
    const endText = shift.crossDay ? `次日 ${minutesToClock(shift.end)}` : minutesToClock(shift.end);
    el.textContent = `当前班次：${rot.segment.name}（第 ${rot.dayInSegment + 1}/${rot.segment.days} 天）${minutesToClock(shift.start)} - ${endText} · ${rot.totalDays} 天一轮`;
    return;
  }

  // 已开启轮换但连续天数或起始日未填全时，提示暂时按固定时间计算
  if (cfg.shiftRotationEnabled) {
    el.textContent = '填写轮换起始日与各班的连续天数后开始按轮换计算，当前暂时按固定时间计算';
    return;
  }

  if (!shift.crossDay) { el.textContent = ''; return; }
  el.textContent = `下班早于上班，按跨天夜班计算：${cfg.startTime} 上班，次日 ${cfg.endTime} 下班，每天工作 ${fmtDurationMinutes(shift.workMinutes)}。`;
}

// 设置页：通勤提示，按「关闭 / 合计 / 往返」合并成一条
function updateCommuteHint() {
  const hint = document.getElementById('commuteHint');
  if (!hint) return;
  const job = settings;
  const workMinutes = getShiftTimes(job).workMinutes;
  const split = (job.commuteInputMode || DEFAULTS.commuteInputMode) === 'split';
  const readVal = id => {
    const input = document.getElementById(id);
    return Math.max(0, parseFloat(input && input.value) || 0);
  };

  if (!job.commuteInHourly) {
    hint.textContent = `未纳入计时：只按每日工作 ${fmtDurationMinutes(workMinutes)} 折算；开启后通勤会并入时薪与收益`;
    return;
  }

  if (split) {
    const morning = readVal('commuteMorning');
    const evening = readVal('commuteEvening');
    const total = morning + evening;
    hint.textContent = total > 0
      ? `往返：分别填去程、返程分钟；当前每天 ${fmtDurationMinutes(workMinutes)} 工作 + ${fmtDurationMinutes(morning)} 去程 + ${fmtDurationMinutes(evening)} 返程，共 ${fmtDurationMinutes(workMinutes + total)} 折算时薪`
      : '往返：分别填去程、返程分钟；当前通勤为 0，暂不影响时薪与计时';
    return;
  }

  const total = readVal('commuteMinutes');
  hint.textContent = total > 0
    ? `合计：填一天往返总分钟，自动往返各半；当前每天 ${fmtDurationMinutes(workMinutes)} 工作 + ${fmtDurationMinutes(total)} 通勤，共 ${fmtDurationMinutes(workMinutes + total)} 折算时薪`
    : '合计：填一天往返总分钟，自动往返各半；当前通勤为 0，暂不影响时薪与计时';
}

// 法定节假日数据：优先联网获取，失败时回退到下面的内置数据
//   放假日期（含调休放假的周末）
//   调休补班日期（原本是周末但需上班）
//   联网成功后写入 localStorage 缓存（30 天有效）并覆盖内置数据；
//   内置数据仅为兜底（按国务院办公厅通知录入，每年需更新一次），
//   两者都拿不到时回退到「按周几判断」，不会报错。
const HOLIDAY_API = 'https://timor.tech/api/holiday/year/';
const HOLIDAY_CACHE_PREFIX = 'qianxwk_holiday_';
const HOLIDAY_CACHE_TTL = 30 * 24 * 60 * 60 * 1000; // 缓存 30 天

const HOLIDAY_DATA = {
  2026: {
    holidays: [
      '2026-01-01','2026-01-02','2026-01-03',                  // 元旦
      '2026-02-15','2026-02-16','2026-02-17','2026-02-18',     // 春节(9天)
      '2026-02-19','2026-02-20','2026-02-21','2026-02-22','2026-02-23',
      '2026-04-04','2026-04-05','2026-04-06',                  // 清明
      '2026-05-01','2026-05-02','2026-05-03','2026-05-04','2026-05-05', // 劳动节
      '2026-06-19','2026-06-20','2026-06-21',                  // 端午
      '2026-09-25','2026-09-26','2026-09-27',                  // 中秋
      '2026-10-01','2026-10-02','2026-10-03','2026-10-04',     // 国庆(7天)
      '2026-10-05','2026-10-06','2026-10-07'
    ],
    workdays: [
      '2026-01-04', // 元旦调休
      '2026-02-14','2026-02-28', // 春节调休
      '2026-05-09', // 劳动节调休
      '2026-09-20','2026-10-10'  // 国庆调休
    ]
  }
};

// 运行时生效的节假日集合：内置数据打底，缓存/联网数据覆盖
const holidaySets = {};

function _holidaySets(year) {
  if (!holidaySets[year]) {
    const data = HOLIDAY_DATA[year];
    if (!data) return null;
    holidaySets[year] = {
      holidays: new Set(data.holidays),
      workdays: new Set(data.workdays)
    };
  }
  return holidaySets[year];
}

function applyHolidayData(year, holidays, workdays) {
  holidaySets[year] = {
    holidays: new Set(holidays),
    workdays: new Set(workdays)
  };
  // 工作日变化会影响累计工时，清掉阶梯倍率的月份缓存
  tierCumCache = new Map();
}

function readHolidayCache(year) {
  try {
    const raw = JSON.parse(localStorage.getItem(HOLIDAY_CACHE_PREFIX + year));
    if (!raw || !raw.ts || Date.now() - raw.ts > HOLIDAY_CACHE_TTL) return false;
    if (!raw.holidays || !raw.holidays.length) return false;
    applyHolidayData(year, raw.holidays, raw.workdays || []);
    return true;
  } catch (e) {
    return false;
  }
}

// 联网获取某年节假日，成功返回 true
async function fetchHolidayData(year) {
  try {
    const res = await fetch(HOLIDAY_API + year);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (json.code !== 0 || !json.holiday) throw new Error('数据格式异常');

    const holidays = [];
    const workdays = [];
    Object.keys(json.holiday).forEach(k => {
      const d = json.holiday[k];
      if (!d || !d.date) return;
      (d.holiday ? holidays : workdays).push(d.date);
    });
    if (!holidays.length) throw new Error('无节假日数据');

    applyHolidayData(year, holidays, workdays);
    try {
      localStorage.setItem(HOLIDAY_CACHE_PREFIX + year, JSON.stringify({
        ts: Date.now(), holidays, workdays
      }));
    } catch (e) { /* 缓存写入失败不影响使用 */ }
    return true;
  } catch (e) {
    return false; // 联网失败沿用内置数据
  }
}

// 本地已有当年有效缓存时直接用，不再联网；无缓存或缓存过期才联网获取并写入缓存
const holidayFetched = {};
async function refreshHolidays() {
  const year = new Date().getFullYear();
  if (holidayFetched[year]) return;
  holidayFetched[year] = true;

  if (readHolidayCache(year)) { syncAutoWorkDays(); updateAll(); return; }
  if (await fetchHolidayData(year)) { syncAutoWorkDays(); updateAll(); }
}

function fmtDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayType(date) {
  // 日期类型：holiday 法定放假 / makeup 调休补班 / normal 普通工作日
  const sets = _holidaySets(date.getFullYear());
  if (sets) {
    const key = fmtDateKey(date);
    if (sets.workdays.has(key)) return 'makeup';
    if (sets.holidays.has(key)) return 'holiday';
  }
  return 'normal';
}

function isWorkdayByConfig(date, cfg, mode) {
  const job = cfg || settings;
  const m = mode || job.workDayMode;
  // 自定义：按该月留存的上班日期为准（含手动把节假日改成上班），无记录时回落到双休
  if (m === 'custom') {
    const dates = customWorkDatesFor(job, monthKeyOf(date));
    if (dates.length) return dates.includes(fmtDateKey(date));
  }
  const t = dayType(date);
  if (t === 'makeup') return true;   // 调休补班日：按工作日计
  if (t === 'holiday') return false;  // 法定放假日：不计工作日
  const dow = date.getDay();
  // 单休：仅周日休息（周一至周六上班）
  if (m === 'single') return dow !== 0;
  // 大小周：双休周按周一至周五，单休周按周一至周六
  if (m === 'bigsmall') {
    return bigSmallWeekTypeOf(date, job) === 'big' ? (dow !== 0 && dow !== 6) : dow !== 0;
  }
  // 双休 / 自定义未选择时：按周一至周五计
  return dow !== 0 && dow !== 6;
}

function isWorkday(date, mode) {
  return isWorkdayByConfig(date, settings, mode);
}

// 某年某月的实际工作日数（已含法定节假日与调休补班）；可指定工作配置
function countWorkdaysInMonthFor(year, month, cfg, mode) {
  const days = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let i = 1; i <= days; i++) {
    if (isWorkdayByConfig(new Date(year, month, i), cfg, mode)) count++;
  }
  return count;
}

function countWorkdaysInMonth(year, month, mode) {
  return countWorkdaysInMonthFor(year, month, settings, mode);
}

// 双休/单休/大小周时取当月实际工作日数（自动包含调休）
function autoWorkDaysPerMonth(mode) {
  const now = new Date();
  return Math.max(1, countWorkdaysInMonth(now.getFullYear(), now.getMonth(), mode));
}

// 联网/缓存更新节假日数据后，同步「每月工作天数」的自动值（自定义也自动计算）
function syncAutoWorkDays() {
  const days = autoWorkDaysPerMonth(settings.workDayMode);
  settings.workDaysPerMonth = days;
  // 工作日数变化会影响累计工时与按时薪折算的到手时薪，清掉相关缓存
  invalidateJobCaches();
  const input = document.getElementById('workDaysPerMonth');
  if (!input) return;
  input.value = days;
}

// 今天按已工作时长折算的小数天：休息日/未开始为 0，上满班为 1
function getTodayWorkedDayFraction() {
  const state = getCurrentWorkState();
  if (state.isRest) return 0;
  const dailyMinutes = getPaidDailyHours() * 60;
  if (dailyMinutes <= 0) return 0;
  return Math.min(1, Math.max(0, state.workedMinutes / dailyMinutes));
}

// 已工作天数小数位：0 今天按整天计，1/2 今天按已工作时长折算并保留对应位数
function getWorkedDaysDecimals() {
  const v = parseInt(settings.workedDaysDecimals, 10);
  return isNaN(v) ? 0 : Math.min(2, Math.max(0, v));
}

// 传入 true 时只统计今天之前的完整工作日，用于本月收益按整天累计
// 否则把今天计入：小数位为 0 时按一整天，否则按已工作时长折算小数天
// 跨天夜班在凌晨仍按「班次归属日」统计，避免昨天的班次被重复算成整天
function getWorkedDaysThisMonth(excludeToday) {
  const anchor = getShiftAnchorDate(new Date());
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const todayDate = anchor.getDate();
  let count = 0;
  for (let i = 1; i <= todayDate; i++) {
    const d = new Date(year, month, i);
    const job = jobOnDate(d);
    if (!job || !isWorkdayByConfig(d, job)) continue;
    if (i < todayDate) {
      count++;
    } else if (!excludeToday) {
      // 今天：当前工作按已工作时长折算，历史工作按整天计
      if (job === settings && getWorkedDaysDecimals() > 0) count += getTodayWorkedDayFraction();
      else count += 1;
    }
  }
  return count;
}

// 本月（按班次归属月）适用范围的工作日总数：逐日归属到当时有效的工作，
// 换工作、入职当月或中间空档时，分母与「已工作天数」保持同一口径
function getMonthWorkdayTotal(anchorDate) {
  const anchor = anchorDate || getShiftAnchorDate(new Date());
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  let count = 0;
  for (let i = 1; i <= days; i++) {
    const d = new Date(year, month, i);
    const job = jobOnDate(d);
    if (!job || !isWorkdayByConfig(d, job)) continue;
    count++;
  }
  return count;
}

// 天数展示：按配置的小数位四舍五入（最多 2 位），整数时不补 .0
function formatDays(days) {
  return String(Number(days.toFixed(getWorkedDaysDecimals())));
}

// 年度概览：逐日按所属工作（含历史工作）折算已赚 / 已过天数 / 全年天数 / 剩余预计
// 今天单独按实时工时累计，未来工作日按当前工作进行预估
function getYearOverview(year, shiftAnchor) {
  const today = new Date(shiftAnchor.getFullYear(), shiftAnchor.getMonth(), shiftAnchor.getDate());
  const todayKey = fmtDateKey(today);
  const liveJob = jobOnDate(today);
  const liveState = liveJob === settings ? getCurrentWorkState() : null;
  const cache = new Map();
  let earned = 0;
  let workedDays = 0;
  let totalDays = 0;
  let remain = 0;

  for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    const job = jobOnDate(d);
    if (!job || !isWorkdayByConfig(d, job)) continue;
    totalDays++;
    if (fmtDateKey(d) === todayKey) {
      if (liveJob === settings && liveState && !liveState.isRest) {
        const dailyMinutes = getPaidDailyHours() * 60;
        workedDays += getWorkedDaysDecimals() > 0 && dailyMinutes > 0
          ? Math.min(1, Math.max(0, liveState.workedMinutes / dailyMinutes))
          : 1;
        earned += liveState.earnedToday;
      } else {
        workedDays += 1;
        earned += jobDailyPay(job, d, false, cache);
      }
    } else if (d < today) {
      workedDays += 1;
      earned += jobDailyPay(job, d, false, cache);
    } else {
      remain += jobDailyPay(job, d, false, cache);
    }
  }
  return { earned, workedDays, totalDays, remain };
}

// ============ 界面更新 ============
// 指定日期是否落在当前月份（非法日期返回 false）
function isDateInCurrentMonth(dateStr) {
  const d = parseDateKey(dateStr);
  return !!d && monthKeyOf(d) === monthKeyOf(new Date());
}

// 当前所处阶段的徽章：入职月 / 转正月优先展示，其余按试用期、正式期判断
// 无转正日期且不在入职月时返回 null（不展示），试用期内带比例
function periodBadgeState(job) {
  const cfg = job || settings;
  const regular = getRegularDateOf(cfg);
  if (isDateInCurrentMonth(cfg.hireDate)) return { text: '入职月' };
  if (regular && isDateInCurrentMonth(regular)) return { text: '转正月' };
  if (!regular) return null;
  const factor = salaryFactorFor(new Date(), cfg);
  return { text: factor < 1 ? `试用期 · ${Math.round(factor * 100)}%` : '正式期' };
}

// 计时卡片内的标识：配置了转正日期才显示，试用期内显示比例
function updatePeriodBadge() {
  const el = document.getElementById('periodBadge');
  if (!el) return;
  const state = periodBadgeState(settings);
  if (!state) { el.style.display = 'none'; return; }
  el.style.display = '';
  el.className = 'period-badge';
  el.textContent = state.text;
}

// 统计卡片右上角的工资口径徽章：税前 / 税后
function updateSalaryModeBadges() {
  const gross = (settings.salaryMode || DEFAULTS.salaryMode) === 'gross';
  ['lifeModeBadge', 'monthModeBadge', 'hourlyModeBadge', 'annualModeBadge'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = gross ? '税前' : '税后';
    el.className = 'mode-badge ' + (gross ? 'gross' : 'net');
  });
}

// 计时页卡片内的副业收益拆分：没有副业收益时不占位
function updateSideSub(id, amount) {
  const el = document.getElementById(id);
  if (!el) return;
  const show = amount > 0;
  el.textContent = show ? `副业到手 +${formatMoney(amount)}` : '';
  el.style.display = show ? '' : 'none';
}

function updateTimer() {
  const state = getCurrentWorkState();
  const remainingSeconds = Math.round(state.remainingMinutes * 60);
  const isMorningCommute = state.isCommuting && state.commutePhase === 'morning';
  const isEveningCommute = state.isCommuting && state.commutePhase === 'evening';
  // 通勤时段大计时自动切换到对应通勤段，其余时间仍按上下班班次计时
  const commuteLegTotal = isMorningCommute ? state.commuteBefore : (isEveningCommute ? state.commuteAfter : 0);
  const commuteLegLeft = Math.max(0, commuteLegTotal - state.commuteLegElapsed);
  const now = new Date();
  // 副业时段：大计时与进度条切换到正在进行的副业班次（含通勤）
  const activeSide = activeSideJobAt(now);
  const sideView = activeSide ? sidePhaseOf(activeSide, now) : null;
  const sideCommuting = !!sideView && sideView.phase !== 'work';

  updatePeriodBadge();
  updateCommuteBadge();
  // 班次轮换：显示当前班次与处于该班次的第几天；副业时段不展示主业的班次徽章
  const shiftBadge = document.getElementById('shiftBadge');
  if (shiftBadge) {
    const rot = activeSide ? null : state.rotation;
    shiftBadge.textContent = rot ? `${rot.segment.name} · 第 ${rot.dayInSegment + 1}/${rot.segment.days} 天` : '';
    shiftBadge.style.display = rot ? '' : 'none';
  }
  const countdownEl = document.getElementById('countdownDisplay');
  const countdownLabel = document.getElementById('countdownLabel');

  if (sideView) {
    countdownEl.textContent = formatTime(Math.round(sideView.remainMs / 1000));
    countdownLabel.textContent = sideView.phase === 'morning' ? '距离到岗'
      : sideView.phase === 'evening' ? '距离到家' : '距离副业下班';
  } else if (state.isRest) {
    // 非工作日不计时，倒计时与进度都归零
    countdownEl.textContent = '--:--:--';
    countdownLabel.textContent = '今天休息，不计时';
  } else if (state.isCommuting) {
    countdownEl.textContent = formatTime(Math.round(commuteLegLeft * 60));
    countdownLabel.textContent = isMorningCommute ? '距离到岗' : '距离到家';
  } else {
    countdownEl.textContent = formatTime(remainingSeconds);
    countdownLabel.textContent = state.crossDay ? '距离下班' : '距离今天下班';
  }
  const progress = sideView
    ? (sideView.totalMs > 0 ? Math.min(100, Math.max(0, (sideView.elapsedMs / sideView.totalMs) * 100)) : 0)
    : (state.isCommuting
      ? (commuteLegTotal > 0 ? (state.commuteLegElapsed / commuteLegTotal) * 100 : 0)
      : state.progress);
  document.getElementById('progressFill').style.width = progress.toFixed(1) + '%';

  const statusEl = document.getElementById('workStatus');
  const statusText = document.getElementById('statusText');
  statusEl.classList.toggle('commuting', sideCommuting || (!activeSide && !!state.isCommuting));
  if (sideCommuting) {
    statusText.textContent = '通勤中';
    statusEl.classList.remove('paused');
  } else if (activeSide) {
    statusText.textContent = '副业中';
    statusEl.classList.remove('paused');
  } else if (state.isRest) {
    statusText.textContent = '休息日';
    statusEl.classList.add('paused');
  } else if (state.isCommuting) {
    statusText.textContent = '通勤中';
    statusEl.classList.remove('paused');
  } else if (state.isLunch) {
    statusText.textContent = '午休中';
    statusEl.classList.add('paused');
  } else if (state.isWorking) {
    statusText.textContent = '工作中';
    statusEl.classList.remove('paused');
  } else {
    if (state.remainingMinutes === 0) {
      statusText.textContent = '已下班';
    } else {
      statusText.textContent = '未上班';
    }
    statusEl.classList.add('paused');
  }

  // 计时区间只按班次时间，通勤不影响上下班计时；轮换时取当前班次所属日
  if (activeSide) {
    document.getElementById('startTimeLabel').textContent = activeSide.job.startTime;
    document.getElementById('endTimeLabel').textContent =
      (activeSide.bounds.crossDay ? '次日 ' : '') + activeSide.job.endTime;
  } else {
    const shift = getShiftTimes(settings, state.shiftDate);
    document.getElementById('startTimeLabel').textContent = minutesToClock(shift.start);
    document.getElementById('endTimeLabel').textContent =
      ((state.crossDay || shift.end >= 1440) ? '次日 ' : '') + minutesToClock(shift.end);
  }

  // 收益：开启联动时把加班应得一并计入，加班费另起一行单独展示；副业按到手金额并行累加
  const todayOvertime = sumOvertime(overtimeOnDay(fmtDateKey(now)));
  const monthOvertimeTotals = sumOvertime(overtimeInMonth(now.getFullYear(), now.getMonth()));
  const linked = isOvertimeLinked();
  const overtimeToday = linked ? todayOvertime.money : 0;
  const sideToday = sideJobsEarnedToday(now);
  const todayTotal = state.earnedToday + overtimeToday + sideToday;

  document.getElementById('earnedToday').textContent = formatMoney(todayTotal);
  setFxName('earnedFxName');
  setFxLine('earnedTodayFx', todayTotal);
  updateSideSub('earnedSideSub', sideToday);
  // 时薪随累计工时档位变化：已过门槛时展示 1.5 / 2 倍后的时薪
  const hourlyRate = getHourlyRate() * currentTierMultiplier(state);
  document.getElementById('hourlyRate').textContent = formatMoney(hourlyRate) + '/小时';
  setFxLine('earnedHourlyFx', hourlyRate, '/小时');

  // 本月概览：按每天所属阶段（试用/正式）逐日累计，今天的收益按秒实时增长
  const monthWorked = getWorkedDaysThisMonth();
  const monthEarned = getCurrentMonthEarned();
  const sideMonth = sideJobsEarnedThisMonth(now);
  const monthTotal = monthEarned + sideMonth;
  document.getElementById('homeMonthEarned').textContent = formatMoney(monthTotal);
  setFxName('homeMonthFxName');
  setFxLine('homeMonthEarnedFx', monthTotal);
  updateSideSub('monthSideSub', sideMonth);
  document.getElementById('homeMonthDays').textContent = `已工作 ${formatDays(monthWorked)} 天 / ${getMonthWorkdayTotal(state.shiftDate)} 天`;

  // 税后口径：额外展示税前对照卡片，口径标签同步显隐
  updatePreTaxCard(state, monthWorked);

  // 加班费小面板（今日 / 本月；对比口径下含税前税后）
  renderHomeOvertimePanel(todayOvertime, monthOvertimeTotals, linked);

  // 每日一句：每天轮换，节假日/调休日给出对应提示
  const todayType = dayType(new Date());
  let quotePrefix = '今日格言：';
  if (todayType === 'holiday') {
    quotePrefix = '今日法定节假日 · ';
  } else if (todayType === 'makeup') {
    quotePrefix = '今日调休补班 · ';
  }
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const quote = QUOTES[dayOfYear % QUOTES.length];
  document.getElementById('dailyQuote').textContent = quotePrefix + quote;
}

// 卡片主题：main 主色主题（绿卡 + 灰卡描绿边）/ compare 对照主题（对照色卡 + 暗卡描对照边）
const ROW_THEMES = {
  main: ['stat-card green', 'stat-card gray net'],
  compare: ['stat-card compare', 'stat-card compare-flat']
};

function applyRowTheme(row, theme) {
  const classes = ROW_THEMES[theme];
  if (!row || !classes || row.children.length < 2) return;
  row.children[0].className = classes[0];
  row.children[1].className = classes[1];
}

// 对比口径下，用税前薪资折算同一批指标，填充税前卡片
function updatePreTaxCard(state, monthWorked) {
  const row = document.getElementById('preTaxRow');
  if (!row) return;
  const mode = settings.salaryMode || DEFAULTS.salaryMode;
  const showCompare = mode === 'compare';

  // 口径标注：税前口径标「税前」，税后/对比口径标「税后」
  const tagText = mode === 'gross' ? '税前' : '税后';
  document.getElementById('earnedTag').textContent = tagText;
  document.getElementById('monthTag').textContent = tagText;

  // 对比口径下两排配色整体对调：上排（税前）用主色主题，下排（税后）用对照主题
  applyRowTheme(row, 'main');
  applyRowTheme(document.getElementById('mainStatsRow'), showCompare ? 'compare' : 'main');

  // 只有对比口径才额外并列展示税前一行
  row.style.display = showCompare ? '' : 'none';
  if (!showCompare) return;

  const baseGrossRate = getGrossHourlyRate();
  const grossRate = baseGrossRate * currentTierMultiplier(state);
  // 副业只按到手计薪、不参与个税，因此税前对照同样叠加副业收益
  const now = new Date();
  const sideToday = sideJobsEarnedToday(now);
  const grossToday = state.workedMinutes * baseGrossRate / 60 * state.tierMultiplier + sideToday;
  const grossOvertimeToday = linkedOvertime(overtimeOnDay(fmtDateKey(now)), undefined, true);
  document.getElementById('preTaxEarnedToday').textContent = formatMoney(grossToday + grossOvertimeToday);
  setFxName('preTaxFxName');
  setFxLine('preTaxEarnedTodayFx', grossToday + grossOvertimeToday);
  document.getElementById('preTaxHourly').textContent = formatMoney(grossRate) + '/小时';
  setFxLine('preTaxHourlyFx', grossRate, '/小时');
  const preTaxMonthEarned = getCurrentMonthEarned(true) + sideJobsEarnedThisMonth(now);
  document.getElementById('preTaxMonthEarned').textContent = formatMoney(preTaxMonthEarned);
  setFxName('preTaxMonthFxName');
  setFxLine('preTaxMonthEarnedFx', preTaxMonthEarned);
  document.getElementById('preTaxMonthDays').textContent = `已工作 ${formatDays(monthWorked)} 天 / ${getMonthWorkdayTotal(state.shiftDate)} 天`;
}

function updateStats() {
  // 卡片右上角的口径徽章跟随设置里的工资口径
  updateSalaryModeBadges();

  updatePaidLeave();

  // 设备成本：使用时长随时间增长，需要定时重算
  updateAllDeviceCosts();

  // 生命消耗大盘 & 反向计算器
  updateLifePanel();
  renderAchievements();
  updateCalculator();
  renderHourlyTrend();

  // 年度累计：开启联动时把加班应得一并计入，今天的收益按秒实时累计
  const thisYear = new Date().getFullYear();
  const now = new Date();
  const workState = getCurrentWorkState();
  const shiftAnchor = workState.shiftDate;

  const yearTotals = sumOvertime(overtimeInYear(thisYear));
  const yearOvertime = isOvertimeLinked() ? yearTotals.money : 0;

  // 年度概览逐日按所属工作（含历史工作）累计，今天单独按已工作时长实时折算
  const overview = getYearOverview(thisYear, shiftAnchor);
  // 副业按到手并行累计，与计时页口径保持一致
  const annualSide = sideJobsEarnedInYear(thisYear, now);
  const annualEarned = overview.earned + yearOvertime + annualSide;
  const annualRemain = overview.remain;
  const workedDaysDisplay = overview.workedDays;
  const yearlyTotalDays = overview.totalDays;
  const annualProgress = yearlyTotalDays > 0 ? (workedDaysDisplay / yearlyTotalDays) * 100 : 0;

  const annualTotal = annualEarned + annualRemain;
  document.getElementById('annualEarned').textContent = formatMoney(annualEarned);
  document.getElementById('annualDays').textContent =
    `已过 ${formatDays(workedDaysDisplay)} 天 / ${yearlyTotalDays} 天`;
  document.getElementById('annualEarnedBar').style.width =
    (annualTotal > 0 ? Math.min(100, annualEarned / annualTotal * 100) : 0) + '%';
  document.getElementById('annualEarnedVal').textContent = formatMoney(annualEarned);
  document.getElementById('annualProgress').style.width = annualProgress.toFixed(0) + '%';
  document.getElementById('annualProgressVal').textContent = annualProgress.toFixed(0) + '%';
  document.getElementById('annualRemainBar').style.width =
    (annualTotal > 0 ? Math.min(100, annualRemain / annualTotal * 100) : 0) + '%';
  document.getElementById('annualRemainVal').textContent = formatMoney(annualRemain);
  const annualSpend = ledgerTotal(ledgerRecords.filter(r =>
    r && typeof r.date === 'string' && r.date.slice(0, 4) === String(thisYear)));
  document.getElementById('annualSpendBar').style.width =
    (annualTotal > 0 ? Math.min(100, annualSpend / annualTotal * 100) : 0) + '%';
  document.getElementById('annualSpendVal').textContent = formatMoney(annualSpend);
  renderOvertimeLine('annualOvertimeLine', overtimeInYear(thisYear));

  // 本月概览：按每天所属阶段（试用/正式）逐日累计，今天的收益随计时实时增长
  const monthWorked = getWorkedDaysThisMonth();
  const monthEarned = getCurrentMonthEarned() + sideJobsEarnedThisMonth(now);
  // 进度条分母同步加上副业全月预计收益，避免副业占比高时提前打满
  const monthTotal = getMonthlyNet() + sideJobsMonthPay(now.getFullYear(), now.getMonth());
  const monthTotalDays = getMonthWorkdayTotal(shiftAnchor);
  const monthProgress = monthTotalDays > 0 ? (monthWorked / monthTotalDays) * 100 : 0;

  document.getElementById('monthEarned').textContent = formatMoney(monthEarned);
  document.getElementById('monthDays').textContent = `已工作 ${formatDays(monthWorked)} 天 / ${monthTotalDays} 天`;
  // 上月已赚：按上个月留存的自定义工作日逐日累计，方便核对不固定的月工作天数
  const prevMonthEl = document.getElementById('prevMonthEarned');
  if (prevMonthEl) {
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevLabel = `${prevMonthDate.getFullYear()}/${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    const prevSide = sideJobsEarnedInMonth(prevMonthDate.getFullYear(), prevMonthDate.getMonth(), now);
    prevMonthEl.textContent = `${prevLabel} 已赚 ${formatMoney(getPreviousMonthEarned() + prevSide)}`;
  }
  document.getElementById('monthEarnedBar').style.width = (monthTotal > 0 ? Math.min(100, monthEarned / monthTotal * 100) : 0) + '%';
  document.getElementById('monthEarnedVal').textContent = formatMoney(monthEarned);
  document.getElementById('monthProgress').style.width = monthProgress.toFixed(0) + '%';
  document.getElementById('monthProgressVal').textContent = monthProgress.toFixed(0) + '%';
  const monthSpend = ledgerTotal(ledgerMonthRecords(currentMonthKey()));
  document.getElementById('monthSpendBar').style.width =
    (monthTotal > 0 ? Math.min(100, monthSpend / monthTotal * 100) : 0) + '%';
  document.getElementById('monthSpendVal').textContent = formatMoney(monthSpend);

  // 本月扣缴明细卡片：税前口径不做扣除，故整卡隐藏
  const taxCard = document.getElementById('monthTaxCard');
  if (taxCard) {
    const showTax = (settings.salaryMode || DEFAULTS.salaryMode) !== 'gross';
    taxCard.style.display = showTax ? '' : 'none';
    if (showTax) {
      const row = currentMonthTax(taxParamsFromSettings());
      // 阶段徽章与计时页共用同一口径：按今天的日期判断，而不是整月
      const state = periodBadgeState(settings);
      const badge = document.getElementById('monthTaxBadge');
      if (state) {
        badge.style.display = '';
        badge.textContent = state.text;
        badge.className = 'period-badge';
      } else {
        badge.style.display = 'none';
      }
      document.getElementById('monthTaxDesc').innerHTML =
        '个税为累计预扣法下的当月应扣，补贴已计入应发工资';
      document.getElementById('monthTaxGross').textContent = formatMoney(row.gross);
      const monthTaxAllowance = document.getElementById('monthTaxAllowance');
      if (monthTaxAllowance) monthTaxAllowance.textContent = formatMoney(row.allowance || 0);
      document.getElementById('monthTaxSocial').textContent = formatMoney(row.social);
      document.getElementById('monthTaxFund').textContent = formatMoney(row.fund);
      document.getElementById('monthTaxTax').textContent = formatMoney(row.tax);
      document.getElementById('monthTaxCum').textContent = formatMoney(row.cumTax);
      // 有副业时拆出主业实发、副业实发与合计实发；副业不参与社保与个税
      const hasSide = sideJobs.length > 0;
      const sideMonth = sideJobsEarnedThisMonth(now);
      const mainRow = document.getElementById('monthTaxMainRow');
      const sideRow = document.getElementById('monthTaxSideRow');
      if (mainRow) mainRow.style.display = hasSide ? '' : 'none';
      if (sideRow) sideRow.style.display = hasSide ? '' : 'none';
      document.getElementById('monthTaxMainNet').textContent = formatMoney(row.net);
      document.getElementById('monthTaxSide').textContent = formatMoney(sideMonth);
      const netLabel = document.getElementById('monthTaxNetLabel');
      if (netLabel) netLabel.textContent = hasSide ? '合计实发' : '实发工资';
      document.getElementById('monthTaxNet').textContent = formatMoney(row.net + sideMonth);
    }
  }
  renderOvertimeLine('monthOvertimeLine', overtimeInMonth(now.getFullYear(), now.getMonth()));
}

// ============ 时薪波动曲线 ============
// 每月时薪 = 当月总收入 ÷ 当月计时工时（主业按工资口径折算，副业按到手累加）
// 只展示最近 12 个月，且不早于最早一段工作经历的入职当月；跨工作的月份按工作日加权
let hourlyTrendSig = '';

// 指定月份、指定工作的月薪（含当月补贴）：转正前按试用期，之后按正式期；口径跟随设置里的税前 / 税后
function getMonthlyPayForMonth(monthStart, job, grossOnly) {
  const cfg = job || settings;
  const y = monthStart.getFullYear();
  const m = monthStart.getMonth();
  const cacheKey = `${jobKeyOf(cfg)}|${y}-${m}|${grossOnly ? 1 : 0}`;
  if (jobPayCache.has(cacheKey)) return jobPayCache.get(cacheKey);

  const mode = grossOnly ? 'gross' : (settings.salaryMode || DEFAULTS.salaryMode);
  const pay = monthlyIncomeOf(cfg, monthStart, mode === 'gross');
  jobPayCache.set(cacheKey, pay);
  return pay;
}

// 某段工作在指定日期的时薪：按该月满月工作日数折算，避免部分在职月份被抬高
function jobHourlyAt(job, date, grossOnly) {
  const cfg = job || settings;
  // 计算方式也按当天生效的调薪记录判断，兼容中途从月薪切到时薪的情况
  if (salaryRecordAt(cfg, date).calcMode === 'hourly') return hourlyForJobAtDate(cfg, date, grossOnly);
  const dailyHours = getAvgPaidDailyHours(job);
  const workDays = countWorkdaysInMonthFor(date.getFullYear(), date.getMonth(), job);
  if (!(dailyHours > 0) || !(workDays > 0)) return 0;
  const pay = getMonthlyPayForMonth(new Date(date.getFullYear(), date.getMonth(), 1), job, grossOnly);
  return pay / (dailyHours * workDays);
}

// 累计工时模式：按当天生效记录的税前时薪计算，税后口径按等价月薪估算到手后折回时薪
function hourlyForJobAtDate(job, date, grossOnly) {
  const cfg = job || settings;
  const rec = salaryRecordAt(cfg, date);
  const probation = isInProbationAt(date, cfg);
  const mode = grossOnly ? 'gross' : (settings.salaryMode || DEFAULTS.salaryMode);
  const cacheKey = `${jobKeyOf(cfg)}|hourly|${date.getFullYear()}-${date.getMonth()}|${mode}|${probation ? 1 : 0}|${rec.id || rec.effectiveDate}`;
  if (jobPayCache.has(cacheKey)) return jobPayCache.get(cacheKey);

  const ratioPct = parseFloat(cfg.probationRatio);
  const ratio = (isNaN(ratioPct) || ratioPct <= 0 ? 100 : Math.min(100, ratioPct)) / 100;
  const baseRate = Math.max(0, rec.hourlyRate) * (probation ? ratio : 1);
  // 通勤并入时薪折算时：按「工作时长 / (工作时长 + 通勤)」折算真实时薪，
  // 通勤时间也按这个等效时薪计时，整日收入与不计通勤时保持一致
  const workHours = getAvgDailyHours(cfg);
  const paidHours = getAvgPaidDailyHours(cfg);
  const leaveFactor = leaveMonthPayFactor(cfg, date.getFullYear(), date.getMonth());
  let rate = (workHours > 0 && paidHours > 0)
    ? baseRate * workHours / paidHours * leaveFactor
    : baseRate * leaveFactor;

  const workDays = Math.max(1, countWorkdaysInMonthFor(date.getFullYear(), date.getMonth(), cfg));
  const monthlyHours = getAvgPaidDailyHours(cfg) * workDays;
  const allowance = allowanceTotalOfMonth(monthKeyOf(new Date(date.getFullYear(), date.getMonth(), 1)), cfg);
  if (mode !== 'gross') {
    // 税后口径：取逐月明细中当月到手（含补贴与个税），再折回时薪
    const row = monthlyScheduleRow(cfg, date.getFullYear(), date.getMonth());
    if (row && monthlyHours > 0) {
      rate = row.net / monthlyHours;
    } else if (monthlyHours > 0) {
      rate += allowance / monthlyHours;
    }
  } else if (monthlyHours > 0) {
    // 税前口径：补贴均摊到当月计时工时，随每天计时一起累计
    rate += allowance / monthlyHours;
  }
  jobPayCache.set(cacheKey, rate);
  return rate;
}

// 某段工作在某天的日收益（时薪 × 每日计时时长）
function jobDailyPay(job, date, grossOnly, cache) {
  const rec = salaryRecordAt(job, date);
  const key = `${jobKeyOf(job)}|${date.getFullYear()}-${date.getMonth()}|${grossOnly ? 1 : 0}|${rec.id || rec.effectiveDate}`;
  let hourly;
  if (cache && cache.has(key)) {
    hourly = cache.get(key);
  } else {
    hourly = jobHourlyAt(job, date, grossOnly);
    if (cache) cache.set(key, hourly);
  }
  return hourly * getPaidDailyHours(job, date) * tieredMultiplierFor(job, date, getDailyHours(job, date));
}

// ============ 工时阶梯倍率 ============
// 按工作日历与班次累计工时，门槛以下按 1 倍，达到门槛后的部分按对应倍率计薪；
// 只影响计时页 / 统计页的收入，不写入加班记录
function normalizeRateTiers(tiers) {
  if (!Array.isArray(tiers)) return [];
  return tiers
    .map(t => ({
      hours: Math.max(0, parseFloat(t && t.hours) || 0),
      rate: Math.max(0, parseFloat(t && t.rate) || 0)
    }))
    .filter(t => t.hours > 0 && t.rate > 0)
    .sort((a, b) => a.hours - b.hours);
}

function jobRateTiers(job) {
  return normalizeRateTiers((job || settings).tieredRateTiers);
}

// 是否启用阶梯倍率：只有「累计工时」计算方式且配置了有效阶梯时生效
function isTieredRateOn(job) {
  const cfg = job || settings;
  return isHourlyMode(cfg) && jobRateTiers(cfg).length > 0;
}

// 从累计工时 cum 起、再工作 hours 小时的平均倍率：超过门槛的部分按对应档位折算
function tieredRateFor(cum, hours, tiers) {
  if (!(hours > 0)) return 1;
  const list = Array.isArray(tiers) ? tiers : [];
  if (!list.length) return 1;
  const start = Math.max(0, cum);
  const end = start + hours;
  let weighted = 0;
  let prevHours = 0;
  let prevRate = 1;
  list.forEach(t => {
    // 上一档区间 [prevHours, t.hours)
    if (t.hours > prevHours) {
      const from = Math.max(start, prevHours);
      const to = Math.min(end, t.hours);
      if (to > from) weighted += (to - from) * prevRate;
      prevHours = t.hours;
    }
    prevRate = t.rate;
  });
  // 最后一档一直延续下去
  const from = Math.max(start, prevHours);
  if (end > from) weighted += (end - from) * prevRate;
  return weighted / hours;
}

// 指定日期之前（不含当天）在当前累计周期内的工时；
// 周期按自然月重置，首月从入职日期起算
function tieredCumulativeBefore(job, date) {
  const cfg = job || settings;
  if (!isTieredRateOn(cfg)) return 0;
  const y = date.getFullYear();
  const m = date.getMonth();
  const key = `${jobKeyOf(cfg)}|${y}-${m}`;
  let map = tierCumCache.get(key);
  if (!map) {
    map = new Map();
    const days = new Date(y, m + 1, 0).getDate();
    const start = parseDateKey(cfg.hireDate || '');
    let cum = 0;
    for (let i = 1; i <= days; i++) {
      const d = new Date(y, m, i);
      map.set(i, cum);
      // 起始日期之前不计工时；只累计属于该段工作的上班日
      if (start && d < start) continue;
      if (jobOnDate(d) !== cfg) continue;
      if (!isWorkdayByConfig(d, cfg)) continue;
      cum += getDailyHours(cfg, d);
    }
    tierCumCache.set(key, map);
  }
  return map.get(date.getDate()) || 0;
}

// 指定日期已工作 hours 小时的平均倍率
function tieredMultiplierFor(job, date, hours) {
  const cfg = job || settings;
  if (!isTieredRateOn(cfg) || !(hours > 0)) return 1;
  return tieredRateFor(tieredCumulativeBefore(cfg, date), hours, jobRateTiers(cfg));
}

// 当前所处档位的倍率：按今天已工作工时推进累计位置，用于计时页「时薪」展示
// （休息日也按已累计工时判断，已过门槛就显示对应倍率后的时薪）
function currentTierMultiplier(state) {
  if (!isTieredRateOn(settings)) return 1;
  const anchor = getShiftAnchorDate(new Date());
  const cum = tieredCumulativeBefore(settings, anchor);
  const worked = state && !state.isRest ? Math.max(0, state.workWorkedMinutes || 0) / 60 : 0;
  return tieredRateFor(cum + worked, 1, jobRateTiers(settings));
}

// 曲线数据：从最早入职月（或 11 个月前）到今天所在的月份；无工作的月份跳过
function getHourlyTrendData() {
  const now = new Date();
  const curIdx = now.getFullYear() * 12 + now.getMonth();
  const jobs = getAllJobs();
  const hireIdxs = jobs
    .map(job => parseDateKey(job.hireDate || ''))
    .filter(Boolean)
    .map(d => d.getFullYear() * 12 + d.getMonth());
  // 副业开始更早时，曲线也要覆盖到对应的月份
  sideJobs.forEach(job => {
    const d = parseDateKey(job.startDate || '');
    if (d) hireIdxs.push(d.getFullYear() * 12 + d.getMonth());
  });
  const earliest = hireIdxs.length ? Math.min(...hireIdxs) : curIdx - 11;
  const startIdx = Math.max(earliest, curIdx - 11);
  const data = [];
  for (let idx = startIdx; idx <= curIdx; idx++) {
    const year = Math.floor(idx / 12);
    const month = idx % 12;
    // 逐日归属到唯一一段工作，避免当前工作与历史工作重复计数
    const counts = new Map();
    const mainDayKeys = new Set();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      const job = jobOnDate(d);
      if (!job || !isWorkdayByConfig(d, job)) continue;
      counts.set(job, (counts.get(job) || 0) + 1);
      mainDayKeys.add(fmtDateKey(d));
    }
    // 主业按各段工作的时薪折算当月收入与工时
    let mainPay = 0;
    let mainHours = 0;
    counts.forEach((days, job) => {
      const hourly = jobHourlyAt(job, new Date(year, month, 1));
      if (!(hourly > 0)) return;
      const dailyHours = getAvgPaidDailyHours(job);
      mainPay += hourly * dailyHours * days;
      mainHours += dailyHours * days;
    });
    // 副业按到手时薪累加收入与计时工时，与主业同一天上班不重复计工作日
    let sidePay = 0;
    let sideHours = 0;
    const sideOnlyDays = new Set();
    sideJobs.forEach(job => {
      for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(year, month, i);
        if (!sideJobIsWorkday(job, d)) continue;
        sidePay += sideJobDayPay(job, d);
        sideHours += sideJobShiftBounds(job, d).paidMinutes / 60;
        const key = fmtDateKey(d);
        if (!mainDayKeys.has(key)) sideOnlyDays.add(key);
      }
    });
    const totalHours = mainHours + sideHours;
    const hourly = totalHours > 0 ? (mainPay + sidePay) / totalHours : 0;
    const workDays = mainDayKeys.size + sideOnlyDays.size;
    if (totalHours > 0 && hourly > 0) {
      data.push({ year, month, workDays, hourly });
    } else {
      // 两段工作之间没有任职记录的月份补 0，曲线上能直接看到空档期
      data.push({ year, month, workDays: 0, hourly: 0 });
    }
  }
  return data;
}

function renderHourlyTrend() {
  const chartEl = document.getElementById('hourlyTrendChart');
  const nowEl = document.getElementById('hourlyTrendNow');
  const deltaEl = document.getElementById('hourlyTrendDelta');
  const unitEl = document.getElementById('hourlyTrendUnit');
  if (!chartEl || !nowEl || !deltaEl) return;

  // 卡片说明跟随是否有副业切换口径
  const descEl = document.getElementById('hourlyTrendDesc');
  if (descEl) {
    descEl.textContent = sideJobs.length
      ? '每个点代表当月平均时薪：当月收入（按当前工资口径，含副业到手）÷（每日计时工时合计）；同月跨两段工作时按工时加权，空档月显示为 0。'
      : '每个点代表当月平均时薪：当月薪资（按当前工资口径）÷（每日计时工时 × 当月工作日数）；同月跨两段工作时按工作日加权，空档月显示为 0。';
  }

  const data = getHourlyTrendData();
  // 统计页每秒刷新，时薪只随设置、历史工作与月份变化，签名一致时跳过重绘
  const sig = JSON.stringify([
    settings.salaryMode,
    jobHistory.map(j => [j.id, j.endDate, ...JOB_FIELDS.map(k => j[k])]),
    settings.monthlySalary, settings.calcMode, settings.hourlyRate,
    settings.salaryHistory, settings.hourlySalaryHistory, settings.socialBase, settings.fundBase,
    settings.workDayMode, settings.workDaysPerMonth,
    settings.startTime, settings.endTime, settings.lunchStart, settings.lunchEnd,
    settings.shiftRotationEnabled, settings.shiftRotationStart, settings.shiftRotationSegments,
    settings.commuteInHourly, settings.commuteInputMode, settings.commuteMinutes,
    settings.commuteMorning, settings.commuteEvening,
    settings.hireDate, settings.probationMonths, settings.probationRatio,
    sideJobs.map(j => [j.id, j.startDate, j.hourlyRate, j.workDayMode, j.workdays,
      j.bigSmallWeekType, j.bigSmallWeekStart, j.startTime, j.endTime, j.customWorkCalendars,
      j.commuteMinutes, j.commuteMorning, j.commuteEvening]),
    data.map(p => [p.year, p.month, p.workDays, p.hourly.toFixed(4)])
  ]);
  if (sig === hourlyTrendSig) return;
  hourlyTrendSig = sig;

  const showEmpty = msg => {
    nowEl.textContent = '—';
    if (unitEl) unitEl.textContent = '/ 小时';
    deltaEl.className = 'hourly-trend-delta';
    deltaEl.textContent = '暂无数据';
    chartEl.innerHTML = `<div class="hourly-trend-empty">${msg}</div>`;
  };

  if (!data.length) { showEmpty('还没有可统计的工作经历，先在「设置」里填好入职日期'); return; }
  if (!data.some(p => p.hourly > 0)) { showEmpty('先去「设置」里填上月薪，时薪曲线才有得画'); return; }

  const last = data[data.length - 1];
  const prev = data.length > 1 ? data[data.length - 2] : null;
  nowEl.textContent = formatMoney(last.hourly);
  // 若最近一个有数据的月份不是本月（例如空档期），单位跟着实际月份走
  const now = new Date();
  if (unitEl) {
    const isCurrentMonth = last.year === now.getFullYear() && last.month === now.getMonth();
    unitEl.textContent = isCurrentMonth ? '/ 小时 · 本月' : `/ 小时 · ${last.month + 1} 月`;
  }

  deltaEl.className = 'hourly-trend-delta';
  if (!prev) {
    deltaEl.textContent = '入职首月';
  } else {
    const diff = last.hourly - prev.hourly;
    if (Math.abs(diff) < 0.005) {
      deltaEl.textContent = '与上月持平';
    } else {
      const up = diff > 0;
      deltaEl.classList.add(up ? 'up' : 'down');
      deltaEl.textContent = `比上月${up ? '多赚' : '少赚'} ${formatMoney(Math.abs(diff))}/小时`;
    }
  }

  // 小折线图：固定 viewBox，随卡片宽度等比缩放
  const W = 340;
  const H = 136;
  const padL = 38;
  const padR = 12;
  const padT = 12;
  const padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const values = data.map(p => p.hourly);
  const dataMax = Math.max(...values);
  // 纵坐标固定从 0 起算，顶部预留 15% 空间避免折线贴边
  const min = 0;
  const max = Math.max(dataMax * 1.15, 1);
  const span = max - min;
  const xOf = i => data.length > 1 ? padL + (plotW * i) / (data.length - 1) : padL + plotW / 2;
  const yOf = v => padT + plotH * (1 - (v - min) / span);

  const axisMoney = v => '¥' + (v >= 100 ? Math.round(v) : v.toFixed(1));
  const gridVals = [max, max / 2, min];
  const grid = gridVals.map((v, i) => {
    const y = yOf(v);
    return `<line x1="${padL}" y1="${y.toFixed(2)}" x2="${W - padR}" y2="${y.toFixed(2)}"`
      + ` stroke="#262626" stroke-width="1"${i === 2 ? '' : ' stroke-dasharray="3 3"'}/>`
      + `<text x="${padL - 6}" y="${(y + 3).toFixed(2)}" text-anchor="end" font-size="9" fill="#666">${axisMoney(v)}</text>`;
  }).join('');

  const pts = data.map((p, i) => [xOf(i), yOf(p.hourly)]);
  const lineD = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const baseY = (padT + plotH).toFixed(2);
  const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(2)} ${baseY}`
    + ` L${pts[0][0].toFixed(2)} ${baseY} Z`;

  const dots = data.map((p, i) => {
    const [x, y] = pts[i];
    const isLast = i === data.length - 1;
    const isGap = !(p.hourly > 0);
    const tip = isGap
      ? `${p.year} 年 ${p.month + 1} 月 · 无工作`
      : `${p.year} 年 ${p.month + 1} 月 · ${p.workDays} 个工作日 · ${formatMoney(p.hourly)}/小时`;
    const highlight = isLast && !isGap;
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${highlight ? 4 : 2.5}"`
      + ` fill="${isGap ? '#1a1a1a' : (highlight ? '#c8ff00' : '#0f0f0f')}"`
      + ` stroke="${isGap ? '#555' : '#c8ff00'}" stroke-width="${highlight ? 0 : 1.6}">`
      + `<title>${tip}</title></circle>`;
  }).join('');

  // 月份标签：9 个以内全显示，更多时隔月显示并保证最后一个月有标签
  const labels = data.map((p, i) => {
    const show = data.length <= 9 || i === 0 || i === data.length - 1
      || (i % 2 === 0 && data.length - 1 - i >= 2);
    if (!show) return '';
    return `<text x="${xOf(i).toFixed(2)}" y="${H - 6}" text-anchor="middle" font-size="9" fill="#777">`
      + `${p.month + 1}月</text>`;
  }).join('');

  chartEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img"`
    + ` aria-label="最近 ${data.length} 个月的时薪变化">`
    + '<defs><linearGradient id="hourlyTrendFill" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0%" stop-color="rgba(200,255,0,.22)"/>'
    + '<stop offset="100%" stop-color="rgba(200,255,0,0)"/>'
    + '</linearGradient></defs>'
    + grid
    + `<path d="${areaD}" fill="url(#hourlyTrendFill)"/>`
    + `<path d="${lineD}" fill="none" stroke="#c8ff00" stroke-width="1.8"`
    + ' stroke-linecap="round" stroke-linejoin="round"/>'
    + dots
    + labels
    + '</svg>';
}

// 统计页：列出该周期的加班费 / 换来的调休时长，没有就不占位
function renderOvertimeLine(id, match) {
  const el = document.getElementById(id);
  if (!el) return;
  if ((settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave') {
    const hours = sumLeaveEarned(match);
    if (hours <= 0) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.textContent = `换得调休 ${hours.toFixed(1)} 小时`;
    return;
  }
  const totals = sumOvertime(match);
  if (totals.hours <= 0) { el.style.display = 'none'; return; }
  el.style.display = '';
  // 未开启联动时金额不在上面的合计里，补一句说明避免误读
  el.textContent = `加班费 ${formatMoney(totals.money)} · 共 ${totals.hours.toFixed(1)} 小时`
    + (isOvertimeLinked() ? '' : '（未计入）');
}

// 计时页：加班费小面板；调休口径展示调休结余，对比口径下按税前 / 税后两组并列
function renderHomeOvertimePanel(todayTotals, monthTotals, linked) {
  const panel = document.getElementById('homeOvertimePanel');
  const grid = document.getElementById('homeOvertimeGrid');
  if (!panel || !grid) return;
  const panelMode = overtimePanelMode();
  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  const titleEl = document.getElementById('homeOvertimeTitle');
  const noteEl = document.getElementById('homeOvertimeNote');

  const cell = (label, valueText, cls) =>
    `<div class="overtime-stat${cls ? ' ' + cls : ''}">`
    + `<div class="val">${valueText}</div><div class="lbl">${label}</div></div>`;

  // 调休口径：展示换得调休 / 已休（请假页）/ 剩余调休
  if (isLeave) {
    const earned = totalLeaveEarned();
    const used = totalLeaveUsed();
    // 关闭展示、或「无数据不展示」且没有任何调休时都不占位
    if (panelMode === 'off' || (panelMode === 'auto' && earned <= 0 && used <= 0)) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = '';
    if (titleEl) titleEl.textContent = '🌙 调休';
    if (noteEl) noteEl.textContent = '';
    grid.classList.add('cols-3');
    grid.innerHTML =
      cell('换得调休', formatHours(earned))
      + cell('已休', formatHours(used))
      + cell('剩余调休', formatHours(earned - used));
    return;
  }

  grid.classList.remove('cols-3');
  if (titleEl) titleEl.textContent = '🌙 加班费';
  // 关闭展示、或「无数据不展示」且没有任何加班时都不占位
  if (panelMode === 'off' || (panelMode === 'auto' && todayTotals.hours <= 0 && monthTotals.hours <= 0)) {
    panel.style.display = 'none';
    return;
  }
  panel.style.display = '';
  if (noteEl) noteEl.textContent = linked ? '' : '· 未计入合计';

  if ((settings.salaryMode || DEFAULTS.salaryMode) === 'compare') {
    // 顺序与上方卡片一致：先税前、后税后
    const now = new Date();
    const grossToday = sumOvertime(overtimeOnDay(fmtDateKey(now)), undefined, true).money;
    const grossMonth = sumOvertime(overtimeInMonth(now.getFullYear(), now.getMonth()), undefined, true).money;
    grid.innerHTML = cell('税前 · 今日', formatMoney(grossToday))
      + cell('税前 · 本月', formatMoney(grossMonth))
      + cell('税后 · 今日', formatMoney(todayTotals.money), 'compare')
      + cell('税后 · 本月', formatMoney(monthTotals.money), 'compare');
    return;
  }
  grid.innerHTML = cell('今日', formatMoney(todayTotals.money)) + cell('本月', formatMoney(monthTotals.money));
}

// ============ 带薪离岗 ============
function togglePaidLeave() {
  if (paidLeaveActive) {
    // 结束本次计时并结算收益
    const earned = (Date.now() - paidLeaveStart) / 1000 / 60 * getMinuteRate();
    paidLeaveSessions.push({
      start: paidLeaveStart,
      end: Date.now(),
      earned: earned
    });
    saveLeave();
    paidLeaveActive = false;
    paidLeaveStart = null;
    document.getElementById('paidLeaveBtn').textContent = '开始计时';
    showToast('带薪离席结束！赚了' + formatMoney(earned));
  } else {
    paidLeaveActive = true;
    paidLeaveStart = Date.now();
    document.getElementById('paidLeaveBtn').textContent = '结束并结算';
    showToast('开始带薪离席！');
  }
  updatePaidLeave();
}

// 清空带薪离席的全部记录（含正在进行的计时）
async function resetPaidLeave() {
  if (!paidLeaveActive && paidLeaveSessions.length === 0) {
    showToast('暂无可重置的记录');
    return;
  }
  if (!(await showConfirm('确定重置带薪离席？已记录的时长和金额将全部清空。', {
    title: '重置带薪离席', okText: '重置'
  }))) return;

  paidLeaveActive = false;
  paidLeaveStart = null;
  paidLeaveSessions = [];
  saveLeave();
  document.getElementById('paidLeaveBtn').textContent = '开始计时';
  updatePaidLeave();
  showToast('带薪离席已重置');
}

function updatePaidLeave() {
  let totalSeconds = 0;
  let totalEarned = 0;

  if (paidLeaveActive && paidLeaveStart) {
    totalSeconds = (Date.now() - paidLeaveStart) / 1000;
    totalEarned = totalSeconds / 60 * getMinuteRate();
  }

  for (const s of paidLeaveSessions) {
    totalEarned += s.earned || 0;
  }

  if (paidLeaveActive && paidLeaveStart) {
    document.getElementById('paidLeaveTimer').textContent = formatTime(totalSeconds);
    document.getElementById('paidLeaveEarned').textContent = formatMoney(totalEarned);
  } else {
    // 未在计时：展示历史累计时长与收益
    let totalSessionSeconds = 0;
    for (const s of paidLeaveSessions) {
      totalSessionSeconds += (s.end - s.start) / 1000;
    }
    document.getElementById('paidLeaveTimer').textContent = formatTime(totalSessionSeconds);
    document.getElementById('paidLeaveEarned').textContent = formatMoney(totalEarned);
  }

  document.getElementById('paidLeaveCount').textContent = `已记录 ${paidLeaveSessions.length} 次`;
}

// ============ 设备成本 ============
function saveDevices() {
  localStorage.setItem('qianxwk_devices', JSON.stringify(devices));
}

function renderDevices() {
  const list = document.getElementById('deviceList');
  list.innerHTML = '';
  devices.forEach((d, idx) => {
    const item = document.createElement('div');
    item.className = 'device-item';
    item.innerHTML = `
      <button class="device-del" onclick="deleteDevice(${idx})" title="删除">×</button>
      <div class="field-group device-name">
        <label>设备名称</label>
        <input type="text" value="${escapeAttr(d.name || '')}" placeholder="例如：耳机" oninput="updateDevice(${idx},'name',this.value)">
      </div>
      <div class="cost-fields">
        <div class="field-group">
          <label>设备价格 (¥)</label>
          <input type="number" value="${escapeAttr(d.price)}" placeholder="请输入设备价格" oninput="updateDevice(${idx},'price',this.value)">
        </div>
        <div class="field-group">
          <label>购买时间</label>
          <input type="text" class="picker-input" data-picker="date" readonly placeholder="YYYY/MM/DD" value="${escapeAttr(formatDateSlash(d.purchase))}" max="${fmtDateKey(new Date())}" oninput="updateDevice(${idx},'purchase',this.value)">
        </div>
      </div>
      <div class="cost-result">
        <div class="rate" id="deviceRate-${idx}">¥0.00</div>
        <div class="rate-label">每小时使用成本</div>
        <div class="usage" id="deviceUsage-${idx}">未填写购买时间</div>
      </div>
    `;
    list.appendChild(item);
    updateDeviceCost(idx);
  });

  // 达到上限时把「添加」按钮置灰并提示
  const addBtn = document.querySelector('.add-device');
  if (addBtn) {
    const limitReached = devices.length >= MAX_DEVICES;
    addBtn.textContent = limitReached ? '最多 ' + MAX_DEVICES + ' 台设备' : '+ 添加设备';
    addBtn.classList.toggle('limit', limitReached);
  }
}

function escapeAttr(val) {
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

// 只更新状态与该设备的成本，不重绘列表（避免输入框失焦）
function updateDevice(idx, field, value) {
  if (!devices[idx]) return;
  devices[idx][field] = value;
  saveDevices();
  updateDeviceCost(idx);
}

// 从购买时间（YYYY-MM-DD）到现在经过的小时数；未填或日期非法返回 0
function getUsedHours(purchase) {
  if (!purchase) return 0;
  const d = parseDateKey(purchase);
  if (!d) return 0;
  return (Date.now() - d.getTime()) / 3600000;
}

function formatUsage(hours) {
  if (hours <= 0) return '未填写购买时间';
  if (hours < 24) return '已使用 ' + hours.toFixed(1) + ' 小时';
  return '已使用 ' + Math.floor(hours / 24) + ' 天 · 约 ' + Math.round(hours) + ' 小时';
}

function updateDeviceCost(idx) {
  const d = devices[idx];
  const rateEl = document.getElementById('deviceRate-' + idx);
  if (!d || !rateEl) return;

  const price = parseFloat(d.price) || 0;
  const usedHours = getUsedHours(d.purchase);
  const rate = usedHours > 0 ? price / usedHours : 0;

  rateEl.textContent = '¥' + rate.toFixed(2);
  const usageEl = document.getElementById('deviceUsage-' + idx);
  if (usageEl) usageEl.textContent = formatUsage(usedHours);
}

// 使用时长随时间增长，统计页每秒刷新时同步更新
function updateAllDeviceCosts() {
  devices.forEach((d, idx) => updateDeviceCost(idx));
}

function addDevice() {
  if (devices.length >= MAX_DEVICES) {
    showToast('最多添加 ' + MAX_DEVICES + ' 台设备');
    return;
  }
  devices.push({ name: '', price: '', purchase: '' });
  saveDevices();
  renderDevices();
  const items = document.querySelectorAll('#deviceList .device-name input');
  if (items.length) items[items.length - 1].focus();
}

function deleteDevice(idx) {
  devices.splice(idx, 1);
  saveDevices();
  renderDevices();
}

// ============ 加班 ============
const OVERTIME_KEY = 'qianxwk_overtime';

function saveOvertime() {
  localStorage.setItem(OVERTIME_KEY, JSON.stringify(overtimeRecords));
}

// 小时数展示（保留 1 位）
function formatHours(h) {
  return (Math.round(h * 10) / 10).toFixed(1) + ' 小时';
}

// 旧版「调休口径」的加班记录不再计入金额，仅保留在本地数据中
function overtimeSettleOf(record) {
  return record.settle === 'leave' ? 'leave' : 'money';
}

// 起止日期之间包含首尾的自然日天数（不跳过休息日）
function rangeCalendarDays(startKey, endKey) {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  if (!start || !end || end < start) return 0;
  const ms = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())
    - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  return Math.floor(ms / 86400000) + 1;
}

// 起止日期之间包含首尾的工作日天数（自动跳过休息日）
function rangeWorkdays(startKey, endKey) {
  const start = parseDateKey(startKey);
  const end = parseDateKey(endKey);
  if (!start || !end || end < start) return 0;
  let count = 0;
  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (cur <= last) {
    const day = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate());
    const job = jobOnDate(day);
    if (isWorkdayByConfig(day, job || settings)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

// 日期加天数后的日期键
function shiftDateKey(key, days) {
  const d = parseDateKey(key);
  if (!d) return '';
  d.setDate(d.getDate() + days);
  return fmtDateKey(d);
}

// 按天录入的加班：开始 / 结束日期之间的自然日天数折算成小时数
function overtimeRangeHours() {
  const startKey = fmtDateKey(parseDateKey(document.getElementById('overtimeDate').value) || new Date());
  const endKey = fmtDateKey(parseDateKey(document.getElementById('overtimeEndDate').value) || new Date());
  const side = overtimeSelectedSideJob();
  return rangeCalendarDays(startKey, endKey) * (side ? sideJobDailyHours(side) : getDailyHours());
}

// 加班录入当前选中的副业；主业时返回 null
function overtimeSelectedSideJob() {
  if (!overtimeJobId || overtimeJobId === 'main') return null;
  return sideJobs.find(j => j.id === overtimeJobId) || null;
}

// 当前选中的加班倍率：预设档位直接取，自定义取输入框
function currentOvertimeRate() {
  if (overtimeRateMode === 'custom') {
    return parseFloat(document.getElementById('overtimeRate').value) || 0;
  }
  return parseFloat(overtimeRateMode) || 0;
}

function selectOvertimeRate(value) {
  overtimeRateMode = value;
  document.querySelectorAll('#overtimeRateMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.rate === value);
  });
  // 只有「自定义」才露出输入框
  const input = document.getElementById('overtimeRate');
  const isCustom = value === 'custom';
  input.style.display = isCustom ? '' : 'none';
  if (!isCustom) input.value = '';
  updateOvertimePreview();
}

function selectOvertimeUnit(unit) {
  overtimeUnit = unit === 'day' ? 'day' : 'hour';
  const isDay = overtimeUnit === 'day';
  document.querySelectorAll('#overtimeUnit .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.unit === overtimeUnit);
  });
  // 按天录入：加班日期变为开始日期，时长框变为结束日期（默认都取今天）
  const amountInput = document.getElementById('overtimeAmount');
  const endInput = document.getElementById('overtimeEndDate');
  const dateLabel = document.getElementById('overtimeDateLabel');
  const secondLabel = document.getElementById('overtimeSecondLabel');
  if (dateLabel) dateLabel.textContent = isDay ? '开始日期' : '加班日期';
  if (secondLabel) secondLabel.textContent = isDay ? '结束日期' : '加班时长';
  if (amountInput) {
    amountInput.style.display = isDay ? 'none' : '';
    amountInput.disabled = false;
    if (!isDay) amountInput.value = '';
  }
  if (endInput) {
    endInput.style.display = isDay ? '' : 'none';
    if (isDay && !endInput.value) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  }
  const dateInput = document.getElementById('overtimeDate');
  if (isDay && dateInput && !dateInput.value) dateInput.value = formatDateSlash(fmtDateKey(new Date()));
  updateOvertimePreview();
}

// 加班记录是否记在某份副业上
function isSideOvertime(record) {
  return !!(record && record.jobId && record.jobId !== 'main');
}

// 副业每日工时：上下班时间差，下班早于上班视为跨天
function sideJobDailyHours(job) {
  if (!job) return 0;
  const start = timeToMinutes(job.startTime);
  let end = timeToMinutes(job.endTime);
  if (end <= start) end += 1440;
  return Math.max(0, (end - start) / 60);
}

// ============ 副业计时 ============
// 副业自定义上班日期：优先取该月日历，未选择时回落到兜底星期
function sideJobCustomDates(job, monthKey) {
  const map = job && job.customWorkCalendars;
  return map && Array.isArray(map[monthKey]) ? map[monthKey] : [];
}

// 副业上班日：法定节假日与调休补班沿用主业规则，休息制度按副业自己的设置
function sideJobIsWorkday(job, date) {
  if (!job) return false;
  // 开始日期之前的班次不计收益
  if (fmtDateKey(date) < job.startDate) return false;
  const t = dayType(date);
  if (t === 'makeup') return true;
  if (t === 'holiday') return false;
  const dow = date.getDay();
  const mode = job.workDayMode || 'custom';
  if (mode === 'double') return dow !== 0 && dow !== 6;
  if (mode === 'single') return dow !== 0;
  if (mode === 'bigsmall') {
    return bigSmallWeekTypeOf(date, job) === 'big' ? (dow !== 0 && dow !== 6) : dow !== 0;
  }
  // 自定义：按该月日历逐日判断，没有日历的月份回落到兜底星期
  const dates = sideJobCustomDates(job, monthKeyOf(date));
  if (dates.length) return dates.includes(fmtDateKey(date));
  return (job.workdays || []).includes(dow);
}

// 副业通勤拆分：开启后合计模式往返各半，往返模式分别取；
// 是否计入统一跟随设置页的「纳入时薪计算」，与主业一致只摊薄时薪、不额外增加副业收入
function sideJobCommute(job) {
  if (!job || !settings.commuteInHourly) return { before: 0, after: 0, total: 0 };
  // 计时方式与主业共用同一套设置
  if ((settings.commuteInputMode || DEFAULTS.commuteInputMode) === 'split') {
    const before = Math.max(0, parseFloat(job.commuteMorning) || 0);
    const after = Math.max(0, parseFloat(job.commuteEvening) || 0);
    return { before, after, total: before + after };
  }
  const total = Math.max(0, parseFloat(job.commuteMinutes) || 0);
  return { before: total / 2, after: total / 2, total };
}

// 某天开始的副业班次：工作区间 + 含通勤的计酬区间，下班早于上班视为跨天
function sideJobShiftBounds(job, date) {
  const startMin = timeToMinutes(job.startTime);
  let endMin = timeToMinutes(job.endTime);
  if (endMin <= startMin) endMin += 1440;
  const commute = sideJobCommute(job);
  const base = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return {
    workStart: new Date(base + startMin * 60000),
    workEnd: new Date(base + endMin * 60000),
    start: new Date(base + (startMin - commute.before) * 60000),
    end: new Date(base + (endMin + commute.after) * 60000),
    crossDay: endMin > 1440,
    workMinutes: endMin - startMin,
    paidMinutes: endMin - startMin + commute.total,
    commuteBefore: commute.before,
    commuteAfter: commute.after
  };
}

function sideJobRate(job) {
  return Math.max(0, parseFloat(job && job.hourlyRate) || 0);
}

// 副业某天开始的班次全天收益（休息日为 0）：通勤计入时仍按上班时长计总额
function sideJobDayPay(job, date) {
  if (!sideJobIsWorkday(job, date)) return 0;
  return sideJobRate(job) * sideJobShiftBounds(job, date).workMinutes / 60;
}

// 副业班次进行到 now 时已产生的收益：未开始为 0，结束后为整天
function sideJobShiftEarned(job, date, now) {
  if (!sideJobIsWorkday(job, date)) return 0;
  const rate = sideJobRate(job);
  if (rate <= 0) return 0;
  const b = sideJobShiftBounds(job, date);
  if (b.paidMinutes <= 0 || now <= b.start) return 0;
  const worked = Math.min(b.paidMinutes, (now - b.start) / 60000);
  // 把日收入摊到含通勤的时长上：通勤时段提前开始计时赚，总额不变
  return rate * b.workMinutes / b.paidMinutes * worked / 60;
}

// 今天副业的实时收益：今天开始的班次 + 跨天延续到今天的昨天班次
function sideJobsEarnedToday(now) {
  const ref = now || new Date();
  const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  let total = 0;
  sideJobs.forEach(job => {
    total += sideJobShiftEarned(job, today, ref);
    // 昨天开始的班次跨过零点时，今天仍在计收益
    if (sideJobShiftBounds(job, yesterday).end > today) {
      total += sideJobShiftEarned(job, yesterday, ref);
    }
  });
  return total;
}

// 指定年月的副业收益：过去的日期按整天计，今天按已进行时长实时累计，未来日期不计
function sideJobsEarnedInMonth(year, month, now) {
  const ref = now || new Date();
  const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const todayKey = fmtDateKey(today);
  const days = new Date(year, month + 1, 0).getDate();
  let total = 0;
  sideJobs.forEach(job => {
    for (let i = 1; i <= days; i++) {
      const d = new Date(year, month, i);
      if (d > today) break;
      total += fmtDateKey(d) === todayKey ? sideJobShiftEarned(job, d, ref) : sideJobDayPay(job, d);
    }
  });
  return total;
}

// 本月副业收益：每天按当天开始的班次计价，今天按已进行时长实时累计
function sideJobsEarnedThisMonth(now) {
  const ref = now || new Date();
  return sideJobsEarnedInMonth(ref.getFullYear(), ref.getMonth(), ref);
}

// 指定年份截至今天的副业收益；往年按整年累计
function sideJobsEarnedInYear(year, now) {
  const ref = now || new Date();
  const lastMonth = year === ref.getFullYear() ? ref.getMonth() : 11;
  let total = 0;
  for (let m = 0; m <= lastMonth; m++) total += sideJobsEarnedInMonth(year, m, ref);
  return total;
}

// 副业累计：按各自开始日期逐日统计打工日、计时工时与到手收益，
// 今天按已进行时长实时累计
function getSideJobsLifeStats(endDate, now) {
  const ref = now || new Date();
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  const endKey = fmtDateKey(end);
  const dayKeys = new Set();
  let hours = 0;
  let earned = 0;
  let firstStart = null;
  sideJobs.forEach(job => {
    const start = parseDateKey(job.startDate);
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    if (d <= end && (!firstStart || d < firstStart)) firstStart = new Date(d);
    for (; d <= end; d.setDate(d.getDate() + 1)) {
      if (!sideJobIsWorkday(job, d)) continue;
      dayKeys.add(fmtDateKey(d));
      // 与主业一致：计时口径下通勤时间也计入卖给工位的工时
      hours += sideJobShiftBounds(job, d).paidMinutes / 60;
      earned += fmtDateKey(d) === endKey ? sideJobShiftEarned(job, d, ref) : sideJobDayPay(job, d);
    }
  });
  return { dayKeys, hours, earned, firstStart };
}

// 副业某月全月预计收益：用于月度进度条分母，与月薪的全月口径保持一致
function sideJobsMonthPay(year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  let total = 0;
  sideJobs.forEach(job => {
    for (let i = 1; i <= days; i++) total += sideJobDayPay(job, new Date(year, month, i));
  });
  return total;
}

// 当前正在进行的副业班次（跨天时沿用昨天开始的班次），没有则返回 null
function activeSideJobAt(now) {
  const ref = now || new Date();
  const today = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const findIn = (job, date) => {
    const b = sideJobShiftBounds(job, date);
    return ref >= b.start && ref < b.end && sideJobIsWorkday(job, date) ? b : null;
  };
  for (const job of sideJobs) {
    const bounds = findIn(job, today);
    if (bounds) return { job, bounds };
  }
  for (const job of sideJobs) {
    const bounds = findIn(job, yesterday);
    if (bounds && bounds.end > today) return { job, bounds };
  }
  return null;
}

// 副业当前所处时段：morning 去程通勤 / work 上班 / evening 返程通勤
function sidePhaseOf(activeSide, now) {
  const b = activeSide.bounds;
  const beforeMs = b.commuteBefore * 60000;
  const afterMs = b.commuteAfter * 60000;
  if (beforeMs > 0 && now < b.workStart) {
    const remainMs = Math.max(0, b.workStart - now);
    return { phase: 'morning', remainMs, totalMs: beforeMs, elapsedMs: beforeMs - remainMs };
  }
  if (afterMs > 0 && now >= b.workEnd) {
    const remainMs = Math.max(0, b.end - now);
    return { phase: 'evening', remainMs, totalMs: afterMs, elapsedMs: afterMs - remainMs };
  }
  const totalMs = b.workMinutes * 60000;
  const elapsedMs = Math.max(0, Math.min(totalMs, now - b.workStart));
  return { phase: 'work', remainMs: Math.max(0, b.workEnd - now), totalMs, elapsedMs };
}

// 副业记录折算每日工时：优先取当前副业设置，副业被删除时回落到记录快照
function overtimeSideDailyHours(record) {
  const job = sideJobs.find(j => j.id === record.jobId);
  if (job) return sideJobDailyHours(job);
  const snap = parseFloat(record.jobDailyHours);
  return snap > 0 ? snap : 0;
}

// 记录折算成小时数：按「天」录入时，一天按该记录所属工作的每日工时算
function overtimeHours(record) {
  const amount = Math.max(0, parseFloat(record.amount) || 0);
  if (record.unit !== 'day') return amount;
  if (isSideOvertime(record)) return amount * overtimeSideDailyHours(record);
  const d = parseDateKey(record.date);
  const job = d ? jobOnDate(d) : null;
  return amount * getDailyHours(job || settings, d || undefined);
}

// 加班记录的基准时薪：副业取到手时薪，主业按当天所属工作与税前 / 税后口径
function overtimeBaseRate(record, grossOnly) {
  if (isSideOvertime(record)) {
    const job = sideJobs.find(j => j.id === record.jobId);
    const rate = job ? parseFloat(job.hourlyRate) : parseFloat(record.jobRate);
    return Math.max(0, rate || 0);
  }
  return hourlyRateForDate(record.date, grossOnly);
}

// 应得加班费 = 小时数 × 该记录所属工作的时薪 × 倍率
function overtimeEarned(record, hourlyRate) {
  const rate = Math.max(0, parseFloat(record.rate) || 0);
  const base = typeof hourlyRate === 'number' ? hourlyRate : overtimeBaseRate(record);
  return overtimeHours(record) * base * rate;
}

// 加班记录的工作名称：主业或副业名
function overtimeJobLabel(record) {
  if (!isSideOvertime(record)) return '主业';
  const job = sideJobs.find(j => j.id === record.jobId);
  return '副业·' + (job ? (job.name || '副业') : (record.jobName || '已删除'));
}

// 计时页联动：仅「给钱」且开启联动时，才把加班应得算进首页
function isOvertimeLinked() {
  return (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'money' && !!settings.overtimeSync;
}

// 累计「调休口径」加班换来的可调休时长
function totalLeaveEarned() {
  let h = 0;
  overtimeRecords.forEach(r => {
    if (overtimeSettleOf(r) !== 'leave') return;
    h += overtimeHours(r);
  });
  return h;
}

// 按日期条件汇总「调休口径」加班换来的时长（小时）
function sumLeaveEarned(match) {
  let hours = 0;
  overtimeRecords.forEach(r => {
    if (overtimeSettleOf(r) !== 'leave') return;
    const d = parseDateKey(r.date);
    if (!d || !match(d)) return;
    hours += overtimeHours(r);
  });
  return hours;
}

// 已消耗的调休时长：统一取请假页里「调休」类型的记录
function totalLeaveUsed() {
  let h = 0;
  leaveRecords.forEach(r => {
    if (r.kind !== 'comp') return;
    h += leaveRecordHours(r);
  });
  return h;
}

// 按日期条件汇总「给钱模式」加班，返回 { money, hours }；不受联动开关影响
// hourlyRate 省略时按每条记录所属工作的时薪计算，兼容历史工作
function sumOvertime(match, hourlyRate, grossOnly) {
  let money = 0;
  let hours = 0;
  overtimeRecords.forEach(r => {
    if (overtimeSettleOf(r) !== 'money') return;
    const d = parseDateKey(r.date);
    if (!d || !match(d)) return;
    hours += overtimeHours(r);
    // 副业记录固定按到手时薪折算，不受主业的税前 / 税后口径影响
    money += (typeof hourlyRate === 'number' && !isSideOvertime(r))
      ? overtimeEarned(r, hourlyRate)
      : overtimeEarned(r, overtimeBaseRate(r, grossOnly));
  });
  return { money: money, hours: hours };
}

// 计入计时页 / 统计的加班金额（受「给钱 + 计入」开关控制）
function linkedOvertime(match, hourlyRate, grossOnly) {
  return isOvertimeLinked() ? sumOvertime(match, hourlyRate, grossOnly).money : 0;
}

// 常用日期范围
function overtimeOnDay(dateKey) {
  return d => fmtDateKey(d) === dateKey;
}

function overtimeInMonth(year, month) {
  return d => d.getFullYear() === year && d.getMonth() === month;
}

function overtimeInYear(year) {
  return d => d.getFullYear() === year;
}

// 加班设置已挪到加班页，不再走「保存参数」，改动即时落盘（只覆盖这几个键，避免带上其它未保存的表单改动）
function persistOvertimeSettings() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('qianxwk_settings')) || {}; } catch (e) { saved = {}; }
  saved.overtimeSettle = settings.overtimeSettle;
  saved.overtimeSync = settings.overtimeSync;
  saved.overtimePanelShow = settings.overtimePanelShow;
  localStorage.setItem('qianxwk_settings', JSON.stringify(saved));
}

// 加班页：加班结算方式（给钱/调休；已休的调休记录统一在请假页）
function selectOvertimeSettle(mode) {
  settings.overtimeSettle = mode === 'leave' ? 'leave' : 'money';
  const isLeave = settings.overtimeSettle === 'leave';
  document.querySelectorAll('#overtimeSettle .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.settle === settings.overtimeSettle);
  });

  // 调休不产生金额，自动切到「不计入」并锁住该项
  if (isLeave) {
    settings.overtimeSync = false;
    document.querySelectorAll('#overtimeSync .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.sync === 'off');
    });
  }
  syncOvertimeModeUI();
  updateOvertimeSyncDisabled();
  updateOvertimeHint();
  renderOvertime();
  updateOvertimePreview();
  persistOvertimeSettings();
}

// 调休模式下加班只累计时长、不折算金额，同步标题 / 说明与倍率区域
function syncOvertimeModeUI() {
  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  const title = document.getElementById('recordCardTitle');
  const desc = document.getElementById('recordCardDesc');
  if (title) title.textContent = '🪫 记一笔加班';
  if (desc) {
    desc.textContent = isLeave
      ? '按加班那天填，累计时长用来调休；休掉的部分去「请假」页记调休'
      : '按加班那天填。倍率选工作日 1.5、休息日 2、法定节假日 3，也可自定义';
  }
  const rateGroup = document.getElementById('overtimeRateGroup');
  if (rateGroup) rateGroup.style.display = isLeave ? 'none' : '';
  const previewBox = document.getElementById('overtimePreviewBox');
  if (previewBox) previewBox.style.display = isLeave ? 'none' : '';
}

// 「加班金额计入计时页」的可用状态：调休模式、或计时页已隐藏卡片时都不可改
function updateOvertimeSyncDisabled() {
  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  const panelHidden = overtimePanelMode() === 'off';
  const syncSeg = document.getElementById('overtimeSync');
  if (syncSeg) syncSeg.classList.toggle('disabled', isLeave || panelHidden);
}

// 「加班设置」底部合并说明：同时说明结算方式与是否计入计时页
function updateOvertimeHint() {
  const hint = document.getElementById('overtimeSettleHint');
  if (!hint) return;
  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  if (isLeave) {
    hint.textContent = '加班不计金额，累计时长用来调休；休掉多少去「请假」页记调休';
  } else if (overtimePanelMode() === 'off') {
    hint.textContent = '加班按倍率折算成应得金额；计时页已隐藏加班费卡片，无需计入';
  } else {
    hint.textContent = '加班按倍率折算成应得金额；计入后，加班金额会加进计时页的今日 / 本月已赚';
  }
}

// 加班页：加班金额是否计入计时页
function selectOvertimeSync(on) {
  settings.overtimeSync = !!on;
  document.querySelectorAll('#overtimeSync .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.sync === 'on') === !!on);
  });
  persistOvertimeSettings();
}

// 加班页：计时页加班费卡片展示模式：auto 有则展示 / always 始终展示 / off 始终隐藏
function overtimePanelMode() {
  const v = settings.overtimePanelShow;
  return v === 'always' || v === 'off' ? v : 'auto';
}

// 加班页：设置计时页加班费卡片的展示方式
function selectOvertimePanelShow(mode) {
  if (mode !== 'always' && mode !== 'auto' && mode !== 'off') mode = 'auto';
  settings.overtimePanelShow = mode;
  document.querySelectorAll('#overtimePanelShow .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.show === mode);
  });
  const hint = document.getElementById('overtimePanelShowHint');
  if (hint) {
    hint.textContent = mode === 'off'
      ? '计时页不再显示加班费小面板，数据仍可在加班页查看'
      : (mode === 'auto'
        ? '有加班记录时在计时页显示今日 / 本月加班费小面板，没有则不占位'
        : '计时页始终显示今日 / 本月加班费小面板');
  }
  // 隐藏卡片后，加班费也就不在计时页体现，自动切到「不计入」并锁住该项
  if (mode === 'off') {
    settings.overtimeSync = false;
    document.querySelectorAll('#overtimeSync .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.sync === 'off');
    });
  }
  updateOvertimeSyncDisabled();
  updateOvertimeHint();
  persistOvertimeSettings();
}

function updateOvertimePreview() {
  const preview = document.getElementById('overtimePreview');
  if (!preview) return;
  // 调休模式不折算金额，只提示结算方式
  if ((settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave') {
    preview.classList.remove('rate-cols');
    preview.textContent = '调休';
    return;
  }
  const amount = parseFloat(document.getElementById('overtimeAmount').value) || 0;
  const rate = currentOvertimeRate();
  // 按天录入时按开始 / 结束日期之间的自然日天数折算（加班不跳过休息日）
  const hours = overtimeUnit === 'day' ? overtimeRangeHours() : amount;
  const side = overtimeSelectedSideJob();
  // 副业按到手时薪折算，不区分税前 / 税后
  const net = hours * (side ? Math.max(0, parseFloat(side.hourlyRate) || 0) : getHourlyRate()) * rate;
  if (side) {
    preview.classList.remove('rate-cols');
    preview.innerHTML = `${formatMoney(net)}<span class="rate-badge">到手</span>`;
    return;
  }

  // 对比口径：税前、税后都算出来并排展示
  if ((settings.salaryMode || DEFAULTS.salaryMode) === 'compare') {
    const gross = hours * getGrossHourlyRate() * rate;
    preview.innerHTML =
      `<div class="rate-col"><span class="rate-val">${formatMoney(gross)}</span><span class="rate-badge">税前</span></div>` +
      `<div class="rate-col"><span class="rate-val">${formatMoney(net)}</span><span class="rate-badge">税后</span></div>`;
    preview.classList.add('rate-cols');
    return;
  }
  preview.classList.remove('rate-cols');
  // 单一口径：金额条只放金额，口径文字贴在条内右上角
  const tag = (settings.salaryMode || DEFAULTS.salaryMode) === 'gross' ? '税前' : '税后';
  preview.innerHTML = `${formatMoney(net)}<span class="rate-badge">${tag}</span>`;
}

function addOvertime() {
  const isLeaveMode = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  const startKey = fmtDateKey(parseDateKey(document.getElementById('overtimeDate').value) || new Date());
  let endDate = '';
  let amount;
  // 按天录入：开始 / 结束日期之间的自然日天数即为加班天数（不跳过休息日）
  if (overtimeUnit === 'day') {
    const endKey = fmtDateKey(parseDateKey(document.getElementById('overtimeEndDate').value) || new Date());
    if (endKey < startKey) { showToast('结束日期不能早于开始日期'); return; }
    amount = rangeCalendarDays(startKey, endKey);
    endDate = endKey;
  } else {
    amount = parseFloat(document.getElementById('overtimeAmount').value);
  }
  const rate = currentOvertimeRate();
  if (!amount || amount <= 0) { showToast('先填加班时长'); return; }
  // 调休模式不折算金额，不需要倍率
  if (!isLeaveMode && (!rate || rate <= 0)) {
    showToast(overtimeRateMode === 'custom' ? '先填自定义倍率' : '先选加班倍率');
    return;
  }

  const side = overtimeSelectedSideJob();
  overtimeRecords.unshift({
    date: startKey,
    endDate: endDate,
    amount: amount,
    unit: overtimeUnit,
    rate: rate || 1,
    settle: isLeaveMode ? 'leave' : 'money',
    // 记录归属：副业保存领取时薪与每日工时快照，副业删除后仍可正确折算
    jobId: side ? side.id : 'main',
    jobName: side ? (side.name || '副业') : (settings.companyName || '主业'),
    jobRate: side ? Math.max(0, parseFloat(side.hourlyRate) || 0) : 0,
    jobDailyHours: side ? sideJobDailyHours(side) : 0,
    ts: Date.now()
  });
  saveOvertime();
  renderOvertime();

  if (overtimeUnit !== 'day') document.getElementById('overtimeAmount').value = '';
  // 预设档位保留选择，方便连着记几笔；自定义则清空输入框
  if (overtimeRateMode === 'custom') document.getElementById('overtimeRate').value = '';
  updateOvertimePreview();
  showToast('已记下这笔加班');
}

async function deleteOvertime(idx) {
  const record = overtimeRecords[idx];
  if (!record) return;
  const dateLabel = record.date ? `${formatDateSlash(record.date)} 的` : '这条';
  if (!(await showConfirm(`确定删除${dateLabel}加班记录吗？`, {
    title: '删除加班记录', okText: '删除'
  }))) return;
  const at = overtimeRecords.indexOf(record);
  if (at < 0) return;
  overtimeRecords.splice(at, 1);
  saveOvertime();
  renderOvertime();
}

// ===== 加班记录编辑 =====
let overtimeEditIdx = null;

// 该日期所属工作的每日工时（小时）；副业记录按副业上下班时间折算
function overtimeDailyHours(dateKey, record) {
  if (record && isSideOvertime(record)) return overtimeSideDailyHours(record);
  const d = parseDateKey(dateKey);
  const job = d ? jobOnDate(d) : null;
  return getDailyHours(job || settings, d || undefined);
}

function openOvertimeEdit(idx) {
  const record = overtimeRecords[idx];
  if (!record) return;
  overtimeEditIdx = idx;
  const overlay = document.getElementById('overtimeEditModal');
  if (!overlay) return;

  document.getElementById('oeDate').value = formatDateSlash(record.date);
  document.getElementById('oeEndDate').value = record.endDate ? formatDateSlash(record.endDate) : '';
  document.getElementById('oeAmount').value = record.amount;
  // 调休口径只累计时长，不涉及倍率
  const rateField = document.getElementById('oeRateField');
  if (rateField) rateField.style.display = overtimeSettleOf(record) === 'leave' ? 'none' : '';
  const rateInput = document.getElementById('oeRate');
  if (rateInput) rateInput.value = record.rate || 1;
  setOvertimeEditUnit(record.unit === 'day' ? 'day' : 'hour', true);

  overlay.classList.add('show');
  overlay.scrollTop = 0;
}

function closeOvertimeEdit() {
  const overlay = document.getElementById('overtimeEditModal');
  if (overlay) overlay.classList.remove('show');
  overtimeEditIdx = null;
}

// 按单位切换编辑框的可见输入项与标签
function applyOvertimeEditUnitUI(unit) {
  const isDay = unit === 'day';
  document.querySelectorAll('#oeUnit .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.unit === unit);
  });
  const dateLabel = document.getElementById('oeDateLabel');
  if (dateLabel) dateLabel.textContent = isDay ? '开始日期' : '加班日期';
  const secondLabel = document.getElementById('oeSecondLabel');
  if (secondLabel) secondLabel.textContent = isDay ? '结束日期' : '加班时长';
  const amountInput = document.getElementById('oeAmount');
  const endInput = document.getElementById('oeEndDate');
  if (amountInput) {
    amountInput.dataset.unit = unit;
    amountInput.step = isDay ? '1' : '0.5';
    amountInput.style.display = isDay ? 'none' : '';
  }
  if (endInput) {
    endInput.style.display = isDay ? '' : 'none';
    if (isDay && !endInput.value) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  }
}

// keepAmount 为 true 时不按单位换算，直接沿用刚回填的数值
function setOvertimeEditUnit(unit, keepAmount) {
  const next = unit === 'day' ? 'day' : 'hour';
  const input = document.getElementById('oeAmount');
  if (!input) return;
  const prev = input.dataset.unit || next;
  if (!keepAmount && prev !== next) {
    const dateKey = fmtDateKey(parseDateKey(document.getElementById('oeDate').value) || new Date());
    const rec = overtimeEditIdx !== null ? overtimeRecords[overtimeEditIdx] : null;
    const perDay = overtimeDailyHours(dateKey, rec);
    const value = parseFloat(input.value) || 0;
    if (next === 'day' && perDay > 0) {
      // 小时换算成天，并据此回填结束日期（加班不跳过休息日，按自然日推算）
      const days = Math.max(1, Math.round(value / perDay));
      document.getElementById('oeEndDate').value = formatDateSlash(shiftDateKey(dateKey, days - 1));
    } else if (next === 'hour' && perDay > 0) {
      const startKey = fmtDateKey(parseDateKey(document.getElementById('oeDate').value) || new Date());
      const endKey = fmtDateKey(parseDateKey(document.getElementById('oeEndDate').value) || new Date());
      const days = rangeCalendarDays(startKey, endKey);
      input.value = String(Math.round(days * perDay * 10) / 10);
    }
  }
  applyOvertimeEditUnitUI(next);
}

function selectOvertimeEditUnit(unit) {
  setOvertimeEditUnit(unit, false);
}

function saveOvertimeEdit() {
  if (overtimeEditIdx === null) return;
  const record = overtimeRecords[overtimeEditIdx];
  if (!record) { closeOvertimeEdit(); return; }

  const date = fmtDateKey(parseDateKey(document.getElementById('oeDate').value) || new Date());
  const unit = document.getElementById('oeAmount').dataset.unit === 'day' ? 'day' : 'hour';
  let endDate = '';
  let amount;
  if (unit === 'day') {
    const endKey = fmtDateKey(parseDateKey(document.getElementById('oeEndDate').value) || new Date());
    if (endKey < date) { showToast('结束日期不能早于开始日期'); return; }
    amount = rangeCalendarDays(date, endKey);
    endDate = endKey;
  } else {
    amount = parseFloat(document.getElementById('oeAmount').value);
  }
  if (!amount || amount <= 0) {
    showToast(unit === 'day' ? '先填加班天数' : '先填加班时长');
    return;
  }

  let rate = record.rate || 1;
  if (overtimeSettleOf(record) === 'money') {
    rate = parseFloat(document.getElementById('oeRate').value);
    if (!rate || rate <= 0) { showToast('先填薪资倍率'); return; }
  }

  record.date = date;
  record.endDate = endDate;
  record.unit = unit;
  record.amount = amount;
  record.rate = rate;
  saveOvertime();
  renderOvertime();
  updateAll();
  closeOvertimeEdit();
  showToast('已保存修改');
}

function formatOvertimeDate(key) {
  return formatDateSlash(key);
}

// 加班录入的工作选择：有副业且当前为「给钱」结算时展示
function renderOvertimeJobPicker() {
  const group = document.getElementById('overtimeJobGroup');
  const box = document.getElementById('overtimeJobPicker');
  if (!group || !box) return;
  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  if (isLeave || !sideJobs.length) {
    group.style.display = 'none';
    overtimeJobId = 'main';
    return;
  }
  group.style.display = '';
  if (overtimeJobId !== 'main' && !sideJobs.some(j => j.id === overtimeJobId)) {
    overtimeJobId = 'main';
  }
  const items = [{ id: 'main', label: '主业' }].concat(
    sideJobs.map(j => ({ id: j.id, label: '副业·' + (j.name || '副业') }))
  );
  box.innerHTML = items.map(it =>
    `<option value="${it.id}">${escapeLedgerText(it.label)}</option>`
  ).join('');
  box.value = overtimeJobId;
  syncCustomSelect(box);
}

function selectOvertimeJob(id) {
  overtimeJobId = id || 'main';
  const box = document.getElementById('overtimeJobPicker');
  if (box) {
    box.value = overtimeJobId;
    syncCustomSelect(box);
  }
  updateOvertimePreview();
}

function renderOvertime() {
  const list = document.getElementById('overtimeList');
  if (!list) return;
  renderOvertimeJobPicker();

  const isLeave = (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave';
  const isCompare = (settings.salaryMode || DEFAULTS.salaryMode) === 'compare';
  // 单一口径下的口径标注：税前 / 税后
  const modeTag = (settings.salaryMode || DEFAULTS.salaryMode) === 'gross' ? '税前' : '税后';
  const summary = document.getElementById('overtimeSummary');

  // 只取当前口径的加班记录（给钱 / 调休）；已休的调休记录统一在请假页
  const modeRecords = overtimeRecords.filter(r => overtimeSettleOf(r) === (isLeave ? 'leave' : 'money'));

  if (!modeRecords.length) {
    summary.textContent = '还没有记录。被留下加班的那天，回来记一笔。';
  } else if (isLeave) {
    // 调休口径：换来的调休减去请假页已休的调休
    const earned = totalLeaveEarned();
    const used = totalLeaveUsed();
    summary.textContent = `换得调休 ${formatHours(earned)} · 已休 ${formatHours(used)} · 剩余 ${formatHours(earned - used)}`;
  } else if (isCompare) {
    // 对比口径：税前、税后各算一份
    let net = 0;
    let gross = 0;
    modeRecords.forEach(r => {
      net += overtimeEarned(r);
      // 副业没有税前 / 税后之分，overtimeBaseRate 会固定返回到手时薪
      gross += overtimeEarned(r, overtimeBaseRate(r, true));
    });
    summary.textContent = `共 ${modeRecords.length} 笔 · 应得合计 税前 ${formatMoney(gross)} / 税后 ${formatMoney(net)}`;
  } else {
    let total = 0;
    modeRecords.forEach(r => { total += overtimeEarned(r); });
    summary.textContent = `共 ${modeRecords.length} 笔 · 应得合计 ${formatMoney(total)}（${modeTag}）`;
  }

  // 按新增顺序倒序
  const recordTs = r => {
    if (r.ts) return r.ts;
    const d = parseDateKey(r.date);
    return d ? d.getTime() : 0;
  };
  const rows = [];
  overtimeRecords.forEach((r, i) => {
    if (overtimeSettleOf(r) !== (isLeave ? 'leave' : 'money')) return;
    rows.push({ r: r, i: i, ts: recordTs(r) });
  });
  rows.sort((a, b) => b.ts - a.ts);

  list.innerHTML = '';
  rows.forEach(row => {
    const r = row.r;
    const item = document.createElement('div');
    item.className = 'overtime-item record-clickable';
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.onclick = () => openOvertimeEdit(row.i);
    const duration = r.unit === 'day' ? `${r.amount} 天` : `${r.amount} 小时`;
    const hoursText = formatHours(overtimeHours(r));
    const sideRecord = isSideOvertime(r);
    const jobPrefix = (sideJobs.length > 0 || sideRecord) ? `${overtimeJobLabel(r)} · ` : '';
    let meta = isLeave ? `${jobPrefix}${duration}` : `${jobPrefix}${duration} · ${r.rate} 倍`;
    // 按天录入且跨多天时展示起止日期
    const dateText = r.unit === 'day' && r.endDate && r.endDate !== r.date
      ? `${formatOvertimeDate(r.date)} ~ ${formatOvertimeDate(r.endDate)}`
      : formatOvertimeDate(r.date);
    let amountHtml;
    let extraClass = '';
    let stacked = false;
    if (isLeave) {
      // 天数为主，折算小时为辅
      if (r.unit === 'day') {
        amountHtml = `<span>${r.amount} 天</span><span class="stack-sub">+${hoursText}</span>`;
        stacked = true;
        meta = jobPrefix ? jobPrefix.slice(0, -3) : '';
      }
    } else if (isCompare && !sideRecord) {
      amountHtml =
        `<div>税前 ${formatMoney(overtimeEarned(r, overtimeBaseRate(r, true)))}</div>` +
        `<div>税后 ${formatMoney(overtimeEarned(r))}</div>`;
      extraClass = ' compare';
      if (r.unit === 'day') {
        amountHtml += `<span class="stack-sub">${r.amount} 天</span>`;
        meta = `${jobPrefix}${r.rate} 倍`;
      }
    } else {
      // 副业固定按到手金额展示，不参与税前 / 税后对比
      amountHtml = `<span class="overtime-basis">${sideRecord ? '到手' : modeTag}</span>${formatMoney(overtimeEarned(r))}`;
      if (r.unit === 'day') {
        amountHtml = `<div>${amountHtml}</div><span class="stack-sub">${r.amount} 天</span>`;
        stacked = true;
        meta = `${jobPrefix}${r.rate} 倍`;
      }
    }
    item.innerHTML = `
      <button class="overtime-del" onclick="event.stopPropagation(); deleteOvertime(${row.i})" title="删除">×</button>
      <div>
        <div class="overtime-date">${dateText}</div>
        ${meta ? `<div class="overtime-meta">${meta}</div>` : ''}
      </div>
      <div class="overtime-amount${extraClass}${stacked ? ' stacked' : ''}">${amountHtml}</div>
    `;
    list.appendChild(item);
  });
}

function initOvertime() {
  const dateInput = document.getElementById('overtimeDate');
  if (dateInput) dateInput.value = formatDateSlash(fmtDateKey(new Date()));
  const endInput = document.getElementById('overtimeEndDate');
  if (endInput) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  syncOvertimeModeUI();
  renderOvertime();
  updateOvertimePreview();
}

// ============ 请假 ============
function saveLeaveRecords() {
  localStorage.setItem(LEAVE_RECORD_KEY, JSON.stringify(leaveRecords));
}

// 该日期所属工作的每日工时（小时）
function leaveDailyHours(dateKey) {
  const d = parseDateKey(dateKey);
  const job = d ? jobOnDate(d) : null;
  return getDailyHours(job || settings, d || undefined);
}

// 某类型的默认计薪比例（%），用于带薪切换时的预填
function defaultLeaveRatioOf(kind) {
  const v = DEFAULT_LEAVE_RATIOS[kind];
  return v === undefined ? 100 : v;
}

// 请假计薪比例：无薪 0%；带薪取记录上手动填写的比例（旧记录回落到类型默认值）
function leavePayRatioOf(record) {
  if (!record || !record.paid) return 0;
  const v = parseFloat(record.ratio);
  const pct = isNaN(v) ? defaultLeaveRatioOf(record.kind) : Math.min(100, Math.max(0, v));
  return pct / 100;
}

// 请假计薪文案：始终带比例，如「带薪 100%」「带薪 80%」「无薪 0%」
function leavePayLabel(record) {
  const ratio = leavePayRatioOf(record);
  const pct = Math.round(ratio * 100);
  return `${record && record.paid ? '带薪' : '无薪'} ${pct}%`;
}

// 勾选了「跳过自动通勤记账」的请假日期集合（按天录入时展开整个起止区间）
function leaveCommuteSkipDates() {
  const dates = new Set();
  leaveRecords.forEach(r => {
    if (!r || !r.skipCommute || typeof r.date !== 'string') return;
    if (r.unit === 'day' && typeof r.endDate === 'string' && r.endDate >= r.date) {
      const cur = parseDateKey(r.date);
      const last = parseDateKey(r.endDate);
      while (cur && last && cur <= last) {
        dates.add(fmtDateKey(cur));
        cur.setDate(cur.getDate() + 1);
      }
      return;
    }
    dates.add(r.date);
  });
  return dates;
}

// 请假与自动通勤的联动：删除跳过日期上由通勤模板生成的记录，取消跳过后再补回
function syncLeaveCommuteSkips() {
  const skipDates = leaveCommuteSkipDates();
  const commuteIds = new Set(ledgerRecurring
    .filter(t => t && (t.mode === 'metro' || t.mode === 'bus'))
    .map(t => t.id));
  let removed = false;
  if (commuteIds.size) {
    ledgerRecords = ledgerRecords.filter(r => {
      if (r && commuteIds.has(r.sourceId) && skipDates.has(r.date)) {
        removed = true;
        return false;
      }
      return true;
    });
  }
  if (removed) {
    recalcAllPricing();
    saveLedgerRecords();
  }
  runLedgerRecurring();
}

function selectLeaveSkipCommute(on) {
  leaveSkipCommute = !!on;
  document.querySelectorAll('#leaveSkipCommute .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.skip === (leaveSkipCommute ? 'on' : 'off'));
  });
}

function selectLeaveEditSkipCommute(on) {
  leaveEditSkipCommute = !!on;
  document.querySelectorAll('#leSkipCommute .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.skip === (leaveEditSkipCommute ? 'on' : 'off'));
  });
}

// 某月因请假折算掉的工资天数（1 天 = 当月一个工作日）
function leaveDeductDaysForMonth(cfg, monthKey) {
  let days = 0;
  leaveRecords.forEach(r => {
    if (!r || typeof r.date !== 'string' || r.date.slice(0, 7) !== monthKey) return;
    const d = parseDateKey(r.date);
    if (!d) return;
    if ((jobOnDate(d) || cfg) !== cfg) return;
    const ratio = leavePayRatioOf(r);
    if (ratio >= 1) return;
    days += leaveRecordDays(r) * (1 - ratio);
  });
  return days;
}

// 某月工资系数：1 - 扣薪天数 / 当月工作日数；用于月薪、时薪与逐月个税口径
function leaveMonthPayFactor(cfg, year, month) {
  const workDays = countWorkdaysInMonthFor(year, month, cfg);
  if (!(workDays > 0)) return 1;
  const deduct = leaveDeductDaysForMonth(cfg, monthKeyOf(new Date(year, month, 1)));
  if (deduct <= 0) return 1;
  return Math.max(0, 1 - Math.min(workDays, deduct) / workDays);
}

// 记录折算成小时数：按「天」录入时，一天按该记录所属工作的每日工时算
function leaveRecordHours(record) {
  const amount = Math.max(0, parseFloat(record.amount) || 0);
  if (record.unit !== 'day') return amount;
  return amount * leaveDailyHours(record.date);
}

// 记录折算成天数：按「小时」录入时换算成占用的工作日
function leaveRecordDays(record) {
  const amount = Math.max(0, parseFloat(record.amount) || 0);
  if (record.unit === 'day') return amount;
  const hoursPerDay = leaveDailyHours(record.date);
  return hoursPerDay > 0 ? amount / hoursPerDay : 0;
}

// 天数展示：整数不带小数，非整数保留 1 位
function fmtLeaveDays(days) {
  const v = Math.round(days * 10) / 10;
  return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + ' 天';
}

function selectLeaveKind(kind) {
  leaveKind = LEAVE_KINDS[kind] ? kind : 'personal';
  const select = document.getElementById('leaveKind');
  if (select) {
    select.value = leaveKind;
    syncCustomSelect(select);
  }
  // 切换类型时按默认带薪规则预选，并带入该类型的默认计薪比例
  selectLeavePaid(LEAVE_KINDS[leaveKind].paid);
  const ratioInput = document.getElementById('leavePaidRatio');
  if (leaveRecPaid && ratioInput) ratioInput.value = defaultLeaveRatioOf(leaveKind);
}

function selectLeaveRecUnit(unit) {
  leaveRecUnit = unit === 'day' ? 'day' : 'hour';
  const isDay = leaveRecUnit === 'day';
  document.querySelectorAll('#leaveRecUnit .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.unit === leaveRecUnit);
  });
  // 按天录入：请假日期变为开始日期，时长框变为结束日期（默认都取今天）
  const amountInput = document.getElementById('leaveAmount');
  const endInput = document.getElementById('leaveEndDate');
  const dateLabel = document.getElementById('leaveDateLabel');
  const secondLabel = document.getElementById('leaveSecondLabel');
  if (dateLabel) dateLabel.textContent = isDay ? '开始日期' : '请假日期';
  if (secondLabel) secondLabel.textContent = isDay ? '结束日期' : '请假时长';
  if (amountInput) {
    amountInput.style.display = isDay ? 'none' : '';
    amountInput.disabled = false;
    if (!isDay) amountInput.value = '';
  }
  if (endInput) {
    endInput.style.display = isDay ? '' : 'none';
    if (isDay && !endInput.value) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  }
  const dateInput = document.getElementById('leaveDate');
  if (isDay && dateInput && !dateInput.value) dateInput.value = formatDateSlash(fmtDateKey(new Date()));
}

function selectLeavePaid(paid) {
  const wasPaid = leaveRecPaid;
  leaveRecPaid = !!paid;
  document.querySelectorAll('#leaveRecPaid .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.paid === 'paid') === leaveRecPaid);
  });
  // 计薪比例始终展示：无薪时禁用并置 0，切回带薪时恢复该类型默认比例
  const field = document.getElementById('leaveRatioField');
  if (field) field.style.display = '';
  const input = document.getElementById('leavePaidRatio');
  if (input) {
    input.disabled = !leaveRecPaid;
    if (!leaveRecPaid) input.value = 0;
    else if (!wasPaid) input.value = defaultLeaveRatioOf(leaveKind);
  }
}

function shiftLeaveMonth(delta) {
  if (!leaveRecordMonth) leaveRecordMonth = currentMonthKey();
  const [y, m] = leaveRecordMonth.split('-').map(Number);
  leaveRecordMonth = monthKeyOf(new Date(y, m - 1 + delta, 1));
  renderLeave();
}

function addLeaveRecord() {
  const rawDate = document.getElementById('leaveDate').value;
  const date = fmtDateKey(parseDateKey(rawDate) || new Date());
  let endDate = '';
  let amount;
  // 按天录入：开始 / 结束日期之间的工作日天数即为请假天数（自动跳过休息日）
  if (leaveRecUnit === 'day') {
    const endKey = fmtDateKey(parseDateKey(document.getElementById('leaveEndDate').value) || new Date());
    if (endKey < date) { showToast('结束日期不能早于开始日期'); return; }
    amount = rangeWorkdays(date, endKey);
    if (!amount) { showToast('所选日期范围内没有工作日'); return; }
    endDate = endKey;
  } else {
    amount = parseFloat(document.getElementById('leaveAmount').value);
  }
  if (!amount || amount <= 0) { showToast('先填请假时长'); return; }

  // 带薪时读取手动填写的计薪比例，无薪固定为 0
  let ratio = 0;
  if (leaveRecPaid) {
    ratio = parseFloat(document.getElementById('leavePaidRatio').value);
    if (isNaN(ratio)) ratio = defaultLeaveRatioOf(leaveKind);
    ratio = Math.min(100, Math.max(0, ratio));
  }
  leaveRecords.unshift({
    id: 'lv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    date: date,
    endDate: endDate,
    kind: leaveKind,
    amount: amount,
    unit: leaveRecUnit,
    paid: leaveRecPaid,
    ratio: ratio,
    skipCommute: leaveSkipCommute,
    ts: Date.now()
  });
  saveLeaveRecords();
  if (leaveSkipCommute) syncLeaveCommuteSkips();

  // 记录落在其他月份时自动切过去，避免「记了却看不到」
  if (leaveRecordMonth !== date.slice(0, 7)) leaveRecordMonth = date.slice(0, 7);
  renderLeave();
  invalidateJobCaches();
  updateAll();
  if (leaveRecUnit !== 'day') document.getElementById('leaveAmount').value = '';
  showToast(leaveSkipCommute ? '已记下这笔请假，并跳过当天自动通勤' : '已记下这笔请假');
}

async function deleteLeaveRecord(id) {
  const record = leaveRecords.find(r => r.id === id);
  if (!record) return;
  const kindLabel = (LEAVE_KINDS[record.kind] || LEAVE_KINDS.personal).label;
  const dateLabel = record.date ? `${formatDateSlash(record.date)} 的` : '这条';
  if (!(await showConfirm(`确定删除${dateLabel}${kindLabel}记录吗？`, {
    title: '删除请假记录', okText: '删除'
  }))) return;
  leaveRecords = leaveRecords.filter(r => r.id !== id);
  saveLeaveRecords();
  syncLeaveCommuteSkips();
  renderLeave();
  invalidateJobCaches();
  updateAll();
}

// ===== 请假记录编辑 =====
let leaveEditId = null;
let leaveEditPaid = false;
let leaveEditSkipCommute = false;

function openLeaveEdit(id) {
  const record = leaveRecords.find(r => r.id === id);
  if (!record) return;
  const overlay = document.getElementById('leaveEditModal');
  if (!overlay) return;
  leaveEditId = id;

  const kindSel = document.getElementById('leKind');
  const kind = LEAVE_KINDS[record.kind] ? record.kind : 'personal';
  kindSel.value = kind;
  syncCustomSelect(kindSel);
  document.getElementById('leDate').value = formatDateSlash(record.date);
  document.getElementById('leEndDate').value = record.endDate ? formatDateSlash(record.endDate) : '';
  document.getElementById('leAmount').value = record.amount;
  setLeaveEditUnit(record.unit === 'day' ? 'day' : 'hour', true);

  // 计薪比例优先取记录上保存的值，旧记录回落到类型默认值
  selectLeaveEditPaid(!!record.paid, true);
  selectLeaveEditSkipCommute(!!record.skipCommute);
  const ratioInput = document.getElementById('lePaidRatio');
  const saved = parseFloat(record.ratio);
  ratioInput.value = leaveEditPaid
    ? (isNaN(saved) ? defaultLeaveRatioOf(kind) : Math.min(100, Math.max(0, saved)))
    : 0;

  overlay.classList.add('show');
  overlay.scrollTop = 0;
}

function closeLeaveEdit() {
  const overlay = document.getElementById('leaveEditModal');
  if (overlay) overlay.classList.remove('show');
  leaveEditId = null;
}

function selectLeaveEditPaid(paid, keepRatio) {
  leaveEditPaid = !!paid;
  document.querySelectorAll('#lePaid .seg-btn').forEach(b => {
    b.classList.toggle('active', (b.dataset.paid === 'paid') === leaveEditPaid);
  });
  const input = document.getElementById('lePaidRatio');
  if (!input) return;
  input.disabled = !leaveEditPaid;
  if (!leaveEditPaid) input.value = 0;
  else if (!keepRatio) input.value = defaultLeaveRatioOf(document.getElementById('leKind').value);
}

// 切换请假类型时按该类型的默认带薪规则与比例重新预填
function onLeaveEditKindChange() {
  const kind = document.getElementById('leKind').value;
  selectLeaveEditPaid(LEAVE_KINDS[kind] ? LEAVE_KINDS[kind].paid : false, false);
}

// 按单位切换编辑框的可见输入项与标签
function applyLeaveEditUnitUI(unit) {
  const isDay = unit === 'day';
  document.querySelectorAll('#leUnit .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.unit === unit);
  });
  const dateLabel = document.getElementById('leDateLabel');
  if (dateLabel) dateLabel.textContent = isDay ? '开始日期' : '请假日期';
  const secondLabel = document.getElementById('leSecondLabel');
  if (secondLabel) secondLabel.textContent = isDay ? '结束日期' : '请假时长';
  const amountInput = document.getElementById('leAmount');
  const endInput = document.getElementById('leEndDate');
  if (amountInput) {
    amountInput.dataset.unit = unit;
    amountInput.step = isDay ? '1' : '0.5';
    amountInput.style.display = isDay ? 'none' : '';
  }
  if (endInput) {
    endInput.style.display = isDay ? '' : 'none';
    if (isDay && !endInput.value) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  }
}

function setLeaveEditUnit(unit, keepAmount) {
  const next = unit === 'day' ? 'day' : 'hour';
  const input = document.getElementById('leAmount');
  if (!input) return;
  const prev = input.dataset.unit || next;
  if (!keepAmount && prev !== next) {
    const dateKey = fmtDateKey(parseDateKey(document.getElementById('leDate').value) || new Date());
    const perDay = leaveDailyHours(dateKey);
    const value = parseFloat(input.value) || 0;
    if (next === 'day' && perDay > 0) {
      // 小时换算成天，并据此回填结束日期（之后的保存会再按工作日重新计算）
      const days = Math.max(1, Math.round(value / perDay));
      document.getElementById('leEndDate').value = formatDateSlash(shiftDateKey(dateKey, days - 1));
    } else if (next === 'hour' && perDay > 0) {
      const startKey = fmtDateKey(parseDateKey(document.getElementById('leDate').value) || new Date());
      const endKey = fmtDateKey(parseDateKey(document.getElementById('leEndDate').value) || new Date());
      const days = rangeWorkdays(startKey, endKey);
      input.value = String(Math.round(days * perDay * 10) / 10);
    }
  }
  applyLeaveEditUnitUI(next);
}

function selectLeaveEditUnit(unit) {
  setLeaveEditUnit(unit, false);
}

function saveLeaveEdit() {
  const record = leaveRecords.find(r => r.id === leaveEditId);
  if (!record) { closeLeaveEdit(); return; }

  const date = fmtDateKey(parseDateKey(document.getElementById('leDate').value) || new Date());
  const unit = document.getElementById('leAmount').dataset.unit === 'day' ? 'day' : 'hour';
  let endDate = '';
  let amount;
  if (unit === 'day') {
    const endKey = fmtDateKey(parseDateKey(document.getElementById('leEndDate').value) || new Date());
    if (endKey < date) { showToast('结束日期不能早于开始日期'); return; }
    amount = rangeWorkdays(date, endKey);
    if (!amount) { showToast('所选日期范围内没有工作日'); return; }
    endDate = endKey;
  } else {
    amount = parseFloat(document.getElementById('leAmount').value);
  }
  if (!amount || amount <= 0) { showToast('先填请假时长'); return; }

  const rawKind = document.getElementById('leKind').value;
  const kind = LEAVE_KINDS[rawKind] ? rawKind : 'personal';
  let ratio = 0;
  if (leaveEditPaid) {
    ratio = parseFloat(document.getElementById('lePaidRatio').value);
    if (isNaN(ratio)) ratio = defaultLeaveRatioOf(kind);
    ratio = Math.min(100, Math.max(0, ratio));
  }

  record.date = date;
  record.endDate = endDate;
  record.kind = kind;
  record.unit = unit;
  record.amount = amount;
  record.paid = leaveEditPaid;
  record.ratio = ratio;
  record.skipCommute = leaveEditSkipCommute;
  saveLeaveRecords();
  syncLeaveCommuteSkips();

  // 改到其他月份时自动切过去，避免「改了却看不到」
  if (leaveRecordMonth !== date.slice(0, 7)) leaveRecordMonth = date.slice(0, 7);
  renderLeave();
  invalidateJobCaches();
  updateAll();
  closeLeaveEdit();
  showToast('已保存修改');
}

function renderLeave() {
  if (!leaveRecordMonth) leaveRecordMonth = currentMonthKey();
  const [y, m] = leaveRecordMonth.split('-').map(Number);
  const labelEl = document.getElementById('leaveMonthLabel');
  if (labelEl) labelEl.textContent = `${y} 年 ${m} 月`;

  const monthRecords = leaveRecords
    .filter(r => (r.date || '').slice(0, 7) === leaveRecordMonth)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.ts || 0) - (a.ts || 0));

  let totalDays = 0;
  let paidDays = 0;
  let unpaidDays = 0;
  let deductDays = 0;
  monthRecords.forEach(r => {
    const days = leaveRecordDays(r);
    totalDays += days;
    if (leavePayRatioOf(r) > 0) paidDays += days;
    else unpaidDays += days;
    deductDays += days * (1 - leavePayRatioOf(r));
  });

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText('leaveMonthDays', fmtLeaveDays(totalDays));
  setText('leaveMonthPaid', fmtLeaveDays(paidDays));
  setText('leaveMonthUnpaid', fmtLeaveDays(unpaidDays));
  // 折算扣减：事假扣满、病假按比例扣、其余带薪假不扣
  setText('leaveDeductHint', !monthRecords.length ? '' : (deductDays > 0
    ? `按当前规则折算扣减 ${fmtLeaveDays(deductDays)} 工资`
    : '本月请假均为带薪假，不扣工资'));

  const summary = document.getElementById('leaveSummary');
  if (summary) {
    summary.textContent = monthRecords.length
      ? `${y} 年 ${m} 月共 ${monthRecords.length} 笔 · 合计 ${fmtLeaveDays(totalDays)}`
      : '这个月还没有请假记录。';
  }

  const list = document.getElementById('leaveList');
  if (!list) return;
  list.innerHTML = '';
  monthRecords.forEach(r => {
    const kindLabel = (LEAVE_KINDS[r.kind] || LEAVE_KINDS.personal).label;
    // 按天录入时同时展示折算后的小时数
    const durationHtml = r.unit === 'day'
      ? `<span>${r.amount} 天</span><span class="stack-sub">${formatHours(leaveRecordHours(r))}</span>`
      : formatHours(r.amount);
    // 按天录入且跨多天时展示起止日期
    const dateText = r.unit === 'day' && r.endDate && r.endDate !== r.date
      ? `${formatDateSlash(r.date)} ~ ${formatDateSlash(r.endDate)}`
      : formatDateSlash(r.date);
    const item = document.createElement('div');
    item.className = 'overtime-item record-clickable';
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.onclick = () => openLeaveEdit(r.id);
    item.innerHTML = `
      <button class="overtime-del" onclick="event.stopPropagation(); deleteLeaveRecord('${r.id}')" title="删除">×</button>
      <div>
        <div class="overtime-date">${dateText}</div>
        <div class="overtime-meta">${kindLabel} · ${leavePayLabel(r)}${r.skipCommute ? ' · 跳过通勤' : ''}</div>
      </div>
      <div class="overtime-amount${r.unit === 'day' ? ' stacked' : ''}">${durationHtml}</div>
    `;
    list.appendChild(item);
  });
}

function initLeave() {
  if (!leaveRecordMonth) leaveRecordMonth = currentMonthKey();
  const dateInput = document.getElementById('leaveDate');
  if (dateInput) dateInput.value = formatDateSlash(fmtDateKey(new Date()));
  const endInput = document.getElementById('leaveEndDate');
  if (endInput) endInput.value = formatDateSlash(fmtDateKey(new Date()));
  selectLeaveKind(leaveKind);
  selectLeaveRecUnit(leaveRecUnit);
  selectLeaveSkipCommute(leaveSkipCommute);
  renderLeave();
}

// ============ 生命消耗大盘 ============
// 入职日期存于当前工作设置；历史工作各有自己的入职 / 离职日期，大盘按时间轴累计

// 某段工作从入职日到指定结束日（含）的工作日数、累计工时与已换工资
function getJobWorkdayStats(job, endDate) {
  const hire = parseDateKey(job.hireDate || '');
  if (!hire) return { workDays: 0, hours: 0, earned: 0, dayKeys: [] };
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  const d = new Date(hire.getFullYear(), hire.getMonth(), hire.getDate());
  if (d > end) return { workDays: 0, hours: 0, earned: 0, dayKeys: [] };
  const cache = new Map();
  const dayKeys = [];
  let workDays = 0;
  let hours = 0;
  let earned = 0;
  for (; d <= end; d.setDate(d.getDate() + 1)) {
    if (!isWorkdayByConfig(d, job)) continue;
    workDays++;
    dayKeys.push(fmtDateKey(d));
    hours += getPaidDailyHours(job, d);
    earned += jobDailyPay(job, d, false, cache);
  }
  return { workDays, hours, earned, dayKeys };
}

// 大额金额压缩显示，避免窄屏把卡片顶破
function fmtMoneyCompact(val) {
  if (val >= 100000000) return '¥' + (val / 100000000).toFixed(1) + '亿';
  if (val >= 10000) return '¥' + (val / 10000).toFixed(1) + '万';
  return '¥' + Math.round(val).toLocaleString();
}

// 生命消耗大盘数据：累计工时、最早入职 / 打工天数、折合生命与已换工资
// scope 为 all 时统计全部工作（含历史），为 current 时只看当前工作；两者都并入副业
function getLifeStats(scope) {
  const onlyCurrent = scope === 'current';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let workDays = 0;
  let totalHours = 0;
  let totalEarned = 0;
  let jobCount = 0;
  let firstHire = null;
  const mainDayKeys = new Set();

  getAllJobs().forEach(job => {
    if (onlyCurrent && job !== settings) return;
    const hire = parseDateKey(job.hireDate || '');
    if (!hire) return;
    let end = today;
    if (job !== settings) {
      const jobEnd = parseDateKey(job.endDate || '');
      if (jobEnd && jobEnd < end) end = jobEnd;
    }
    if (hire > end) return;
    jobCount++;
    const stats = getJobWorkdayStats(job, end);
    workDays += stats.workDays;
    totalHours += stats.hours;
    totalEarned += stats.earned;
    stats.dayKeys.forEach(k => mainDayKeys.add(k));
    if (!firstHire || hire < firstHire) firstHire = hire;
  });

  // 副业并入工时、打工天数与已换工资；与主业同一天上班不重复计天数
  const side = getSideJobsLifeStats(today, now);
  side.dayKeys.forEach(k => { if (!mainDayKeys.has(k)) workDays++; });
  totalHours += side.hours;
  totalEarned += side.earned;
  if (side.firstStart && (!firstHire || side.firstStart < firstHire)) firstHire = side.firstStart;

  const tenureDays = firstHire ? Math.floor((today - firstHire) / 86400000) + 1 : 0;
  return {
    hireDate: settings.hireDate || '',
    firstHireDate: firstHire ? fmtDateKey(firstHire) : '',
    workDays, totalHours, totalEarned,
    lifeDays: totalHours / 24,
    tenureDays,
    jobCount
  };
}

// 切换大盘口径：当前工作 / 累计工作
function selectLifeScope(scope) {
  lifeScope = scope;
  document.querySelectorAll('#lifeScope .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.scope === scope);
  });
  updateLifePanel();
}

function updateLifePanel() {
  const panel = document.getElementById('lifePanel');
  if (!panel) return;

  const isCurrent = lifeScope === 'current';
  const hasSide = sideJobs.length > 0;
  const desc = document.getElementById('lifeDesc');
  if (desc) {
    desc.textContent = isCurrent
      ? (hasSide
        ? '当前工作与副业一起算，从入职那天起你的生命就在按小时计价'
        : '只算当前这份工作，从入职那天起你的生命就在按小时计价')
      : (hasSide
        ? '从第一份工作入职那天起，你的生命就在按小时计价（含历史工作与副业）'
        : '从第一份工作入职那天起，你的生命就在按小时计价（含历史工作）');
  }

  const stats = getLifeStats(lifeScope);
  if (stats.workDays <= 0) {
    panel.innerHTML = isCurrent
      ? '<div class="life-empty">去「设置」页填上当前工作的入职日期，看看这份工作消耗了多少生命。</div>'
      : '<div class="life-empty">去「设置」页填上入职日期（或补一段历史工作），看看这些年你把多少生命换成了工资。</div>';
    return;
  }

  const { workDays, totalHours, totalEarned, lifeDays, tenureDays, jobCount } = stats;
  const note = isCurrent
    ? (jobHistory.length ? '<div class="life-note">仅统计当前工作，不含历史工作</div>' : '')
    : (jobCount > 1 ? `<div class="life-note">已累计 ${jobCount} 段工作经历</div>` : '');
  panel.innerHTML = `
    <div class="life-hero">
      <div class="life-hours">${Math.round(totalHours).toLocaleString()}<span class="unit">小时</span></div>
      <div class="life-hours-label">${isCurrent
        ? (hasSide ? '当前工作与副业卖给工位的时间' : '当前工作卖给工位的时间')
        : '累计卖给工位的时间'}</div>
    </div>
    <div class="life-grid">
      <div class="life-stat"><div class="v">${tenureDays.toLocaleString()}<small>天</small></div><div class="k">入职天数</div></div>
      <div class="life-stat"><div class="v">${workDays.toLocaleString()}<small>天</small></div><div class="k">打工天数</div></div>
      <div class="life-stat"><div class="v">${lifeDays.toFixed(1)}<small>天</small></div><div class="k">折合生命</div></div>
      <div class="life-stat"><div class="v">${fmtMoneyCompact(totalEarned)}</div><div class="k">已换工资</div></div>
    </div>
    ${note}
  `;
}

// ============ 成就墙 ============
// 成就全部由已有数据实时推导，无需单独存储；统计页每秒刷新，
// 先用签名比对数据是否变化，未变化时跳过重算与重绘
let achieveSig = '';

// 已解锁的成就等级：只用于判断是否发生「升级」，从而播放升级动画与提示
const ACHIEVE_LEVEL_KEY = 'qianxwk_achieve_levels';

function loadAchieveLevels() {
  try {
    return JSON.parse(localStorage.getItem(ACHIEVE_LEVEL_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveAchieveLevels(map) {
  try {
    localStorage.setItem(ACHIEVE_LEVEL_KEY, JSON.stringify(map));
  } catch (e) { /* 写入失败不影响使用 */ }
}

// 最早一次入职日期（含当前工作与历史工作）
function getEarliestHireDate() {
  let earliest = null;
  getAllJobs().forEach(job => {
    const hire = parseDateKey(job.hireDate || '');
    if (hire && (!earliest || hire < earliest)) earliest = hire;
  });
  return earliest;
}

// 某段工作的在职天数：历史工作算到离职日，当前工作算到今天
function jobTenureDays(job) {
  const hire = parseDateKey(job.hireDate || '');
  if (!hire) return 0;
  const now = new Date();
  let end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (job !== settings) {
    const jobEnd = parseDateKey(job.endDate || '');
    if (jobEnd && jobEnd < end) end = jobEnd;
  }
  return Math.max(0, Math.floor((end - hire) / 86400000) + 1);
}

// 干得最久的那份工作
function getLongestJob() {
  let best = null;
  getAllJobs().forEach(job => {
    const days = jobTenureDays(job);
    if (!best || days > best.days) best = { job, days };
  });
  return best && best.days > 0 ? best : null;
}

function achievementJobName(job) {
  if (!job) return '';
  if (job === settings) return settings.companyName || '当前工作';
  return job.name || '一段工作';
}

// 成就签名：只有会改变成就结果的数据变化时才重算
function achievementSignature() {
  return JSON.stringify([
    fmtDateKey(new Date()),
    getAllJobs().map(job => [job.id || 'current', job.hireDate || '', job.endDate || '', job.companyName || '', job.name || '']),
    overtimeRecords.map(r => [r.date || '', r.amount, r.unit]),
    leaveRecords.map(r => [r.id || '', r.date || '', r.amount, r.unit]),
    ledgerRecords.map(r => r && r.date ? String(r.date).slice(0, 10) : '')
  ]);
}

// 成就进度数字：天数取整，小时保留 1 位
function fmtAchieveNum(n) {
  const v = Math.round(n * 10) / 10;
  return Number.isInteger(v) ? v.toLocaleString() : v.toFixed(1);
}

function getAchievements() {
  const stats = getLifeStats('all');
  const workDays = stats.workDays;
  const earliest = getEarliestHireDate();
  const longest = getLongestJob();
  const jobsWithHire = getAllJobs().filter(job => parseDateKey(job.hireDate || '')).length;

  // 加班次数：按加班记录条数累计
  const overtimeCount = overtimeRecords.length;
  // 请假次数：按请假记录条数累计
  const leaveCount = leaveRecords.length;
  // 有记账记录的天数：按自然日去重
  const ledgerDays = new Set(
    ledgerRecords.map(r => (r && r.date ? String(r.date).slice(0, 10) : '')).filter(Boolean)
  ).size;

  let firstDays = 0;
  if (earliest) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    firstDays = Math.max(1, Math.floor((today - earliest) / 86400000) + 1);
  }

  return [
    {
      id: 'firstjob',
      icon: '🌱',
      title: '第一次上班',
      desc: '从最早一份工作的入职日期算起，记录你正式下海打工的那一天，历史工作也会一起比较。',
      done: !!earliest,
      meta: earliest ? `入职于 ${formatDateSlash(fmtDateKey(earliest))}` : '填上入职日期即可解锁',
      note: earliest ? `距今 ${firstDays.toLocaleString()} 天` : ''
    },
    {
      id: 'longest',
      icon: '👑',
      title: '干得最久的工作',
      desc: '自动找出在职时间最长的一段工作：历史工作算到离职日，当前工作算到今天。',
      done: !!longest,
      meta: longest ? achievementJobName(longest.job) : '还没有可统计的工作经历',
      note: longest ? `${longest.days.toLocaleString()} 天` : ''
    },
    {
      id: 'workdays',
      icon: '🎯',
      title: '打工新手',
      desc: '按工作日历逐日累计打工天数，历史工作也算在内，从 100 天起共分五级。',
      cur: workDays,
      unit: '天',
      levels: [
        { goal: 100, title: '打工新手', icon: '🎯' },
        { goal: 365, title: '打工达人', icon: '🗓️' },
        { goal: 1000, title: '打工宗师', icon: '🏅' },
        { goal: 1825, title: '打工传说', icon: '🎖️' },
        { goal: 3650, title: '打工之神', icon: '👑' }
      ]
    },
    {
      id: 'income',
      icon: '💰',
      title: '收入新手',
      desc: '累计已赚工资（含历史工作与副业，按当前工资口径估算），从 1 万元起共分五级。',
      cur: stats.totalEarned / 10000,
      unit: '万元',
      levels: [
        { goal: 1, title: '收入新手', icon: '💰' },
        { goal: 10, title: '收入达人', icon: '💵' },
        { goal: 50, title: '收入宗师', icon: '💎' },
        { goal: 100, title: '收入传说', icon: '🏆' },
        { goal: 500, title: '收入之神', icon: '👑' }
      ]
    },
    {
      id: 'overtime',
      icon: '🌙',
      title: '加班新手',
      desc: '按加班记录条数累计，给钱和调休都算，从 1 次起共分五级。',
      cur: overtimeCount,
      unit: '次',
      levels: [
        { goal: 1, title: '加班新手', icon: '🌙' },
        { goal: 10, title: '加班达人', icon: '🌙' },
        { goal: 20, title: '加班宗师', icon: '🔥' },
        { goal: 50, title: '加班传说', icon: '⚡' },
        { goal: 100, title: '加班之神', icon: '👑' }
      ]
    },
    {
      id: 'leave',
      icon: '🏖️',
      title: '请假大师',
      desc: '按请假记录条数累计，请假页记录的每次请假都算，从 1 次起共分五级。',
      cur: leaveCount,
      unit: '次',
      levels: [
        { goal: 1, title: '请假新手', icon: '🏖️' },
        { goal: 5, title: '请假达人', icon: '🏝️' },
        { goal: 10, title: '请假宗师', icon: '🌴' },
        { goal: 25, title: '请假传说', icon: '🛫' },
        { goal: 50, title: '请假之神', icon: '👑' }
      ]
    },
    {
      id: 'ledger',
      icon: '🧾',
      title: '记账新手',
      desc: '有记账记录的天数，按自然日去重统计，从 7 天起共分五级。',
      cur: ledgerDays,
      unit: '天',
      levels: [
        { goal: 7, title: '记账新手', icon: '🧾' },
        { goal: 30, title: '记账达人', icon: '📒' },
        { goal: 100, title: '记账宗师', icon: '📚' },
        { goal: 365, title: '记账传说', icon: '🏆' },
        { goal: 1000, title: '记账之神', icon: '👑' }
      ]
    },
    {
      id: 'jumps',
      icon: '🏢',
      title: '跳槽新手',
      desc: '按填了入职日期的工作经历段数计算，当前工作与历史工作都算一段，从 2 段起共分五级。',
      cur: jobsWithHire,
      unit: '段工作经历',
      levels: [
        { goal: 2, title: '跳槽新手', icon: '🚪' },
        { goal: 3, title: '跳槽达人', icon: '🏢' },
        { goal: 5, title: '跳槽宗师', icon: '🏙️' },
        { goal: 8, title: '跳槽传说', icon: '🌆' },
        { goal: 12, title: '跳槽之神', icon: '👑' }
      ]
    }
  ];
}

function renderAchievements() {
  const grid = document.getElementById('achieveGrid');
  if (!grid) return;
  const sig = achievementSignature();
  if (sig === achieveSig) return;
  achieveSig = sig;

  const list = getAchievements();
  // 已点亮的成就排在前面，未解锁的保持原有顺序排在后面
  const isUnlocked = a => (Array.isArray(a.levels) && a.levels.length)
    ? a.levels.some(lv => a.cur >= lv.goal)
    : !!a.done;
  list.sort((x, y) => (isUnlocked(y) ? 1 : 0) - (isUnlocked(x) ? 1 : 0));
  const stored = loadAchieveLevels();
  let storedChanged = false;
  let unlocked = 0;

  const tiles = list.map(a => {
    let done = !!a.done;
    let icon = a.icon;
    let title = a.title;
    let meta = a.meta || '';
    let footer = '';
    let level = 0;
    let isLevelUp = false;
    const hasLevel = Array.isArray(a.levels) && a.levels.length > 0;

    if (hasLevel) {
      // 按累计值依次升级：100 天 → 365 天 → 1000 天
      a.levels.forEach((lv, i) => { if (a.cur >= lv.goal) level = i + 1; });
      done = level > 0;
      const maxed = level >= a.levels.length;
      const next = maxed ? null : a.levels[level];
      const prevGoal = level > 0 ? a.levels[level - 1].goal : 0;
      // 列表名称与详情保持一致：显示当前等级名，未解锁时显示第一级名称
      title = done ? a.levels[level - 1].title : a.levels[0].title;
      icon = done ? a.levels[level - 1].icon : a.levels[0].icon;
      meta = `累计 ${fmtAchieveNum(a.cur)} ${a.unit}`;

      if (next) {
        const span = Math.max(1, next.goal - prevGoal);
        const pct = Math.min(100, Math.max(0, (a.cur - prevGoal) / span * 100));
        footer = `<div class="achieve-progress"><div class="achieve-progress-fill" style="width:${pct.toFixed(1)}%"></div></div>`
          + `<div class="achieve-note">${fmtAchieveNum(a.cur)} / ${fmtAchieveNum(next.goal)} ${a.unit}<br>距升级还差 ${fmtAchieveNum(Math.max(0, next.goal - a.cur))} ${a.unit}</div>`;
      } else {
        footer = `<div class="achieve-progress"><div class="achieve-progress-fill" style="width:100%"></div></div>`
          + `<div class="achieve-note">${fmtAchieveNum(a.cur)} ${a.unit} · 已满级</div>`;
      }

      // 首次记录等级不播放动画，之后真正升级时才播放
      const known = Object.prototype.hasOwnProperty.call(stored, a.id);
      if (known && level > stored[a.id]) isLevelUp = true;
      if (!known || stored[a.id] !== level) {
        stored[a.id] = level;
        storedChanged = true;
      }
    } else if (typeof a.goal === 'number') {
      const pct = a.goal > 0 ? Math.min(100, a.cur / a.goal * 100) : 0;
      footer = `<div class="achieve-progress"><div class="achieve-progress-fill" style="width:${pct.toFixed(1)}%"></div></div>`
        + `<div class="achieve-note">${fmtAchieveNum(a.cur)} / ${fmtAchieveNum(a.goal)} ${a.unit}</div>`;
    } else if (a.note) {
      footer = `<div class="achieve-note">${a.note}</div>`;
    }

    if (done) unlocked++;

    return `<div class="achieve-item ${done ? 'done' : 'locked'}${hasLevel ? ' has-level' : ''}${isLevelUp ? ' level-up' : ''}"
      role="button" tabindex="0" onclick="openAchieveDetail('${a.id}')">
      ${hasLevel ? `<span class="achieve-level">Lv.${level}</span>` : ''}
      <div class="achieve-icon">${icon}</div>
      <div class="achieve-title">${title}</div>
      <div class="achieve-meta">${escapeLedgerText(meta)}</div>
      ${footer}
    </div>`;
  });

  if (storedChanged) saveAchieveLevels(stored);

  const desc = document.getElementById('achieveDesc');
  if (desc) {
    desc.textContent = `已解锁 ${unlocked} / ${list.length} · 打工路上的里程碑`;
  }

  grid.innerHTML = tiles.join('');
}

// 点击成就查看详情：等级链、当前进度与达成条件
function openAchieveDetail(id) {
  const a = getAchievements().find(item => item.id === id);
  const modal = document.getElementById('achieveDetailModal');
  const titleEl = document.getElementById('achieveDetailTitle');
  const body = document.getElementById('achieveDetailBody');
  if (!a || !modal || !body) return;

  let done = !!a.done;
  let displayName = a.title;
  let headIcon = a.icon;
  let statusText = done ? '已解锁' : '未解锁';
  let sub = a.meta || '';
  let levelsHtml = '';
  let progressHtml = '';

  if (Array.isArray(a.levels) && a.levels.length) {
    let level = 0;
    a.levels.forEach((lv, i) => { if (a.cur >= lv.goal) level = i + 1; });
    done = level > 0;
    // 与列表保持一致：显示当前等级名，未解锁时显示第一级名称
    displayName = done ? a.levels[level - 1].title : a.levels[0].title;
    headIcon = done ? a.levels[level - 1].icon : a.levels[0].icon;
    statusText = `Lv.${level}${done ? '' : ' · 未解锁'}`;
    sub = `累计 ${fmtAchieveNum(a.cur)} ${a.unit}`;
    levelsHtml = `<div class="achieve-level-list">${a.levels.map((lv, i) => `
      <div class="achieve-level-row${i < level ? ' done' : ''}">
        <span class="achieve-level-dot"></span>
        <span class="achieve-level-name">Lv.${i + 1} ${lv.title}</span>
        <span class="achieve-level-goal">${fmtAchieveNum(lv.goal)} ${a.unit}</span>
      </div>`).join('')}</div>`;

    if (level < a.levels.length) {
      const next = a.levels[level];
      const prevGoal = level > 0 ? a.levels[level - 1].goal : 0;
      const span = Math.max(1, next.goal - prevGoal);
      const pct = Math.min(100, Math.max(0, (a.cur - prevGoal) / span * 100));
      progressHtml = `<div class="achieve-progress"><div class="achieve-progress-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <div class="achieve-detail-note">距离「${next.title}」还差 ${fmtAchieveNum(Math.max(0, next.goal - a.cur))} ${a.unit}</div>`;
    } else {
      progressHtml = `<div class="achieve-progress"><div class="achieve-progress-fill" style="width:100%"></div></div>
        <div class="achieve-detail-note">已满级，无人能挡</div>`;
    }
  } else if (a.note) {
    progressHtml = `<div class="achieve-detail-note">${escapeLedgerText(a.note)}</div>`;
  }

  if (titleEl) titleEl.textContent = displayName;

  body.innerHTML = `
    <div class="achieve-detail-head">
      <div class="achieve-detail-icon">${headIcon}</div>
      <div>
        <div class="achieve-detail-level${done ? '' : ' locked'}">${statusText}</div>
        <div class="achieve-detail-sub">${escapeLedgerText(sub)}</div>
      </div>
    </div>
    <div class="achieve-detail-desc">${escapeLedgerText(a.desc || '')}</div>
    ${levelsHtml}
    ${progressHtml}
  `;
  modal.classList.add('show');
}

function closeAchieveDetail() {
  const modal = document.getElementById('achieveDetailModal');
  if (modal) modal.classList.remove('show');
}

// ============ 反向计算器 ============
function selectCalcMode(mode) {
  calcMode = mode;
  document.querySelectorAll('#calcMode .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.mode === mode);
  });
  const label = document.getElementById('calcInputLabel');
  const input = document.getElementById('calcInput');
  if (mode === 'goal') {
    if (label) label.textContent = '想赚多少钱 (¥)';
    if (input) { input.step = '10'; input.placeholder = '500'; }
  } else {
    if (label) label.textContent = '想摸鱼多少小时';
    if (input) { input.step = '0.5'; input.placeholder = '1'; }
  }
  updateCalculator();
}

function fmtHours(h) {
  if (h <= 0) return '0 小时';
  if (h < 1) return Math.round(h * 60) + ' 分钟';
  if (h < 100) return h.toFixed(1) + ' 小时';
  return Math.round(h).toLocaleString() + ' 小时';
}

function updateCalculator() {
  const input = document.getElementById('calcInput');
  const valueEl = document.getElementById('calcResultValue');
  if (!input || !valueEl) return;

  const raw = parseFloat(input.value);
  const val = isNaN(raw) || raw < 0 ? 0 : raw;
  const hourlyRate = getHourlyRate();
  const dailyHours = getAvgDailyHours();
  const labelEl = document.getElementById('calcResultLabel');
  const noteEl = document.getElementById('calcResultNote');

  if (hourlyRate <= 0) {
    valueEl.textContent = '—';
    labelEl.textContent = '';
    noteEl.textContent = '先去设置里填上你的月薪，这笔账才算得清';
    return;
  }

  if (calcMode === 'goal') {
    const hours = val / hourlyRate;
    valueEl.textContent = fmtHours(hours);
    labelEl.textContent = '需要熬的工时';
    if (val <= 0) {
      noteEl.textContent = '输入想赚的金额，看看要熬多久才能换到';
    } else if (dailyHours > 0) {
      noteEl.textContent = `按每天 ${dailyHours.toFixed(1)} 小时算，约 ${(hours / dailyHours).toFixed(1)} 个工作日。慢走，不送。`;
    } else {
      noteEl.textContent = '';
    }
  } else {
    const money = val * hourlyRate;
    valueEl.textContent = formatMoney(money);
    labelEl.textContent = '白拿工资';
    noteEl.textContent = val > 0
      ? `摸鱼 ${fmtHours(val)}，钱一分不少地到账 —— 这是你应得的。`
      : '输入摸鱼小时数，看看能白拿多少';
  }
}

// ============ 记账 ============
// 默认项目固定内置，自定义项目单独持久化；记录里保存项目快照，后续改项目不影响历史
const LEDGER_DEFAULT_CATEGORIES = [
  { id: 'food',      name: '餐饮', icon: '🍚' },
  { id: 'transport', name: '交通', icon: '🚌' },
  // utilities 沿用旧「水电」的 id，保证历史记录修改时仍能对应到项目
  { id: 'utilities', name: '水费', icon: '💧' },
  { id: 'electricity', name: '电费', icon: '💡' },
  { id: 'gas',       name: '燃气', icon: '🔥' },
  { id: 'heating',   name: '取暖', icon: '♨️' },
  { id: 'rent',      name: '租房', icon: '🏠' },
  { id: 'gift',      name: '礼金', icon: '🎁' },
  { id: 'shopping',  name: '购物', icon: '🛍️' },
  { id: 'fun',       name: '娱乐', icon: '🎮' },
  { id: 'medical',   name: '医疗', icon: '💊' },
  { id: 'insurance', name: '保险', icon: '🛡️' },
  { id: 'phone',     name: '通讯', icon: '📱' },
  { id: 'study',     name: '学习', icon: '📚' },
  { id: 'other',     name: '其他', icon: '📦' }
];
const LEDGER_ICON_OPTIONS = [
  '🏷️',
  '🍚','🍜','🍔','🍕','🍱','🥗','🍰','🍎','🧋','☕','🍺',
  '🚌','🚇','🚕','🚗','🚲','🛵','✈️','⛽',
  '🏠','💡','💧','🔧','🛋️','🚿',
  '🛍️','🛒','👕','👗','👟','💄','👜',
  '🎮','🎬','🎤','🎧','🎲','⚽','🎸',
  '💊','🏥','🩺','🧘',
  '📱','💻','📚','✏️','🎓',
  '🐱','🐶','🐟','🐦',
  '🎁','🎂','🎉','💳','🧾','📦'
];

// 预置城市折扣规则（只读）：按各地公开票务规则整理
// basis: amount 按金额 / count 按次数；counting: paid 实付累计 / base 原价累计
const LEDGER_PRICING_PRESETS = [
  {
    id: 'bj_metro', name: '北京地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [
      { over: 0, rate: 1 }, { over: 100, rate: 0.8 },
      { over: 150, rate: 0.5 }, { over: 400, rate: 1 }
    ]
  },
  {
    id: 'sh_metro', name: '上海地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 1 }, { over: 70, rate: 0.9 }]
  },
  {
    id: 'gz_metro', name: '广州地铁',
    basis: 'amount', counting: 'base', reset: 'month',
    tiers: [{ over: 0, rate: 1 }, { over: 80, rate: 0.8 }, { over: 200, rate: 0.5 }]
  },
  {
    id: 'cd_metro', name: '成都地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }, { over: 200, rate: 0.6 }, { over: 400, rate: 0.9 }]
  },
  {
    id: 'hz_metro', name: '杭州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }, { over: 50, rate: 0.7 }, { over: 100, rate: 0.5 }]
  },
  {
    id: 'nj_metro', name: '南京地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [
      { over: 0, rate: 0.95 }, { over: 150, rate: 0.9 },
      { over: 200, rate: 0.8 }, { over: 300, rate: 0.95 }
    ]
  },
  {
    id: 'cq_metro', name: '重庆轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }, { over: 100, rate: 0.7 }, { over: 200, rate: 0.5 }]
  },
  {
    id: 'su_metro', name: '苏州地铁',
    basis: 'count', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }, { over: 15, rate: 0.9 }, { over: 30, rate: 0.8 }]
  },
  {
    id: 'xa_metro', name: '西安地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'shenzhen_metro', name: '深圳地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'zz_metro', name: '郑州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'cs_metro', name: '长沙地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'tj_metro', name: '天津地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'qd_metro', name: '青岛地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [
      { over: 0, rate: 0.9 }, { over: 100, rate: 0.8 },
      { over: 200, rate: 0.7 }, { over: 300, rate: 0.9 }
    ]
  },
  {
    id: 'hf_metro', name: '合肥地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'nb_metro', name: '宁波地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'wx_metro', name: '无锡地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'fz_metro', name: '福州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'xm_metro', name: '厦门地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'wh_metro', name: '武汉地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }],
    note: '满 200 元另有 10/30/60 元奖励金，未计入'
  },
  {
    id: 'nc_metro', name: '南昌地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'nn_metro', name: '南宁地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'gy_metro', name: '贵阳地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'sjz_metro', name: '石家庄地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'ty_metro', name: '太原地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'jn_metro', name: '济南地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.8 }]
  },
  {
    id: 'lz_metro', name: '兰州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'cc_metro', name: '长春轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [
      { over: 0, rate: 0.95 }, { over: 50, rate: 0.85 },
      { over: 100, rate: 0.8 }, { over: 200, rate: 0.95 }
    ]
  },
  {
    id: 'sy_metro', name: '沈阳地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'dl_metro', name: '大连地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.8 }]
  },
  {
    id: 'wz_metro', name: '温州轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.9 }]
  },
  {
    id: 'xz_metro', name: '徐州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'cz_metro', name: '常州地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'nt_metro', name: '南通轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'sx_metro', name: '绍兴地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.91 }]
  },
  {
    id: 'ly_metro', name: '洛阳地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'wuhu_metro', name: '芜湖轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.8 }]
  },
  {
    id: 'chuzhou_metro', name: '滁州轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'mas_metro', name: '马鞍山轨道交通',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [{ over: 0, rate: 0.95 }]
  },
  {
    id: 'wlmq_metro', name: '乌鲁木齐地铁',
    basis: 'amount', counting: 'paid', reset: 'month',
    tiers: [
      { over: 0, rate: 0.9 }, { over: 100, rate: 0.8 },
      { over: 200, rate: 0.7 }, { over: 300, rate: 0.9 }
    ]
  },
  {
    id: 'fs_metro', name: '佛山地铁',
    basis: 'amount', counting: 'base', reset: 'month',
    tiers: [{ over: 0, rate: 1 }, { over: 80, rate: 0.8 }, { over: 200, rate: 0.5 }]
  }
];

// 公交刷卡折扣：只收录有固定刷卡折扣的城市，未收录的城市不在公交选择器里展示
const LEDGER_BUS_RATES = {
  bj_metro: 0.5,
  cd_metro: 0.9,
  nj_metro: 0.8,
  wh_metro: 0.8,
  tj_metro: 0.95,
  sjz_metro: 0.9,
  zz_metro: 0.8,
  xa_metro: 0.5,
  hf_metro: 0.7,
  xz_metro: 0.7,
  cz_metro: 0.6,
  nt_metro: 0.7,
  chuzhou_metro: 0.8,
  nn_metro: 0.9,
  dl_metro: 0.95,
  wlmq_metro: 0.9
};

function getLedgerCategories() {
  return LEDGER_DEFAULT_CATEGORIES.concat(ledgerCategories);
}

function ledgerCategoryById(id) {
  return getLedgerCategories().find(c => c && c.id === id) || null;
}

function saveLedgerRecords() {
  localStorage.setItem('qianxwk_ledger_records', JSON.stringify(ledgerRecords));
}

function saveLedgerCategories() {
  localStorage.setItem('qianxwk_ledger_categories', JSON.stringify(ledgerCategories));
}

function saveLedgerRecurring() {
  localStorage.setItem(LEDGER_RECURRING_KEY, JSON.stringify(ledgerRecurring));
}

// 手动记账的交通计费偏好：记住上次的计费方式与地铁规则 / 公交城市
function loadLedgerTransitDefaults() {
  try {
    const saved = JSON.parse(localStorage.getItem(LEDGER_TRANSIT_KEY)) || {};
    return {
      mode: saved.mode === 'metro' || saved.mode === 'bus' ? saved.mode : 'normal',
      metroId: typeof saved.metroId === 'string' ? saved.metroId : '',
      busId: typeof saved.busId === 'string' ? saved.busId : ''
    };
  } catch (e) {
    return { mode: 'normal', metroId: '', busId: '' };
  }
}

function saveLedgerTransitDefaults(patch) {
  const next = Object.assign(loadLedgerTransitDefaults(), patch || {});
  try { localStorage.setItem(LEDGER_TRANSIT_KEY, JSON.stringify(next)); } catch (e) { /* 写入失败不影响使用 */ }
}

function clonePricingPresets() {
  return LEDGER_PRICING_PRESETS.map(rule => ({
    ...rule,
    tiers: rule.tiers.map(tier => ({ ...tier }))
  }));
}

function pricingRuleById(id) {
  return ledgerPricingRules.find(rule => rule && rule.id === id) || null;
}

// 城市公交刷卡折扣；未收录返回 null
function busRateOf(rule) {
  if (!rule) return null;
  const rate = LEDGER_BUS_RATES[rule.id];
  return rate != null ? Number(rate) : null;
}

// 公交场景下去掉规则名里的「地铁 / 轨道交通」
function cityShortName(rule) {
  return String(rule && rule.name || '')
    .replace(/地铁$/, '')
    .replace(/轨道交通$/, '');
}

// 规则文案：按金额/按次数 + 各档位
function pricingRuleSummary(rule) {
  if (!rule) return '还没有可用规则';
  const unit = rule.basis === 'count' ? '次' : '元';
  // 只有一档 0 起：固定折扣，没有累计
  if (rule.tiers.length === 1 && rule.tiers[0].over === 0) {
    const fixed = Math.round(rule.tiers[0].rate * 100) / 10;
    return fixed >= 10 ? '全价（无折扣）' : `固定 ${fixed} 折（无累计）`;
  }
  const tiers = rule.tiers.map(tier => {
    const discount = Math.round(tier.rate * 100) / 10;
    if (discount >= 10) return tier.over > 0 ? `满${tier.over}${unit}全价` : '全价';
    return (tier.over > 0 ? `满${tier.over}${unit}` : '') + `${discount}折`;
  });
  const basisText = rule.basis === 'count'
    ? '按次数累计'
    : (rule.counting === 'base' ? '按原价累计' : '按实付累计');
  return `${basisText} · ${tiers.join(' / ')}`;
}

// 自然月 / 自然周（周一为一周起点）的累计分组键
function pricingPeriodKey(dateKey, rule) {
  if (rule && rule.reset === 'week') {
    const date = parseDateKey(dateKey);
    if (date) {
      const offset = (date.getDay() + 6) % 7;
      date.setDate(date.getDate() - offset);
      return fmtDateKey(date);
    }
  }
  return typeof dateKey === 'string' ? dateKey.slice(0, 7) : '';
}

function pricingRateFor(rule, running) {
  let rate = 1;
  (rule.tiers || []).forEach(tier => {
    if (running >= tier.over) rate = tier.rate;
  });
  return rate;
}

// 累计计量：按次数每次 +1；按金额可选实付或原价
function pricingUnit(rule, baseAmount, paidAmount) {
  if (rule.basis === 'count') return 1;
  return rule.counting === 'base' ? baseAmount : paidAmount;
}

// 按「规则 + 计费周期」分组逐笔重算，规则改动会同步影响引用它的记录
function recalcAllPricing() {
  const groups = {};
  ledgerRecords.forEach(record => {
    if (!record || !record.pricingId || typeof record.date !== 'string') return;
    const rule = pricingRuleById(record.pricingId);
    if (!rule) return;
    const key = rule.id + '|' + pricingPeriodKey(record.date, rule);
    if (!groups[key]) groups[key] = { rule, records: [] };
    groups[key].records.push(record);
  });

  let changed = false;
  Object.keys(groups).forEach(key => {
    const group = groups[key];
    group.records.sort((a, b) => a.date === b.date
      ? Number(a.createdAt) - Number(b.createdAt)
      : (a.date < b.date ? -1 : 1));
    let running = 0;
    group.records.forEach(record => {
      const base = roundLedgerMoney(record.baseAmount);
      if (record.manualAmount) {
        if (record.discountRate !== 1) { record.discountRate = 1; changed = true; }
        running += pricingUnit(group.rule, base, Number(record.amount) || 0);
        return;
      }
      const rate = pricingRateFor(group.rule, running);
      const paid = roundLedgerMoney(base * rate);
      if (roundLedgerMoney(record.amount) !== paid || record.discountRate !== rate) {
        record.amount = paid;
        record.discountRate = rate;
        changed = true;
      }
      running += pricingUnit(group.rule, base, paid);
    });
  });
  return changed;
}

function newLedgerRecordId() {
  return 'lr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

function roundLedgerMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function ledgerMonthRecords(month) {
  return ledgerRecords.filter(r => r && typeof r.date === 'string' && r.date.slice(0, 7) === month);
}

function ledgerTotal(records) {
  return records.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
}

// ============ 周期支出 ============
// 模板只负责补记录；地铁折扣由定价规则按整月记录重算
function normalizeLedgerRecurring() {
  ledgerRecurring = ledgerRecurring.filter(t =>
    t && typeof t === 'object' && typeof t.startDate === 'string' && Array.isArray(t.skippedPeriods));
}

// 统一把日期字符串转成 yyyy-MM-dd，非法返回空字符串
function normalizeRecurringDate(value) {
  const date = parseDateKey(value);
  return date ? fmtDateKey(date) : '';
}

function newLedgerRecurringId() {
  return 'rc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

function nextLedgerMonthKey(monthKey) {
  const parts = monthKey.split('-').map(Number);
  const d = new Date(parts[0], parts[1], 1);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

function recurringTargetDate(template, monthKey) {
  const parts = monthKey.split('-').map(Number);
  const days = new Date(parts[0], parts[1], 0).getDate();
  const day = template.dayMode === 'last'
    ? days
    : Math.min(Math.max(template.day, 1), days);
  return monthKey + '-' + String(day).padStart(2, '0');
}

function generateFixedRecurring(template, monthKey, today) {
  if (template.skippedPeriods.includes(monthKey)) return false;
  if (ledgerRecords.some(r => r && r.sourceId === template.id && r.periodKey === monthKey)) return false;
  const startDate = template.startDate;
  const date = recurringTargetDate(template, monthKey);
  if (date < startDate || date > today) return false;
  const amount = roundLedgerMoney(template.amount);
  if (!(amount > 0)) return false;
  ledgerRecords.push({
    id: newLedgerRecordId(),
    date,
    categoryId: template.categoryId,
    name: template.name,
    icon: template.icon,
    amount,
    note: template.note,
    sourceId: template.id,
    periodKey: monthKey,
    createdAt: Date.now()
  });
  return true;
}

// 地铁按工作日逐笔生成原价记录，实付金额由阶梯规则统一重算
function generateMetroRecurring(template, monthKey, today) {
  const parts = monthKey.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const days = new Date(year, month, 0).getDate();
  const fare = roundLedgerMoney(template.baseFare);
  if (!(fare > 0)) return false;
  const trips = template.tripsPerDay;
  const pricingId = template.pricingId;
  const startDate = template.startDate;
  const skipDates = leaveCommuteSkipDates();
  let changed = false;
  for (let day = 1; day <= days; day++) {
    const date = monthKey + '-' + String(day).padStart(2, '0');
    if (date > today) break;
    if (date < startDate) continue;
    if (skipDates.has(date)) continue;
    const dateObj = new Date(year, month - 1, day);
    if (template.workdayOnly && !isWorkday(dateObj)) continue;
    for (let i = 0; i < trips; i++) {
      const periodKey = date + '#' + i;
      if (template.skippedPeriods.includes(periodKey)) continue;
      if (ledgerRecords.some(r => r && r.sourceId === template.id && r.periodKey === periodKey)) continue;
      ledgerRecords.push({
        id: newLedgerRecordId(),
        date,
        categoryId: 'transport',
        name: template.name,
        icon: template.icon,
        amount: fare,
        baseAmount: fare,
        pricingId,
        discountRate: 1,
        note: template.note,
        sourceId: template.id,
        periodKey,
        createdAt: Date.now() + i
      });
      changed = true;
    }
  }
  return changed;
}

// 公交按工作日逐笔生成，原价按模板里的刷卡折扣计算
function generateBusRecurring(template, monthKey, today) {
  const parts = monthKey.split('-').map(Number);
  const year = parts[0];
  const month = parts[1];
  const days = new Date(year, month, 0).getDate();
  const fare = roundLedgerMoney(template.baseFare);
  if (!(fare > 0)) return false;
  const rate = template.busCityId ? busRateOf(pricingRuleById(template.busCityId)) : 1;
  if (rate == null) return false;
  const trips = template.tripsPerDay;
  const startDate = template.startDate;
  const skipDates = leaveCommuteSkipDates();
  let changed = false;
  for (let day = 1; day <= days; day++) {
    const date = monthKey + '-' + String(day).padStart(2, '0');
    if (date > today) break;
    if (date < startDate) continue;
    if (skipDates.has(date)) continue;
    const dateObj = new Date(year, month - 1, day);
    if (template.workdayOnly && !isWorkday(dateObj)) continue;
    for (let i = 0; i < trips; i++) {
      const periodKey = date + '#bus' + i;
      if (template.skippedPeriods.includes(periodKey)) continue;
      if (ledgerRecords.some(r => r && r.sourceId === template.id && r.periodKey === periodKey)) continue;
      ledgerRecords.push({
        id: newLedgerRecordId(),
        date,
        categoryId: 'transport',
        name: template.name,
        icon: template.icon,
        amount: roundLedgerMoney(fare * rate),
        baseAmount: fare,
        discountRate: rate,
        note: template.note,
        sourceId: template.id,
        periodKey,
        createdAt: Date.now() + i
      });
      changed = true;
    }
  }
  return changed;
}

// 幂等补记：进入记账页 / 切月 / 启动时检查，已存在的账期不会重复生成
function runLedgerRecurring() {
  const today = fmtDateKey(new Date());
  const currentMonth = today.slice(0, 7);
  let changed = false;
  ledgerRecurring.forEach(template => {
    if (template.enabled === false) return;
    const startDate = template.startDate;
    const start = startDate.slice(0, 7);
    if (start > currentMonth) return;
    let month = start;
    let guard = 0;
    while (month <= currentMonth && guard++ < 240) {
      const done = template.mode === 'metro'
        ? generateMetroRecurring(template, month, today)
        : (template.mode === 'bus'
          ? generateBusRecurring(template, month, today)
          : generateFixedRecurring(template, month, today));
      if (done) changed = true;
      month = nextLedgerMonthKey(month);
    }
  });
  if (changed) {
    recalcAllPricing();
    saveLedgerRecords();
  }
}

function escapeLedgerText(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function ledgerDateLabel(key) {
  const d = parseDateKey(key);
  if (!d) return key;
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${formatDateSlash(key)} · ${weekdays[d.getDay()]}`;
}

// 金额 -> 折算工作日所需的秒数；未配置有效时薪时返回 null
function ledgerWorkSeconds(amount) {
  const rate = getHourlyRate();
  if (!(rate > 0)) return null;
  return Math.max(0, Number(amount) || 0) / rate * 3600;
}

// 统一展示为 秒 / 分钟 / 小时 / 天，1 天按一个工作日的收入折算
function formatLedgerWork(seconds) {
  if (seconds === null || !isFinite(seconds)) return '—';
  if (seconds <= 0) return '0 秒';
  if (seconds < 60) return Math.max(1, Math.round(seconds)) + ' 秒';
  if (seconds < 3600) return Math.round(seconds / 60) + ' 分钟';
  const dailySeconds = getAvgPaidDailyHours() * 3600;
  if (!(dailySeconds > 0)) {
    const fallback = seconds / 86400;
    return (fallback < 10 ? fallback.toFixed(1) : Math.round(fallback)) + ' 天';
  }
  if (seconds < dailySeconds) {
    const h = seconds / 3600;
    return (h < 10 ? h.toFixed(1) : Math.round(h)) + ' 小时';
  }
  const d = seconds / dailySeconds;
  return (d < 10 ? d.toFixed(1) : Math.round(d)) + ' 天';
}

function formatLedgerCompactMoney(value) {
  const n = Number(value) || 0;
  if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '万';
  if (n >= 1000) return String(Math.round(n));
  return String(Math.round(n * 10) / 10);
}

// ---------- 页面渲染 ----------
function renderLedger() {
  if (!ledgerMonth) ledgerMonth = currentMonthKey();
  const todayKey = fmtDateKey(new Date());
  runLedgerRecurring();
  if (!ledgerViewDate || ledgerViewDate.slice(0, 7) !== ledgerMonth) {
    ledgerViewDate = todayKey.slice(0, 7) === ledgerMonth ? todayKey : `${ledgerMonth}-01`;
  }
  renderLedgerCalendar();
  renderLedgerSummary();
  renderLedgerRecordList();
  renderLedgerStats();
}

function renderLedgerCalendar() {
  const grid = document.getElementById('ledgerCalendarGrid');
  if (!grid) return;
  const [y, m] = ledgerMonth.split('-').map(Number);
  const label = `${y} 年 ${m} 月`;
  const statsLabel = ledgerStatsScope === 'year'
    ? (m > 1 ? `${y} 年 1-${m} 月` : `${y} 年 1 月`)
    : label;
  const monthLabelEl = document.getElementById('ledgerMonthLabel');
  if (monthLabelEl) monthLabelEl.textContent = label;
  const statsLabelEl = document.getElementById('ledgerStatsMonthLabel');
  if (statsLabelEl) statsLabelEl.textContent = statsLabel;

  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7; // 周一排第一列
  const days = new Date(y, m, 0).getDate();
  const todayKey = fmtDateKey(new Date());
  const dailyTotals = {};
  ledgerMonthRecords(ledgerMonth).forEach(r => {
    dailyTotals[r.date] = (dailyTotals[r.date] || 0) + (Number(r.amount) || 0);
  });

  let html = '';
  for (let i = 0; i < offset; i++) html += '<span class="ledger-day empty"></span>';
  for (let day = 1; day <= days; day++) {
    const key = `${ledgerMonth}-${String(day).padStart(2, '0')}`;
    const total = dailyTotals[key] || 0;
    const cls = ['ledger-day'];
    if (key === todayKey) cls.push('today');
    if (total > 0) cls.push('has-record');
    if (key === ledgerViewDate) cls.push('selected');
    html += `<button type="button" class="${cls.join(' ')}" onclick="selectLedgerDate('${key}')">
      <span class="l-day-num">${day}</span>
      ${total > 0 ? `<span class="l-day-amount">¥${formatLedgerCompactMoney(total)}</span>` : ''}
    </button>`;
  }
  grid.innerHTML = html;
}

function renderLedgerSummary() {
  const records = ledgerMonthRecords(ledgerMonth);
  const total = ledgerTotal(records);
  const totalEl = document.getElementById('ledgerMonthTotal');
  const timeEl = document.getElementById('ledgerMonthTime');
  const countEl = document.getElementById('ledgerMonthCount');
  if (totalEl) totalEl.textContent = formatMoney(total);
  if (timeEl) {
    const seconds = ledgerWorkSeconds(total);
    // 取不到时薪时直接给出提示，避免只显示一个「—」
    timeEl.textContent = seconds === null ? '未设置时薪' : formatLedgerWork(seconds);
    timeEl.title = seconds === null ? '请先在「设置」里填好薪资，才能折算工作日' : '';
  }
  if (countEl) countEl.textContent = records.length + ' 笔';
}

function renderLedgerRecordList() {
  const box = document.getElementById('ledgerMonthRecords');
  if (!box) return;
  const title = document.getElementById('ledgerListTitle');
  if (title) title.textContent = ledgerDateLabel(ledgerViewDate);
  const records = ledgerRecords.filter(r => r.date === ledgerViewDate)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  if (!records.length) {
    box.innerHTML = '<div class="ledger-empty-hint">这一天还没有记录，点击下方按钮记一笔</div>';
    return;
  }
  box.innerHTML = records.map(r => {
    const note = r.note ? ' · ' + escapeLedgerText(r.note) : '';
    const badge = r.sourceId ? '<span class="ledger-record-badge">周期</span>' : '';
    let baseMeta = '';
    if (Number(r.baseAmount) > 0) {
      if (r.manualAmount) {
        baseMeta = `原价 ${formatMoney(r.baseAmount)} · 手动调整`;
      } else if (Number(r.discountRate) > 0 && Number(r.discountRate) < 1) {
        baseMeta = `原价 ${formatMoney(r.baseAmount)} · ${Math.round(Number(r.discountRate) * 10)}折`;
      } else {
        baseMeta = `原价 ${formatMoney(r.baseAmount)}`;
      }
    }
    const workSeconds = ledgerWorkSeconds(r.amount);
    const workMeta = workSeconds === null
      ? '折算工作日 —（未设置时薪）'
      : `折算工作日 ${formatLedgerWork(workSeconds)}`;
    return `<div class="ledger-record" role="button" tabindex="0" onclick="openLedgerEditModal('${r.id}')">
      <span class="ledger-record-icon">${escapeLedgerText(r.icon || '📦')}</span>
      <span class="ledger-record-info">
        <span class="ledger-record-name">${escapeLedgerText(r.name)}${badge}${note}</span>
        ${baseMeta ? `<span class="ledger-record-meta">${baseMeta}</span>` : ''}
        <span class="ledger-record-meta">${workMeta}</span>
      </span>
      <span class="ledger-record-amount">${formatMoney(Number(r.amount) || 0)}</span>
      <button type="button" class="ledger-del" title="删除" onclick="event.stopPropagation(); deleteLedgerRecord('${r.id}')">×</button>
    </div>`;
  }).join('');
}

// 年度累计已赚：与统计页「年度概览」同口径，逐日按所属工作（含历史工作）折算，
// 截至所选月份月末；超过今天时按今天实时收益截止，未来月份不额外增加
function getYearEarnedThroughMonth(year, endMonth, grossOnly) {
  const now = new Date();
  const shiftAnchor = getShiftAnchorDate(now);
  const todayKey = fmtDateKey(shiftAnchor);
  const monthEnd = new Date(year, endMonth, 0);
  const cutoff = monthEnd < shiftAnchor ? monthEnd : shiftAnchor;
  const includeToday = cutoff.getTime() === shiftAnchor.getTime()
    && shiftAnchor.getFullYear() === year;

  const cache = new Map();
  let earned = 0;
  for (let d = new Date(year, 0, 1); d <= cutoff && d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    const job = jobOnDate(d);
    if (!job || !isWorkdayByConfig(d, job)) continue;
    // 今天单独按实时收益累计，避免重复计入整天
    if (includeToday && fmtDateKey(d) === todayKey) continue;
    earned += jobDailyPay(job, d, grossOnly, cache);
  }

  // 今天：当前工作按实时工时，历史工作（如刚归档当天）按整天
  if (includeToday) {
    const liveJob = jobOnDate(shiftAnchor);
    if (liveJob === settings) {
      const state = getCurrentWorkState();
      if (!state.isRest) {
        earned += grossOnly
          ? state.workedMinutes * getGrossHourlyRate() / 60 * state.tierMultiplier
          : state.earnedToday;
      }
    } else if (liveJob && isWorkdayByConfig(shiftAnchor, liveJob)) {
      earned += jobDailyPay(liveJob, shiftAnchor, grossOnly, cache);
    }
  }

  const overtimeMatch = d => d.getFullYear() === year && d.getMonth() + 1 <= endMonth;
  earned += linkedOvertime(overtimeMatch, undefined, grossOnly);
  return earned;
}

// 记账图表的收入：年度看 1 月至所选月份的累计，月度看所选月份本身；
// 都按今天已实时累计的收益计算，与计时页一样每秒增长
function getLedgerStatsIncome(year, month, isYear) {
  const throughMonth = getYearEarnedThroughMonth(year, month);
  if (isYear) return throughMonth + sideJobsEarnedInYear(year);
  const monthEarned = throughMonth - getYearEarnedThroughMonth(year, month - 1);
  // month 为 1 起算，副业按月累计接收入参需要转为 0 起算
  return monthEarned + sideJobsEarnedInMonth(year, month - 1);
}

// 本月已赚：逐日按试用期 / 正式期时薪拆分，首页、统计页与记账图表共用同一口径
function getCurrentMonthEarned(grossOnly) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  return getYearEarnedThroughMonth(year, month, grossOnly)
    - getYearEarnedThroughMonth(year, month - 1, grossOnly);
}

// 上月已赚：与本月同口径，跨年时自动回到上一年 12 月
function getPreviousMonthEarned(grossOnly) {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const year = prev.getFullYear();
  const month = prev.getMonth() + 1;
  return getYearEarnedThroughMonth(year, month, grossOnly)
    - (month > 1 ? getYearEarnedThroughMonth(year, month - 1, grossOnly) : 0);
}

// 统计区间内的记账记录：年度为 1 月至所选月份累计
function ledgerStatsRecords(year, month, isYear) {
  const startMonth = isYear ? 1 : month;
  return ledgerRecords.filter(r => {
    if (!r || typeof r.date !== 'string') return false;
    const [ry, rm] = r.date.split('-').map(Number);
    return ry === year && rm >= startMonth && rm <= month;
  });
}

// 手动记的交通：用了地铁 / 公交计费就视为通勤，统计时并入对应的周期通勤行
function ledgerRecurringCommuteTarget(record) {
  const templates = ledgerRecurring.filter(t => t && (t.mode === 'metro' || t.mode === 'bus'));
  if (!templates.length) return null;
  const mode = record.transitMode || (record.pricingId ? 'metro' : 'bus');
  const candidates = templates.filter(t => t.mode === mode);
  const matched = candidates.find(t => mode === 'metro'
    ? (record.pricingId && t.pricingId === record.pricingId)
    : (record.busCityId && t.busCityId === record.busCityId));
  const target = matched || (candidates.length === 1 ? candidates[0] : null);
  return target ? { name: recurringDisplayName(target), icon: recurringDisplayIcon(target) } : null;
}

// 图表统计归类：仅手动记录参与合并，周期生成的记录沿用自身名称
function ledgerStatsCategory(record) {
  const isManualTransit = record && record.categoryId === 'transport' && !record.sourceId
    && (record.pricingId || Number(record.baseAmount) > 0);
  const target = isManualTransit ? ledgerRecurringCommuteTarget(record) : null;
  if (target) return target;
  return { name: record && record.name ? record.name : '其他', icon: (record && record.icon) || '📦' };
}

// 趋势图纵坐标：最大值、中值、0 三档
function renderTrendYAxis(maxVal) {
  const yEl = document.getElementById('ledgerTrendYAxis');
  if (!yEl) return;
  yEl.innerHTML = maxVal > 0
    ? [maxVal, maxVal / 2, 0].map(v => `<span>${fmtMoneyCompact(v)}</span>`).join('')
    : '<span></span><span></span><span>¥0</span>';
}

// 趋势图提示文案：默认提示，点按日期后显示对应金额
function showTrendTip(label, amount) {
  const tipEl = document.getElementById('ledgerTrendTip');
  if (!tipEl) return;
  tipEl.innerHTML = label ? `${label} 支出 <strong>${amount}</strong>` : '点按日期查看金额';
}

function renderLedgerStats() {
  const totalEl = document.getElementById('ledgerStatsTotal');
  if (!totalEl) return;
  const [y, m] = ledgerMonth.split('-').map(Number);
  const isYear = ledgerStatsScope === 'year';
  // 年度统计为累计口径：1 月只看 1 月，2 月看 1-2 月
  const startMonth = isYear ? 1 : m;
  const records = ledgerStatsRecords(y, m, isYear);
  const total = ledgerTotal(records);
  const seconds = ledgerWorkSeconds(total);
  const daysWithRecords = new Set(records.map(r => r.date)).size;

  // 统计区间天数；收入与计时页一致，按实时已赚每秒累计
  let daysInScope = 0;
  for (let i = startMonth; i <= m; i++) daysInScope += new Date(y, i, 0).getDate();
  const salary = getLedgerStatsIncome(y, m, isYear);
  const remaining = salary - total;

  document.getElementById('ledgerStatsTitle').textContent = isYear ? '年度支出' : '本月支出';
  totalEl.textContent = formatMoney(total);
  document.getElementById('ledgerStatsTime').textContent = seconds === null
    ? '按当前时薪折算：先在「设置」里填好薪资'
    : `折算工作日 ${formatLedgerWork(seconds)} · 按当前时薪折算`;
  document.getElementById('ledgerStatsSalaryLabel').textContent = isYear ? '累计已赚' : '本月已赚';
  document.getElementById('ledgerStatsSalary').textContent = formatMoney(salary);
  const remainingEl = document.getElementById('ledgerStatsRemaining');
  remainingEl.textContent = (remaining < 0 ? '-¥' : '¥') + Math.abs(remaining).toFixed(2);
  remainingEl.classList.toggle('negative', remaining < 0);
  document.getElementById('ledgerStatsAvg').textContent = formatMoney(total / daysInScope);
  document.getElementById('ledgerStatsDays').textContent = daysWithRecords + ' 天';
  document.getElementById('ledgerStatsCountLabel').textContent = isYear ? '年度笔数' : '本月笔数';
  document.getElementById('ledgerStatsCount').textContent = records.length + ' 笔';
  document.getElementById('ledgerStatsFree').textContent = (daysInScope - daysWithRecords) + ' 天';

  // 分类占比
  const catBox = document.getElementById('ledgerCategoryList');
  const catMap = {};
  records.forEach(r => {
    const cat = ledgerStatsCategory(r);
    if (!catMap[cat.name]) catMap[cat.name] = { name: cat.name, icon: cat.icon, total: 0 };
    catMap[cat.name].total += Number(r.amount) || 0;
  });
  const cats = Object.values(catMap).sort((a, b) => b.total - a.total);
  catBox.innerHTML = cats.length ? cats.map(c => {
    const pct = total > 0 ? c.total / total * 100 : 0;
    return `<div class="ledger-cat-row">
      <div class="ledger-cat-head">
        <span class="ledger-cat-name">${escapeLedgerText(c.icon)} ${escapeLedgerText(c.name)}</span>
        <span class="ledger-cat-val">${formatMoney(c.total)} · ${pct.toFixed(0)}%</span>
      </div>
      <div class="ledger-cat-bar"><div class="ledger-cat-fill" style="width:${pct.toFixed(1)}%"></div></div>
    </div>`;
  }).join('') : `<div class="ledger-empty-hint">${isYear ? '年度' : '本月'}还没有支出分类</div>`;

  // 支出趋势：月度看每日，年度看每月
  const barsEl = document.getElementById('ledgerTrendBars');
  const axisEl = document.getElementById('ledgerTrendAxis');
  document.getElementById('ledgerTrendTitle').textContent = isYear ? '每月支出' : '每日支出';
  let scaleMax = 0;
  if (isYear) {
    const monthly = new Array(m + 1).fill(0);
    records.forEach(r => {
      const mm = parseInt(r.date.slice(5, 7), 10);
      if (mm >= startMonth && mm <= m) monthly[mm] += Number(r.amount) || 0;
    });
    const maxMonth = Math.max(...monthly.slice(startMonth), 0);
    scaleMax = maxMonth;
    barsEl.innerHTML = monthly.slice(startMonth).map((v, i) => {
      const h = maxMonth > 0 ? v / maxMonth * 100 : 0;
      const cls = 'ledger-trend-bar' + (v > 0 ? ' has' : '');
      return `<div class="${cls}" style="height:${h}%" data-label="${startMonth + i}月" data-value="${v.toFixed(2)}" title="${startMonth + i} 月 ${formatMoney(v)}"></div>`;
    }).join('');
    axisEl.innerHTML = monthly.slice(startMonth)
      .map((_, i) => `<span>${startMonth + i}</span>`).join('');
  } else {
    const daysInMonth = new Date(y, m, 0).getDate();
    const daily = new Array(daysInMonth + 1).fill(0);
    records.forEach(r => {
      const day = parseInt(r.date.slice(8, 10), 10);
      if (day >= 1 && day <= daysInMonth) daily[day] += Number(r.amount) || 0;
    });
    const max = Math.max(...daily.slice(1), 0);
    scaleMax = max;
    barsEl.innerHTML = daily.slice(1).map((v, i) => {
      const h = max > 0 ? v / max * 100 : 0;
      const cls = 'ledger-trend-bar' + (v > 0 ? ' has' : '');
      return `<div class="${cls}" style="height:${h}%" data-label="${m}月${i + 1}日" data-value="${v.toFixed(2)}" title="${y}/${String(m).padStart(2, '0')}/${String(i + 1).padStart(2, '0')} ${formatMoney(v)}"></div>`;
    }).join('');
    axisEl.innerHTML = [...new Set([1, 5, 10, 15, 20, 25, daysInMonth])]
      .filter(d => d <= daysInMonth).map(d => `<span>${d}</span>`).join('');
  }
  renderTrendYAxis(scaleMax);
  showTrendTip();

  // 本月之最 / 年度之最
  document.getElementById('ledgerTopTitle').textContent = isYear ? '年度之最' : '本月之最';
  const topBox = document.getElementById('ledgerTopList');
  if (!records.length) {
    topBox.innerHTML = `<div class="ledger-empty-hint">${isYear ? '年度' : '本月'}还没有记录，记账后会显示${isYear ? '年度' : '本月'}之最</div>`;
    return;
  }
  const maxRecord = records.reduce((a, b) => (Number(b.amount) || 0) > (Number(a.amount) || 0) ? b : a);
  // 最早的一笔：同一天多笔时按记录时间取最早创建的那条
  const earliestRecord = records.reduce((a, b) => {
    if (!a) return b;
    if (a.date !== b.date) return a.date < b.date ? a : b;
    return Number(a.createdAt || 0) <= Number(b.createdAt || 0) ? a : b;
  }, null);
  const catCounts = {};
  records.forEach(r => {
    const name = ledgerStatsCategory(r).name;
    catCounts[name] = (catCounts[name] || 0) + 1;
  });
  const topCatName = Object.keys(catCounts).sort((a, b) => catCounts[b] - catCounts[a])[0];
  const topCatIcon = (records.map(ledgerStatsCategory).find(c => c.name === topCatName) || {}).icon || '📦';
  const freeDays = daysInScope - daysWithRecords;
  topBox.innerHTML = `
    <div class="ledger-top-row">
      <span class="lbl">最早的一笔</span>
      <span class="val">${escapeLedgerText(earliestRecord.icon || '📦')} ${escapeLedgerText(earliestRecord.name)} ${formatMoney(Number(earliestRecord.amount) || 0)}
        <em>${formatDateSlash(earliestRecord.date)}</em></span>
    </div>
    <div class="ledger-top-row">
      <span class="lbl">最贵的一笔</span>
      <span class="val">${escapeLedgerText(maxRecord.icon || '📦')} ${escapeLedgerText(maxRecord.name)} ${formatMoney(Number(maxRecord.amount) || 0)}
        <em>折算工作日 ${formatLedgerWork(ledgerWorkSeconds(maxRecord.amount))}</em></span>
    </div>
    <div class="ledger-top-row">
      <span class="lbl">最常记</span>
      <span class="val">${escapeLedgerText(topCatIcon)} ${escapeLedgerText(topCatName)}
        <em>${catCounts[topCatName]} 笔</em></span>
    </div>
    <div class="ledger-top-row">
      <span class="lbl">记账覆盖</span>
      <span class="val">${daysWithRecords} / ${daysInScope} 天
        <em>无消费 ${freeDays} 天</em></span>
    </div>`;
}

// 记账图表收入每秒刷新：只更新会随秒变化的收入与剩余工资，避免整块重绘
function refreshLedgerStatsIncome() {
  const panel = document.querySelector('#screen-ledger .ledger-panel[data-tab="stats"]');
  if (!panel || !panel.classList.contains('active')) return;
  const salaryEl = document.getElementById('ledgerStatsSalary');
  const remainingEl = document.getElementById('ledgerStatsRemaining');
  if (!salaryEl || !remainingEl || !ledgerMonth) return;

  const [y, m] = ledgerMonth.split('-').map(Number);
  const isYear = ledgerStatsScope === 'year';
  const total = ledgerTotal(ledgerStatsRecords(y, m, isYear));
  const salary = getLedgerStatsIncome(y, m, isYear);
  const remaining = salary - total;

  salaryEl.textContent = formatMoney(salary);
  remainingEl.textContent = (remaining < 0 ? '-¥' : '¥') + Math.abs(remaining).toFixed(2);
  remainingEl.classList.toggle('negative', remaining < 0);
}

// ---------- 标签页与月份 ----------
function selectLedgerTab(tab) {
  document.querySelectorAll('#ledgerTabs .ledger-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('#screen-ledger .ledger-panel').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.tab === tab);
  });
  renderLedger();
}

// 图表范围切换：月度 / 年度累计
function selectLedgerScope(scope) {
  ledgerStatsScope = scope === 'year' ? 'year' : 'month';
  document.querySelectorAll('#ledgerScopeTabs .ledger-scope-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.scope === ledgerStatsScope);
  });
  renderLedgerCalendar();
  renderLedgerStats();
}

function shiftLedgerMonth(delta) {
  if (!ledgerMonth) ledgerMonth = currentMonthKey();
  const [y, m] = ledgerMonth.split('-').map(Number);
  ledgerMonth = monthKeyOf(new Date(y, m - 1 + delta, 1));
  const todayKey = fmtDateKey(new Date());
  ledgerViewDate = todayKey.slice(0, 7) === ledgerMonth ? todayKey : `${ledgerMonth}-01`;
  renderLedger();
}

// 请假页直接跳到指定月份（YYYY-MM）
function jumpLeaveMonth(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(monthKey || '')) return;
  leaveRecordMonth = monthKey;
  renderLeave();
}

// 直接跳到指定月份（YYYY-MM）
function jumpLedgerMonth(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(monthKey || '')) return;
  ledgerMonth = monthKey;
  const todayKey = fmtDateKey(new Date());
  ledgerViewDate = todayKey.slice(0, 7) === ledgerMonth ? todayKey : `${ledgerMonth}-01`;
  renderLedger();
}

// ---------- 月份快速选择 ----------
function openMonthPickerFor(activeMonth) {
  ledgerPickerYear = (activeMonth || currentMonthKey()).split('-').map(Number)[0];
  renderLedgerMonthPicker();
  const overlay = document.getElementById('ledgerMonthModal');
  overlay.classList.add('show');
  overlay.scrollTop = 0;
}

function openLedgerMonthPicker() {
  monthPickerTarget = 'ledger';
  openMonthPickerFor(ledgerMonth);
}

function openLeaveMonthPicker() {
  monthPickerTarget = 'leave';
  openMonthPickerFor(leaveRecordMonth || currentMonthKey());
}

function closeLedgerMonthModal() {
  const overlay = document.getElementById('ledgerMonthModal');
  if (overlay) overlay.classList.remove('show');
}

function shiftLedgerPickerYear(delta) {
  ledgerPickerYear += delta;
  renderLedgerMonthPicker();
}

function renderLedgerMonthPicker() {
  const yearEl = document.getElementById('ledgerPickerYear');
  const gridEl = document.getElementById('ledgerPickerMonths');
  if (!yearEl || !gridEl) return;
  yearEl.textContent = ledgerPickerYear + ' 年';
  const current = currentMonthKey();
  const isAllowance = monthPickerTarget === 'allowance' || monthPickerTarget === 'jobAllowance';
  const jobLimits = monthPickerTarget === 'jobAllowance' ? jobAllowanceMonthLimits() : null;
  const active = monthPickerTarget === 'jobAllowance'
    ? jobAllowanceMonth
    : (monthPickerTarget === 'allowance'
      ? allowanceMonth
      : (monthPickerTarget === 'leave' ? leaveRecordMonth : ledgerMonth));
  let html = '';
  for (let m = 1; m <= 12; m++) {
    const key = `${ledgerPickerYear}-${String(m).padStart(2, '0')}`;
    const cls = ['month-picker-item'];
    if (key === active) cls.push('active');
    if (key === current) cls.push('today');
    // 补贴不允许选择未来月份；历史工作还限制在入职 ~ 离职月份之间
    const future = isAllowance && isFutureMonth(key);
    const outOfJob = !!jobLimits && ((jobLimits.min && key < jobLimits.min) || key > jobLimits.max);
    html += `<button type="button" class="${cls.join(' ')}"${(future || outOfJob) ? ' disabled' : ''} onclick="pickLedgerMonth('${key}')">${m} 月</button>`;
  }
  gridEl.innerHTML = html;
}

function pickLedgerMonth(monthKey) {
  if ((monthPickerTarget === 'allowance' || monthPickerTarget === 'jobAllowance') && isFutureMonth(monthKey)) {
    showToast('补贴只能录入到当前月份');
    return;
  }
  closeLedgerMonthModal();
  if (monthPickerTarget === 'allowance') jumpAllowanceMonth(monthKey);
  else if (monthPickerTarget === 'jobAllowance') jumpJobAllowanceMonth(monthKey);
  else if (monthPickerTarget === 'leave') jumpLeaveMonth(monthKey);
  else jumpLedgerMonth(monthKey);
}

// ---------- 记账弹窗 ----------
function selectLedgerDate(dateKey) {
  ledgerViewDate = dateKey;
  renderLedgerCalendar();
  renderLedgerRecordList();
}

function openLedgerForSelectedDate() {
  if (ledgerViewDate) openLedgerModal(ledgerViewDate);
}

function openLedgerModal(dateKey) {
  ledgerEditingId = null;
  ledgerDate = dateKey;
  ledgerViewDate = dateKey;
  // 新建记录时带出上次使用的交通计费方式与城市
  const transitDefaults = loadLedgerTransitDefaults();
  ledgerPricingMode = transitDefaults.mode;
  ledgerManualRuleId = transitDefaults.metroId;
  ledgerManualCityId = transitDefaults.busId;
  const cats = getLedgerCategories();
  if (!cats.some(c => c.id === ledgerSelectedCategory)) {
    ledgerSelectedCategory = cats[0] ? cats[0].id : '';
  }
  const title = document.getElementById('ledgerModalTitle');
  if (title) title.textContent = ledgerDateLabel(dateKey);
  document.getElementById('ledgerSubmitBtn').textContent = '记账';
  document.getElementById('ledgerAmount').value = '';
  document.getElementById('ledgerNote').value = '';
  closeLedgerCustomForm();
  renderLedgerCategories();
  renderLedgerCalendar();
  renderLedgerRecordList();
  updateLedgerWorkPreview();
  const overlay = document.getElementById('ledgerModal');
  overlay.classList.add('show');
  overlay.scrollTop = 0;
  setTimeout(() => {
    const input = document.getElementById('ledgerAmount');
    if (input && document.getElementById('ledgerModal').classList.contains('show')) input.focus();
  }, 60);
}

function openLedgerEditModal(recordId) {
  const record = ledgerRecords.find(r => r.id === recordId);
  if (!record) return;
  ledgerEditingId = recordId;
  ledgerDate = record.date;
  ledgerViewDate = record.date;
  ledgerSelectedCategory = record.categoryId;
  const cats = getLedgerCategories();
  if (!cats.some(c => c.id === ledgerSelectedCategory)) {
    const byName = cats.find(c => c.name === record.name);
    ledgerSelectedCategory = byName ? byName.id : (cats[0] ? cats[0].id : '');
  }
  // 回填原有的地铁 / 公交计费方式，编辑时仍可查看与修改
  ledgerPricingMode = record.transitMode
    || (record.pricingId ? 'metro' : (Number(record.baseAmount) > 0 ? 'bus' : 'normal'));
  ledgerManualRuleId = record.pricingId || '';
  ledgerManualCityId = record.busCityId || '';
  if (!ledgerManualCityId && record.sourceId) {
    const template = ledgerRecurring.find(t => t.id === record.sourceId);
    if (template && template.busCityId) ledgerManualCityId = template.busCityId;
  }
  const title = document.getElementById('ledgerModalTitle');
  if (title) title.textContent = '修改记录 · ' + ledgerDateLabel(record.date);
  document.getElementById('ledgerSubmitBtn').textContent = '保存修改';
  // 地铁 / 公交记录金额栏展示原价，便于继续按规则重算
  document.getElementById('ledgerAmount').value = Number(record.baseAmount) > 0 ? record.baseAmount : record.amount;
  document.getElementById('ledgerNote').value = record.note || '';
  closeLedgerCustomForm();
  renderLedgerCategories();
  renderLedgerCalendar();
  renderLedgerRecordList();
  updateLedgerWorkPreview();
  const overlay = document.getElementById('ledgerModal');
  overlay.classList.add('show');
  overlay.scrollTop = 0;
  setTimeout(() => {
    const input = document.getElementById('ledgerAmount');
    if (input) { input.focus(); input.select(); }
  }, 60);
}

function closeLedgerModal() {
  const overlay = document.getElementById('ledgerModal');
  if (overlay) overlay.classList.remove('show');
  ledgerDate = '';
  ledgerEditingId = null;
  ledgerPricingMode = 'normal';
  ledgerManualRuleId = '';
  ledgerManualCityId = '';
  document.getElementById('ledgerAmount').value = '';
  document.getElementById('ledgerNote').value = '';
  document.getElementById('ledgerSubmitBtn').textContent = '记账';
  closeLedgerCustomForm();
  updateLedgerWorkPreview();
}

function renderLedgerCategories() {
  const box = document.getElementById('ledgerCats');
  const customBox = document.getElementById('ledgerCustomCats');
  if (!box || !customBox) return;

  box.innerHTML = LEDGER_DEFAULT_CATEGORIES.map(c => `
    <button type="button" class="ledger-cat${c.id === ledgerSelectedCategory ? ' active' : ''}" onclick="selectLedgerCategory('${c.id}')">
      <span>${escapeLedgerText(c.icon)}</span>${escapeLedgerText(c.name)}
    </button>`).join('');

  customBox.innerHTML = ledgerCategories.map(c => `
    <span class="ledger-custom-pair">
      <button type="button" class="ledger-cat${c.id === ledgerSelectedCategory ? ' active' : ''}" onclick="selectLedgerCategory('${c.id}')">
        <span>${escapeLedgerText(c.icon)}</span>${escapeLedgerText(c.name)}
      </button>
      <button type="button" class="ledger-cat-del" title="删除项目" onclick="deleteLedgerCategory('${c.id}')">×</button>
    </span>`).join('')
    + '<button type="button" class="ledger-cat ledger-cat-add" onclick="openLedgerCustomForm()">＋ 自定义</button>';
  renderLedgerPricingBlock();
}

// 交通分类下可选择普通 / 地铁 / 公交计费
function renderLedgerPricingBlock() {
  const block = document.getElementById('ledgerPricingBlock');
  if (!block) return;
  const active = ledgerSelectedCategory === 'transport';
  block.style.display = active ? '' : 'none';
  if (!active) {
    const amountInput = document.getElementById('ledgerAmount');
    if (amountInput) amountInput.placeholder = '0.00';
    return;
  }
  document.querySelectorAll('#ledgerPricingModes .seg-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === ledgerPricingMode);
  });
  const cityRow = document.getElementById('ledgerPricingCityRow');
  const cityName = document.getElementById('ledgerPricingCityName');
  const hint = document.getElementById('ledgerPricingHint');
  const amountInput = document.getElementById('ledgerAmount');
  const isTransit = ledgerPricingMode === 'metro' || ledgerPricingMode === 'bus';
  if (cityRow) cityRow.style.display = isTransit ? '' : 'none';
  if (amountInput) {
    amountInput.placeholder = ledgerPricingMode === 'metro'
      ? '地铁原价，例如 5'
      : (ledgerPricingMode === 'bus' ? '公交原价，例如 2' : '0.00');
  }
  if (!isTransit) {
    if (cityName) cityName.textContent = '';
    if (hint) hint.textContent = '普通记账：金额按实际支付填写';
    return;
  }
  if (ledgerPricingMode === 'metro') {
    const rule = pricingRuleById(ledgerManualRuleId);
    if (cityName) cityName.textContent = rule ? rule.name : '无折扣';
    if (hint) hint.textContent = rule
      ? `${pricingRuleSummary(rule)}${rule.note ? ' · ' + rule.note : ''}；金额按原价填写`
      : '不做折扣，金额按原价记录';
  } else {
    const city = pricingRuleById(ledgerManualCityId);
    if (cityName) cityName.textContent = city ? cityShortName(city) : '无折扣';
    if (hint) hint.textContent = city
      ? `公交刷卡 ${recurringDiscountText(busRateOf(city))}；金额按原价填写`
      : '不做折扣，金额按原价记录';
  }
}

function selectLedgerPricingMode(mode) {
  ledgerPricingMode = mode === 'metro' || mode === 'bus' ? mode : 'normal';
  saveLedgerTransitDefaults({ mode: ledgerPricingMode });
  renderLedgerPricingBlock();
  updateLedgerWorkPreview();
}

function openLedgerCityPicker() {
  if (ledgerPricingMode !== 'metro' && ledgerPricingMode !== 'bus') return;
  openCityPicker(ledgerPricingMode, 'ledger');
}

async function deleteLedgerCategory(id) {
  const cat = ledgerCategories.find(c => c.id === id);
  if (!cat) return;
  if (!(await showConfirm(`确定删除自定义项目「${cat.name}」吗？删除后无法恢复，已记账的记录不受影响。`, {
    title: '删除自定义项目', okText: '删除'
  }))) return;
  ledgerCategories = ledgerCategories.filter(c => c.id !== id);
  saveLedgerCategories();
  if (ledgerSelectedCategory === id) ledgerSelectedCategory = 'other';
  renderLedgerCategories();
}

function selectLedgerCategory(id) {
  ledgerSelectedCategory = id;
  renderLedgerCategories();
}

function openLedgerCustomForm() {
  const form = document.getElementById('ledgerCustomForm');
  if (!form) return;
  form.style.display = 'block';
  document.getElementById('ledgerCustomName').value = '';
  ledgerCustomIcon = '🏷️';
  renderLedgerIconOptions();
  document.getElementById('ledgerCustomName').focus();
}

function closeLedgerCustomForm() {
  const form = document.getElementById('ledgerCustomForm');
  if (form) form.style.display = 'none';
  const input = document.getElementById('ledgerCustomName');
  if (input) input.value = '';
}

function renderLedgerIconOptions() {
  const box = document.getElementById('ledgerIconOptions');
  if (!box) return;
  box.innerHTML = LEDGER_ICON_OPTIONS.map(icon => `
    <button type="button" class="ledger-icon-option${icon === ledgerCustomIcon ? ' active' : ''}" onclick="selectLedgerCustomIcon('${icon}')">${icon}</button>`).join('');
}

function selectLedgerCustomIcon(icon) {
  ledgerCustomIcon = icon;
  renderLedgerIconOptions();
}

function addLedgerCategory() {
  const name = document.getElementById('ledgerCustomName').value.trim();
  if (!name) {
    showToast('请输入项目名称');
    return;
  }
  if (getLedgerCategories().some(c => c.name === name)) {
    showToast('这个项目已经有了');
    return;
  }
  const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  ledgerCategories.push({ id, name, icon: ledgerCustomIcon || '🏷️' });
  saveLedgerCategories();
  ledgerSelectedCategory = id;
  closeLedgerCustomForm();
  renderLedgerCategories();
  showToast('已添加项目：' + name);
}

function submitLedgerRecord() {
  if (!ledgerDate) return;
  const cat = ledgerCategoryById(ledgerSelectedCategory);
  const amount = parseFloat(document.getElementById('ledgerAmount').value);
  if (!cat) {
    showToast('请选择记账项目');
    return;
  }
  if (!(amount > 0)) {
    showToast('请输入有效金额');
    return;
  }
  const note = document.getElementById('ledgerNote').value.trim();
  const rounded = Math.round(amount * 100) / 100;

  if (ledgerEditingId) {
    const idx = ledgerRecords.findIndex(r => r.id === ledgerEditingId);
    if (idx !== -1) {
      const prev = ledgerRecords[idx];
      const catChanged = prev.categoryId !== cat.id;
      // 分类未变时保留原名称与图标，避免周期模板 / 地铁记录的自定义名称被覆盖
      const next = {
        ...prev,
        categoryId: cat.id,
        name: catChanged || !prev.name ? cat.name : prev.name,
        icon: catChanged || !prev.icon ? cat.icon : prev.icon,
        note
      };
      const manualMode = cat.id === 'transport' ? ledgerPricingMode : 'normal';
      if (manualMode === 'metro') {
        // 地铁金额按原价保存，折后金额由定价规则按整月累计重算
        next.baseAmount = rounded;
        next.discountRate = 1;
        next.transitMode = 'metro';
        delete next.manualAmount;
        delete next.busCityId;
        const rule = pricingRuleById(ledgerManualRuleId);
        if (rule) next.pricingId = rule.id;
        else delete next.pricingId;
        next.amount = rounded;
      } else if (manualMode === 'bus') {
        const city = pricingRuleById(ledgerManualCityId);
        const rate = city ? busRateOf(city) : 1;
        next.baseAmount = rounded;
        next.discountRate = rate;
        next.transitMode = 'bus';
        next.amount = roundLedgerMoney(rounded * rate);
        delete next.pricingId;
        delete next.manualAmount;
        if (city) next.busCityId = city.id;
        else delete next.busCityId;
      } else {
        next.amount = rounded;
        delete next.pricingId;
        delete next.baseAmount;
        delete next.discountRate;
        delete next.manualAmount;
        delete next.busCityId;
        delete next.transitMode;
      }
      ledgerRecords[idx] = next;
      // 记录进入 / 离开定价分组都会影响同组后续记录的累计折扣
      if (cat.id === 'transport' || prev.pricingId || Number(prev.baseAmount) > 0) recalcAllPricing();
    }
    saveLedgerRecords();
    closeLedgerModal();
    renderLedger();
    showToast('已保存修改');
    return;
  }

  const record = {
    id: newLedgerRecordId(),
    date: ledgerDate,
    categoryId: cat.id,
    name: cat.name,
    icon: cat.icon,
    amount: rounded,
    note,
    createdAt: Date.now()
  };
  // 交通分类下按所选计费方式补充原价 / 定价规则
  const manualMode = cat.id === 'transport' ? ledgerPricingMode : 'normal';
  if (manualMode === 'metro') {
    record.baseAmount = rounded;
    record.discountRate = 1;
    record.transitMode = 'metro';
    const rule = pricingRuleById(ledgerManualRuleId);
    if (rule) record.pricingId = rule.id;
  } else if (manualMode === 'bus') {
    const city = pricingRuleById(ledgerManualCityId);
    const rate = city ? busRateOf(city) : 1;
    record.baseAmount = rounded;
    record.discountRate = rate;
    record.transitMode = 'bus';
    record.amount = roundLedgerMoney(rounded * rate);
    if (city) record.busCityId = city.id;
  }
  ledgerRecords.push(record);
  if (record.pricingId) recalcAllPricing();
  saveLedgerRecords();
  closeLedgerModal();
  renderLedger();
  const saved = ledgerRecords.find(r => r.id === record.id);
  showToast('已记账：' + formatMoney(saved ? saved.amount : record.amount));
}

async function deleteLedgerRecord(id) {
  const record = ledgerRecords.find(r => r.id === id);
  if (!record) return;
  if (!(await showConfirm(`确定删除「${record.name || '这笔'}」记录吗？删除后图表与统计会重新计算。`, {
    title: '删除记账记录', okText: '删除'
  }))) return;
  ledgerRecords = ledgerRecords.filter(r => r.id !== id);
  // 周期模板生成的记录被删除后记入跳过名单，后续不会再次补生成
  if (record && record.sourceId) {
    const template = ledgerRecurring.find(t => t.id === record.sourceId);
    if (template) {
      const key = record.periodKey;
      if (!template.skippedPeriods.includes(key)) {
        template.skippedPeriods.push(key);
        saveLedgerRecurring();
      }
    }
  }
  if (record && record.pricingId) recalcAllPricing();
  saveLedgerRecords();
  if (ledgerEditingId === id) closeLedgerModal();
  renderLedger();
}

function updateLedgerWorkPreview() {
  const box = document.getElementById('ledgerWorkPreview');
  const input = document.getElementById('ledgerAmount');
  if (!box || !input) return;
  const amount = parseFloat(input.value);
  // 地铁 / 公交手动计费展示折后金额由提交后计算，这里不按原价折算工作日
  const isTransit = ledgerSelectedCategory === 'transport' && ledgerPricingMode !== 'normal';
  if (isTransit || !(amount > 0)) {
    box.classList.remove('show');
    box.innerHTML = '';
    return;
  }
  const seconds = ledgerWorkSeconds(amount);
  box.classList.add('show');
  if (seconds === null) {
    box.innerHTML = '<span>先在「设置」里填好薪资，就能看到这笔钱折算成多少个工作日</span>';
    return;
  }
  box.innerHTML = `<span>这笔钱折算工作日 <strong>${formatLedgerWork(seconds)}</strong></span>
    <span class="ledger-work-precise">精确 ${Math.round(seconds).toLocaleString()} 秒</span>`;
}

// ---------- 周期支出模板 ----------
function openLedgerRecurringModal() {
  closeRecurringForm();
  renderLedgerRecurringList();
  const overlay = document.getElementById('ledgerRecurringModal');
  if (!overlay) return;
  overlay.classList.add('show');
  overlay.scrollTop = 0;
}

function closeLedgerRecurringModal() {
  const overlay = document.getElementById('ledgerRecurringModal');
  if (overlay) overlay.classList.remove('show');
  closeRecurringForm();
}

function recurringCategoryOf(template) {
  return ledgerCategoryById(template.categoryId);
}

function recurringDisplayName(template) {
  const cat = recurringCategoryOf(template);
  return template.name || (template.mode === 'metro'
    ? '地铁通勤'
    : (template.mode === 'bus' ? '公交通勤' : (cat ? cat.name : '未命名')));
}

function recurringDisplayIcon(template) {
  const cat = recurringCategoryOf(template);
  return template.icon || (template.mode === 'metro'
    ? '🚇'
    : (template.mode === 'bus' ? '🚌' : (cat ? cat.icon : '📦')));
}

function recurringDiscountText(discount) {
  const rate = Number(discount);
  if (!isFinite(rate) || rate >= 1) return '全价';
  return `${Math.round(rate * 100) / 10} 折`;
}

function recurringRuleText(template) {
  if (template.mode === 'metro' || template.mode === 'bus') {
    return `${template.workdayOnly === false ? '每天' : '仅工作日'} · 每天 ${parseInt(template.tripsPerDay, 10) || 1} 次`;
  }
  return template.dayMode === 'last' ? '每月最后一天' : `每月 ${parseInt(template.day, 10) || 1} 日`;
}

function renderLedgerRecurringList() {
  const list = document.getElementById('ledgerRecurringList');
  if (!list) return;
  if (!ledgerRecurring.length) {
    list.innerHTML = '<div class="ledger-empty-hint">还没有周期模板。房租、会员订阅、通勤交通，设一次就能每月自动记录。</div>';
    return;
  }
  list.innerHTML = ledgerRecurring.map(t => {
    const isMetro = t.mode === 'metro';
    const isBus = t.mode === 'bus';
    const rule = isMetro ? pricingRuleById(t.pricingId) : null;
    const busCity = isBus ? pricingRuleById(t.busCityId) : null;
    const busRate = busCity ? busRateOf(busCity) : null;
    const amountText = isMetro
      ? `单程 ${formatMoney(t.baseFare)} · ${rule ? rule.name : '无折扣'}`
      : (isBus
        ? `单程 ${formatMoney(t.baseFare)} · ${busRate != null ? recurringDiscountText(busRate) : '无折扣'}${busCity ? ' · ' + cityShortName(busCity) : ''}`
        : formatMoney(t.amount));
    const startText = t.startDate ? ` · ${formatDateSlash(t.startDate)} 起` : '';
    return `<div class="ledger-recurring-item${t.enabled === false ? ' paused' : ''}">
      <span class="ledger-recurring-icon">${escapeLedgerText(recurringDisplayIcon(t))}</span>
      <span class="ledger-recurring-info">
        <span class="ledger-recurring-name">${escapeLedgerText(recurringDisplayName(t))}
          <span class="ledger-recurring-tag">${isMetro ? '地铁' : (isBus ? '公交' : '支出')}</span>
        </span>
        <span class="ledger-recurring-meta">${amountText} · ${recurringRuleText(t)}${startText}</span>
      </span>
      <span class="ledger-recurring-toggle${t.enabled !== false ? ' on' : ''}">${t.enabled !== false ? '已启用' : '已停用'}</span>
      <button type="button" class="ledger-recurring-edit" onclick="openRecurringForm('${t.id}')">编辑</button>
      <button type="button" class="ledger-del" title="删除模板" onclick="deleteRecurringTemplate('${t.id}')">×</button>
    </div>`;
  }).join('');
}

async function deleteRecurringTemplate(id) {
  const template = ledgerRecurring.find(t => t.id === id);
  if (!template) return;
  if (!(await showConfirm(`确定删除周期模板「${recurringDisplayName(template)}」吗？已生成的记录会保留。`, {
    title: '删除周期模板', okText: '删除'
  }))) return;
  ledgerRecurring = ledgerRecurring.filter(t => t.id !== id);
  saveLedgerRecurring();
  if (recurringEditingId === id) closeRecurringForm();
  renderLedgerRecurringList();
  renderLedger();
}

function openRecurringForm(id) {
  recurringEditingId = id || null;
  const template = id ? ledgerRecurring.find(t => t.id === id) : null;
  if (template) {
    const isTransitTemplate = template.mode === 'metro' || template.mode === 'bus';
    recurringDraft = {
      mode: template.mode,
      categoryId: template.categoryId,
      // 固定金额独立的分类与名称，切到通勤再切回时恢复
      fixedCategoryId: isTransitTemplate ? 'rent' : template.categoryId,
      fixedName: isTransitTemplate ? '' : template.name,
      name: template.name,
      amount: String(template.amount),
      baseFare: String(template.baseFare),
      tripsPerDay: template.tripsPerDay,
      workdayOnly: template.workdayOnly,
      pricingId: template.pricingId,
      busCityId: template.busCityId,
      enabled: template.enabled !== false,
      startDate: template.startDate,
      dayMode: template.dayMode,
      day: template.day,
      note: template.note
    };
  } else {
    // 固定金额默认使用当前分类名称
    const defaultCat = ledgerCategoryById('rent');
    recurringDraft = {
      mode: 'fixed', categoryId: 'rent', fixedCategoryId: 'rent', fixedName: defaultCat ? defaultCat.name : '', name: defaultCat ? defaultCat.name : '',
      amount: '', baseFare: '', tripsPerDay: 2, workdayOnly: true,
      pricingId: '', busCityId: '',
      enabled: true,
      startDate: currentMonthKey() + '-01',
      dayMode: 'day', day: 1, note: ''
    };
  }
  renderRecurringForm();
  const form = document.getElementById('ledgerRecurringForm');
  if (form) {
    form.style.display = 'block';
    const modal = form.closest('.ledger-recurring-modal');
    const overlay = form.closest('.modal-overlay');
    // 编辑 / 新增时全屏展示表单，收起上方列表
    if (modal) modal.classList.add('editing');
    if (overlay) overlay.classList.add('recurring-fullscreen');
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function closeRecurringForm() {
  recurringEditingId = null;
  recurringDraft = null;
  const form = document.getElementById('ledgerRecurringForm');
  if (form) {
    form.style.display = 'none';
    form.innerHTML = '';
    const modal = form.closest('.ledger-recurring-modal');
    const overlay = form.closest('.modal-overlay');
    if (modal) modal.classList.remove('editing');
    if (overlay) overlay.classList.remove('recurring-fullscreen');
  }
}

function selectRecurringMode(mode) {
  if (!recurringDraft) return;
  // 离开固定金额前记住它自己的分类与名称，避免被通勤覆盖
  if (recurringDraft.mode === 'fixed') {
    recurringDraft.fixedCategoryId = recurringDraft.categoryId;
    recurringDraft.fixedName = recurringDraft.name;
  }
  recurringDraft.mode = mode === 'metro' ? 'metro' : (mode === 'bus' ? 'bus' : 'fixed');
  if (recurringDraft.mode === 'metro') {
    recurringDraft.categoryId = 'transport';
    // 通勤模板名称固定，避免沿用另一种通勤的默认名
    recurringDraft.name = '地铁通勤';
  } else if (recurringDraft.mode === 'bus') {
    recurringDraft.categoryId = 'transport';
    recurringDraft.name = '公交通勤';
  } else {
    // 切回固定金额：恢复固定金额自己的分类与名称
    const cats = getLedgerCategories();
    let catId = recurringDraft.fixedCategoryId;
    if (!cats.some(c => c.id === catId)) catId = cats[0] ? cats[0].id : '';
    recurringDraft.categoryId = catId;
    recurringDraft.fixedCategoryId = catId;
    const fixedName = (recurringDraft.fixedName || '').trim();
    if (fixedName) {
      recurringDraft.name = fixedName;
    } else {
      const cat = ledgerCategoryById(catId);
      recurringDraft.name = cat ? cat.name : '';
    }
    recurringDraft.fixedName = recurringDraft.name;
  }
  renderRecurringForm();
}

function selectRecurringCategory(id) {
  if (!recurringDraft) return;
  const prev = ledgerCategoryById(recurringDraft.categoryId);
  recurringDraft.categoryId = id;
  recurringDraft.fixedCategoryId = id;
  const cat = ledgerCategoryById(id);
  // 名称留空或仍等于旧分类名时，跟随分类自动更新
  if (cat && (!recurringDraft.name || (prev && recurringDraft.name === prev.name))) {
    recurringDraft.name = cat.name;
  }
  renderRecurringForm();
}

function selectRecurringDayMode(mode) {
  if (!recurringDraft) return;
  recurringDraft.dayMode = mode === 'last' ? 'last' : 'day';
  renderRecurringForm();
}

function selectRecurringTrips(count) {
  if (!recurringDraft) return;
  recurringDraft.tripsPerDay = count === 1 ? 1 : 2;
  renderRecurringForm();
}

function selectRecurringWorkday(workdayOnly) {
  if (!recurringDraft) return;
  recurringDraft.workdayOnly = !!workdayOnly;
  renderRecurringForm();
}

function selectRecurringEnabled(enabled) {
  if (!recurringDraft) return;
  recurringDraft.enabled = !!enabled;
  renderRecurringForm();
}

function renderRecurringForm() {
  const box = document.getElementById('ledgerRecurringForm');
  if (!box || !recurringDraft) return;
  const d = recurringDraft;
  const isMetro = d.mode === 'metro';
  const isBus = d.mode === 'bus';
  const isTransit = isMetro || isBus;
  const busCity = isBus ? pricingRuleById(d.busCityId) : null;
  const cats = getLedgerCategories();
  if (!cats.some(c => c.id === d.categoryId)) {
    d.categoryId = cats[0] ? cats[0].id : '';
  }

  const catChips = cats.map(c => `
    <button type="button" class="ledger-cat${c.id === d.categoryId ? ' active' : ''}" onclick="selectRecurringCategory('${c.id}')">
      <span>${escapeLedgerText(c.icon)}</span>${escapeLedgerText(c.name)}
    </button>`).join('');

  let fields = '';
  if (isMetro) {
    const rule = pricingRuleById(d.pricingId);
    fields = `
      <div class="field-group">
        <label>单程原价 (¥)</label>
        <input type="number" inputmode="decimal" min="0" step="0.01" value="${escapeLedgerText(d.baseFare)}" placeholder="例如：5" oninput="recurringDraft.baseFare=this.value">
      </div>
      <div class="field-group">
        <label>每天次数</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${Number(d.tripsPerDay) === 1 ? ' active' : ''}" onclick="selectRecurringTrips(1)">1 次</button>
          <button type="button" class="seg-btn${Number(d.tripsPerDay) === 2 ? ' active' : ''}" onclick="selectRecurringTrips(2)">2 次</button>
        </div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>生成范围</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${d.workdayOnly !== false ? ' active' : ''}" onclick="selectRecurringWorkday(true)">仅工作日</button>
          <button type="button" class="seg-btn${d.workdayOnly === false ? ' active' : ''}" onclick="selectRecurringWorkday(false)">每天</button>
        </div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>折扣规则</label>
        <div class="ledger-rule-row">
          <button type="button" class="ledger-rule-picker" onclick="openCityPicker()">
            <span>${rule ? escapeLedgerText(rule.name) : '无折扣'}</span>
            <span class="ledger-rule-picker-arrow">▾</span>
          </button>
        </div>
        <div class="field-hint">${rule
          ? `${escapeLedgerText(pricingRuleSummary(rule))}${rule.note ? ' · ' + escapeLedgerText(rule.note) : ''}；满额后从下一笔起生效`
          : '不做折扣，按原价记录'}</div>
      </div>`;
  } else if (isBus) {
    fields = `
      <div class="field-group">
        <label>单程原价 (¥)</label>
        <input type="number" inputmode="decimal" min="0" step="0.01" value="${escapeLedgerText(d.baseFare)}" placeholder="例如：2" oninput="recurringDraft.baseFare=this.value">
      </div>
      <div class="field-group">
        <label>每天次数</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${Number(d.tripsPerDay) === 1 ? ' active' : ''}" onclick="selectRecurringTrips(1)">1 次</button>
          <button type="button" class="seg-btn${Number(d.tripsPerDay) === 2 ? ' active' : ''}" onclick="selectRecurringTrips(2)">2 次</button>
        </div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>生成范围</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${d.workdayOnly !== false ? ' active' : ''}" onclick="selectRecurringWorkday(true)">仅工作日</button>
          <button type="button" class="seg-btn${d.workdayOnly === false ? ' active' : ''}" onclick="selectRecurringWorkday(false)">每天</button>
        </div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>折扣规则</label>
        <div class="ledger-rule-row">
          <button type="button" class="ledger-rule-picker" onclick="openCityPicker('bus')">
            <span>${busCity ? escapeLedgerText(cityShortName(busCity)) : '无折扣'}</span>
            <span class="ledger-rule-picker-arrow">▾</span>
          </button>
        </div>
        <div class="field-hint">${busCity && busRateOf(busCity) != null
          ? `公交刷卡 ${recurringDiscountText(busRateOf(busCity))}`
          : '不做折扣，按原价生成'}</div>
      </div>`;
  } else {
    fields = `
      <div class="field-group">
        <label>金额 (¥)</label>
        <input type="number" inputmode="decimal" min="0" step="0.01" value="${escapeLedgerText(d.amount)}" placeholder="例如：3500" oninput="recurringDraft.amount=this.value">
      </div>
      <div class="field-group">
        <label>每月日期</label>
        <input type="number" min="1" max="31" value="${parseInt(d.day, 10) || 1}" ${d.dayMode === 'last' ? 'disabled' : ''} oninput="recurringDraft.day=this.value">
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <div class="seg-control">
          <button type="button" class="seg-btn${d.dayMode !== 'last' ? ' active' : ''}" onclick="selectRecurringDayMode('day')">按日期</button>
          <button type="button" class="seg-btn${d.dayMode === 'last' ? ' active' : ''}" onclick="selectRecurringDayMode('last')">每月最后一天</button>
        </div>
        <div class="field-hint">日期超出当月天数时按月末生成；只在启用日期之后记录。</div>
      </div>`;
  }

  box.innerHTML = `
    <div class="settings-grid">
      <div class="field-group" style="grid-column:1/-1">
        <label>模板模式</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${!isTransit ? ' active' : ''}" onclick="selectRecurringMode('fixed')">固定金额</button>
          <button type="button" class="seg-btn${isBus ? ' active' : ''}" onclick="selectRecurringMode('bus')">公交通勤</button>
          <button type="button" class="seg-btn${isMetro ? ' active' : ''}" onclick="selectRecurringMode('metro')">地铁通勤</button>
        </div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>名称</label>
        ${isTransit
          ? `<input type="text" value="${isMetro ? '地铁通勤' : '公交通勤'}" disabled>`
          : `<input type="text" maxlength="10" value="${escapeLedgerText(d.name)}" oninput="recurringDraft.name=this.value">`}
      </div>
      ${isTransit ? '' : `<div class="field-group" style="grid-column:1/-1">
        <label>分类</label>
        <div class="ledger-cats" style="margin-bottom:0">${catChips}</div>
      </div>`}
      ${fields}
      <div class="field-group" style="grid-column:1/-1">
        <label>状态</label>
        <div class="seg-control">
          <button type="button" class="seg-btn${d.enabled !== false ? ' active' : ''}" onclick="selectRecurringEnabled(true)">启用</button>
          <button type="button" class="seg-btn${d.enabled === false ? ' active' : ''}" onclick="selectRecurringEnabled(false)">停用</button>
        </div>
        <div class="field-hint">${d.enabled !== false ? '按周期自动生成记录' : '暂停生成记录，已生成的记录保留'}</div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>启用日期</label>
        <input type="text" class="picker-input" data-picker="date" readonly placeholder="YYYY/MM/DD" value="${escapeLedgerText(formatDateSlash(d.startDate))}" onchange="recurringDraft.startDate=this.value">
        <div class="field-hint">从这一天开始生成，之前的账期不会记录。</div>
      </div>
      <div class="field-group" style="grid-column:1/-1">
        <label>备注（可选）</label>
        <input type="text" maxlength="30" value="${escapeLedgerText(d.note)}" placeholder="会写入每条生成的记录" oninput="recurringDraft.note=this.value">
      </div>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-secondary" onclick="closeRecurringForm()">关闭</button>
      <button type="button" class="btn btn-primary" onclick="saveRecurringTemplate()">保存</button>
    </div>`;
}

function saveRecurringTemplate() {
  if (!recurringDraft) return;
  const d = recurringDraft;
  const isMetro = d.mode === 'metro';
  const isBus = d.mode === 'bus';
  const isTransit = isMetro || isBus;
  if (isBus && d.busCityId && busRateOf(pricingRuleById(d.busCityId)) == null) {
    showToast('请选择公交城市');
    return;
  }
  const cat = isTransit ? ledgerCategoryById('transport') : ledgerCategoryById(d.categoryId);
  const amount = roundLedgerMoney(isTransit ? d.baseFare : d.amount);
  if (!(amount > 0)) {
    showToast(isTransit ? '请输入单程原价' : '请输入模板金额');
    return;
  }
  const startDate = normalizeRecurringDate(d.startDate);
  if (!startDate) {
    showToast('请选择启用日期');
    return;
  }
  const existing = recurringEditingId ? ledgerRecurring.find(t => t.id === recurringEditingId) : null;
  const name = isTransit
    ? (isMetro ? '地铁通勤' : '公交通勤')
    : ((d.name || '').trim() || (cat ? cat.name : '周期支出'));
  const template = {
    id: existing ? existing.id : newLedgerRecurringId(),
    mode: isMetro ? 'metro' : (isBus ? 'bus' : 'fixed'),
    categoryId: isTransit ? 'transport' : d.categoryId,
    name,
    icon: isMetro ? '🚇' : (isBus ? '🚌' : (cat ? cat.icon : '🏷️')),
    amount: isTransit ? 0 : amount,
    baseFare: isTransit ? amount : 0,
    pricingId: isMetro ? d.pricingId : '',
    busCityId: isBus ? d.busCityId : '',
    tripsPerDay: Math.min(Math.max(parseInt(d.tripsPerDay, 10) || 1, 1), 4),
    workdayOnly: d.workdayOnly,
    dayMode: d.dayMode === 'last' ? 'last' : 'day',
    day: Math.min(Math.max(parseInt(d.day, 10) || 1, 1), 31),
    note: (d.note || '').trim(),
    enabled: d.enabled !== false,
    startDate,
    skippedPeriods: existing ? existing.skippedPeriods : [],
    createdAt: existing ? existing.createdAt : Date.now()
  };
  if (existing) {
    ledgerRecurring[ledgerRecurring.findIndex(t => t.id === existing.id)] = template;
  } else {
    ledgerRecurring.push(template);
  }
  saveLedgerRecurring();
  closeRecurringForm();
  renderLedgerRecurringList();
  renderLedger();
  showToast('已保存模板，记录已自动补齐');
}

// ---------- 城市规则选择 ----------
function openCityPicker(mode, target) {
  cityPickerTarget = target === 'ledger' ? 'ledger' : 'recurring';
  cityPickerFor = mode === 'bus' ? 'bus' : 'metro';
  const title = document.getElementById('ledgerCityTitle');
  if (title) title.textContent = cityPickerFor === 'bus' ? '选择公交城市' : '选择地铁城市';
  const search = document.getElementById('ledgerCitySearch');
  if (search) search.value = '';
  renderCityPickerList('');
  const overlay = document.getElementById('ledgerCityModal');
  if (!overlay) return;
  overlay.classList.add('show');
  overlay.scrollTop = 0;
  setTimeout(() => {
    if (search && overlay.classList.contains('show')) search.focus();
  }, 80);
}

function closeCityPicker() {
  const overlay = document.getElementById('ledgerCityModal');
  if (overlay) overlay.classList.remove('show');
}

function renderCityPickerList(query) {
  const list = document.getElementById('ledgerCityList');
  if (!list) return;
  const q = String(query || '').trim().toLowerCase();
  const isBus = cityPickerFor === 'bus';
  const current = cityPickerTarget === 'ledger'
    ? (isBus ? ledgerManualCityId : ledgerManualRuleId)
    : (recurringDraft ? (isBus ? recurringDraft.busCityId : recurringDraft.pricingId) : '');
  // 公交只展示已收录刷卡折扣的城市
  const source = isBus
    ? ledgerPricingRules.filter(rule => busRateOf(rule) != null)
    : ledgerPricingRules;
  const rules = source.filter(rule =>
    !q || String(rule.name || '').toLowerCase().includes(q));
  const showNone = !q || '无折扣'.includes(q);
  if (!rules.length && !showNone) {
    list.innerHTML = '<div class="ledger-empty-hint">没有找到匹配的城市</div>';
    return;
  }
  const noneItem = showNone
    ? `<button type="button" class="ledger-city-item${!current ? ' active' : ''}" onclick="selectCityRule('')">
        <span class="ledger-city-item-name">无折扣</span>
        <span class="ledger-city-item-meta">${isBus ? '不做折扣，按原价生成' : '不做折扣，按原价记录'}</span>
      </button>`
    : '';
  list.innerHTML = noneItem + rules.map(rule => {
    const busRate = isBus ? busRateOf(rule) : null;
    const meta = isBus
      ? `公交刷卡 ${recurringDiscountText(busRate)}`
      : `${pricingRuleSummary(rule)}${rule.note ? ' · ' + rule.note : ''}`;
    return `<button type="button" class="ledger-city-item${rule.id === current ? ' active' : ''}" onclick="selectCityRule('${rule.id}')">
      <span class="ledger-city-item-name">${escapeLedgerText(isBus ? cityShortName(rule) : rule.name)}</span>
      <span class="ledger-city-item-meta">${escapeLedgerText(meta)}</span>
    </button>`;
  }).join('');
}

function selectCityRule(id) {
  if (cityPickerTarget === 'ledger') {
    if (cityPickerFor === 'bus') {
      ledgerManualCityId = id || '';
      saveLedgerTransitDefaults({ mode: 'bus', busId: ledgerManualCityId });
    } else {
      ledgerManualRuleId = id || '';
      saveLedgerTransitDefaults({ mode: 'metro', metroId: ledgerManualRuleId });
    }
    closeCityPicker();
    renderLedgerPricingBlock();
    updateLedgerWorkPreview();
    return;
  }
  if (!recurringDraft) return;
  if (!id) {
    if (cityPickerFor === 'bus') recurringDraft.busCityId = '';
    else recurringDraft.pricingId = '';
    closeCityPicker();
    renderRecurringForm();
    return;
  }
  const rule = pricingRuleById(id);
  if (!rule) return;
  if (cityPickerFor === 'bus') {
    recurringDraft.busCityId = id;
  } else {
    recurringDraft.pricingId = id;
  }
  closeCityPicker();
  renderRecurringForm();
}

// ============ 分享卡片 ============
// 用 Canvas 纯手绘分享图，不依赖第三方库，离线也能生成
const SHARE_FONT = '"PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif';
const SHARE_MONO = '"SF Mono", "Consolas", monospace';
let shareCardBlob = null;
let shareCardUrl = '';
// 分享内容勾选：默认全部展示，取消勾选后对应模块不进入分享图
let shareSections = { countdown: true, salary: true, tax: true, commute: true, overtime: true, ledger: true, life: true, year: true, achieve: true };
// 分享模块顺序：与勾选项一致，可长按拖动调整并保存在本地
const SHARE_ORDER_KEY = 'qianxwk_share_order';
const SHARE_SECTION_KEYS = ['countdown', 'salary', 'tax', 'commute', 'overtime', 'ledger', 'life', 'year', 'achieve'];
let shareOrder = (() => {
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(SHARE_ORDER_KEY)) || []; } catch (e) { saved = []; }
  const order = Array.isArray(saved) ? saved.filter(k => SHARE_SECTION_KEYS.includes(k)) : [];
  SHARE_SECTION_KEYS.forEach(k => { if (!order.includes(k)) order.push(k); });
  return order;
})();

function saveShareOrder() {
  try { localStorage.setItem(SHARE_ORDER_KEY, JSON.stringify(shareOrder)); } catch (e) { /* 写入失败不影响使用 */ }
}
let shareRenderToken = 0; // 连续勾选时只保留最后一次生成结果，避免预览图错位

function shareRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// ============ 二维码（分享图页脚） ============
// 自绘极简 QR 编码器：字节模式 + M 级纠错 + 自动选择版本与掩码，离线可用
const SHARE_SITE_URL = 'https://gaoyunqiang.netlify.app';
// 下标即版本号：M 级每块纠错码字数 / 分块数量（版本 1-10 足够容纳网址）
const QR_ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
const QR_BLOCK_COUNT = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];

// 指定版本除去功能区后可放置的数据模块数
function qrRawDataModules(ver) {
  let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36;
  }
  return result;
}

function qrTotalCodewords(ver) {
  return Math.floor(qrRawDataModules(ver) / 8);
}

// 单版本可承载的数据码字数（已扣除纠错码）
function qrDataCodewords(ver) {
  return qrTotalCodewords(ver) - QR_ECC_PER_BLOCK[ver] * QR_BLOCK_COUNT[ver];
}

// GF(256) 乘法，生成多项式底为 0x11D
function qrGfMul(a, b) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((b >>> i) & 1) * a;
  }
  return z & 0xff;
}

function qrRsDivisor(degree) {
  const result = new Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = qrGfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = qrGfMul(root, 0x02);
  }
  return result;
}

function qrRsRemainder(data, divisor) {
  const result = new Array(divisor.length).fill(0);
  data.forEach(byte => {
    const factor = byte ^ result.shift();
    result.push(0);
    divisor.forEach((coef, i) => { result[i] ^= qrGfMul(coef, factor); });
  });
  return result;
}

// 字节模式编码：选最小版本、补结束符、填充容量
function qrEncodeBytes(text) {
  const bytes = new TextEncoder().encode(text);
  let ver = 0;
  for (let v = 1; v <= 10; v++) {
    const countBits = v <= 9 ? 8 : 16;
    if (4 + countBits + bytes.length * 8 <= qrDataCodewords(v) * 8) { ver = v; break; }
  }
  if (!ver) throw new Error('二维码内容过长');

  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(0b0100, 4);
  push(bytes.length, ver <= 9 ? 8 : 16);
  bytes.forEach(b => push(b, 8));

  const capacityBits = qrDataCodewords(ver) * 8;
  push(0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  // 剩余容量交替填充 0xEC / 0x11
  for (let pad = 0xec; data.length < qrDataCodewords(ver); pad ^= 0xec ^ 0x11) data.push(pad);
  return { ver, data };
}

// 分块计算纠错码并按列交织
function qrAddEccAndInterleave(data, ver) {
  const numBlocks = QR_BLOCK_COUNT[ver];
  const blockEccLen = QR_ECC_PER_BLOCK[ver];
  const rawCodewords = qrTotalCodewords(ver);
  const numShortBlocks = numBlocks - rawCodewords % numBlocks;
  const shortBlockLen = Math.floor(rawCodewords / numBlocks);

  const blocks = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
    k += dat.length;
    const ecc = qrRsRemainder(dat, qrRsDivisor(blockEccLen));
    if (i < numShortBlocks) dat.push(0); // 短块补位，交织时跳过
    blocks.push(dat.concat(ecc));
  }

  const result = [];
  for (let i = 0; i < blocks[0].length; i++) {
    blocks.forEach((block, j) => {
      if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) result.push(block[i]);
    });
  }
  return result;
}

// 校正图形坐标：从右下角按步长回推，左上角固定 6
function qrAlignPositions(ver, size) {
  if (ver === 1) return [];
  const numAlign = Math.floor(ver / 7) + 2;
  const step = Math.ceil((ver * 4 + 4) / (numAlign * 2 - 2)) * 2;
  const result = [6];
  for (let pos = size - 7; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

// 掩码规则：返回 true 表示该位置取反
function qrMaskBit(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    case 7: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return false;
  }
}

function qrApplyMask(modules, isFunction, size, mask) {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isFunction[y][x] && qrMaskBit(mask, x, y)) modules[y][x] = !modules[y][x];
    }
  }
}

// 掩码评估：连续同色、2×2 同色、类定位图形、黑白比例偏差
function qrPenalty(modules, size) {
  const N1 = 3, N2 = 3, N3 = 40, N4 = 10;
  let result = 0;

  const addHistory = (len, hist) => {
    if (hist[0] === 0) len += size; // 首段补上左侧静区
    hist.pop();
    hist.unshift(len);
  };
  const countPatterns = hist => {
    const n = hist[1];
    const core = n > 0 && hist[2] === n && hist[3] === n * 3 && hist[4] === n && hist[5] === n;
    if (!core) return 0;
    return ((hist[0] >= n * 4 && hist[6] >= n) ? 1 : 0) + ((hist[6] >= n * 4 && hist[0] >= n) ? 1 : 0);
  };
  const terminate = (runColor, runLen, hist) => {
    if (runColor) {
      addHistory(runLen, hist);
      runLen = 0;
    }
    runLen += size; // 补上右侧静区
    addHistory(runLen, hist);
    return countPatterns(hist);
  };

  const scanLine = get => {
    let runColor = false, runLen = 0, hist = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < size; i++) {
      const color = get(i);
      if (color === runColor) {
        runLen++;
        if (runLen === 5) result += N1;
        else if (runLen > 5) result++;
      } else {
        addHistory(runLen, hist);
        if (!runColor) result += countPatterns(hist) * N3;
        runColor = color;
        runLen = 1;
      }
    }
    result += terminate(runColor, runLen, hist) * N3;
  };
  for (let y = 0; y < size; y++) scanLine(x => modules[y][x]);
  for (let x = 0; x < size; x++) scanLine(y => modules[y][x]);

  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) result += N2;
    }
  }

  let dark = 0;
  for (const row of modules) for (const cell of row) if (cell) dark++;
  const total = size * size;
  result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * N4;
  return result;
}

// 生成二维码模块矩阵：绘制功能区 → 写入数据 → 择优掩码
function qrBuildMatrix(ver, codewords) {
  const size = ver * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));
  const setFn = (x, y, dark) => {
    modules[y][x] = dark;
    isFunction[y][x] = true;
  };

  // 定时图形
  for (let i = 0; i < size; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // 三个定位图形（含白色隔离带）
  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFn(x, y, dist !== 2 && dist !== 4);
        }
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // 校正图形：跳过与定位图形重叠的三个角
  const alignPos = qrAlignPositions(ver, size);
  const alignCount = alignPos.length;
  for (let i = 0; i < alignCount; i++) {
    for (let j = 0; j < alignCount; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === alignCount - 1) || (i === alignCount - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFn(alignPos[i] + dx, alignPos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }

  // 格式信息（M 级 = 0b00），选好掩码后需重画
  const drawFormat = mask => {
    const data = mask; // (0b00 << 3) | mask
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++) setFn(8, i, ((bits >>> i) & 1) !== 0);
    setFn(8, 7, ((bits >>> 6) & 1) !== 0);
    setFn(8, 8, ((bits >>> 7) & 1) !== 0);
    setFn(7, 8, ((bits >>> 8) & 1) !== 0);
    for (let i = 9; i < 15; i++) setFn(14 - i, 8, ((bits >>> i) & 1) !== 0);
    for (let i = 0; i < 8; i++) setFn(size - 1 - i, 8, ((bits >>> i) & 1) !== 0);
    for (let i = 8; i < 15; i++) setFn(8, size - 15 + i, ((bits >>> i) & 1) !== 0);
    setFn(8, size - 8, true); // 固定暗模块
  };
  drawFormat(0);

  // 版本信息（版本 7 起需要）
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3), b = Math.floor(i / 3);
      setFn(a, b, dark);
      setFn(b, a, dark);
    }
  }

  // 数据按两列一组蛇形填入
  let bitIdx = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5; // 跳过竖向定时图形列
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunction[y][x] && bitIdx < codewords.length * 8) {
          modules[y][x] = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
          bitIdx++;
        }
      }
    }
  }

  // 逐掩码试算，取惩罚分最低者
  let bestMask = 0, bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    qrApplyMask(modules, isFunction, size, mask);
    drawFormat(mask);
    const score = qrPenalty(modules, size);
    if (score < bestScore) { bestScore = score; bestMask = mask; }
    qrApplyMask(modules, isFunction, size, mask); // 再次异或即可还原
  }
  qrApplyMask(modules, isFunction, size, bestMask);
  drawFormat(bestMask);
  return { size, modules };
}

// 同一网址只生成一次
const qrCache = {};
function getShareQr() {
  if (!qrCache[SHARE_SITE_URL]) {
    const { ver, data } = qrEncodeBytes(SHARE_SITE_URL);
    qrCache[SHARE_SITE_URL] = qrBuildMatrix(ver, qrAddEccAndInterleave(data, ver));
  }
  return qrCache[SHARE_SITE_URL];
}

// 绘制白底二维码卡片，四周留 4 模块静区
function drawShareQr(ctx, x, y, size) {
  shareRoundRect(ctx, x, y, size, size, 20);
  ctx.fillStyle = '#fff';
  ctx.fill();

  const qr = getShareQr();
  const totalModules = qr.size + 8;
  const scale = Math.max(1, Math.floor(size / totalModules));
  const offset = Math.floor((size - totalModules * scale) / 2) + 4 * scale;
  ctx.fillStyle = '#0f0f0f';
  for (let row = 0; row < qr.size; row++) {
    for (let col = 0; col < qr.size; col++) {
      if (qr.modules[row][col]) {
        ctx.fillRect(x + offset + col * scale, y + offset + row * scale, scale, scale);
      }
    }
  }
}

function shareCardName() {
  return 'qianxwk-' + fmtDateKey(new Date()) + '.png';
}

// 取值直接读计时页当前展示的文案，保证分享图与屏幕上一致
function getShareData() {
  updateTimer();
  updateStats(); // 年度概览等统计信息需要同步刷新后再取文案
  const txt = id => {
    const el = document.getElementById(id);
    return el ? (el.textContent || '').trim() : '';
  };
  const now = new Date();
  const todayKey = fmtDateKey(now);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const progressEl = document.getElementById('progressFill');

  // 加班：给钱口径看金额与时长，调休口径看换得 / 已休 / 剩余调休
  const otToday = sumOvertime(overtimeOnDay(todayKey));
  const otMonth = sumOvertime(overtimeInMonth(now.getFullYear(), now.getMonth()));
  const allOvertimeHours = overtimeRecords.reduce((sum, r) => sum + overtimeHours(r), 0);
  const leaveEarned = totalLeaveEarned();
  const leaveUsed = totalLeaveUsed();

  // 记账：本月支出与折算工作日、今日支出
  const monthRecords = ledgerMonthRecords(monthKeyOf(now));
  const todayRecords = ledgerRecords.filter(r => r && r.date === todayKey);
  const monthSpend = ledgerTotal(monthRecords);
  const spentSeconds = ledgerWorkSeconds(monthSpend);
  const ledgerDays = new Set(monthRecords.map(r => r.date)).size;

  // 通勤：去程 / 返程 / 每日合计
  const commute = getCommuteSplit();
  const mode = settings.salaryMode || DEFAULTS.salaryMode;

  // 生命消耗大盘
  const life = getLifeStats();

  // 扣缴明细：税前口径不做扣除，与统计页保持一致，不参与分享
  let tax = null;
  if (mode !== 'gross') {
    const row = currentMonthTax(taxParamsFromSettings());
    const badge = periodBadgeState(settings);
    // 副业按到手计入实发，与统计页保持一致
    const sideMonth = sideJobsEarnedThisMonth(now);
    const hasSide = sideJobs.length > 0;
    tax = {
      gross: formatMoney(row.gross),
      allowance: formatMoney(row.allowance || 0),
      social: formatMoney(row.social),
      fund: formatMoney(row.fund),
      tax: formatMoney(row.tax),
      cumTax: formatMoney(row.cumTax),
      net: formatMoney(row.net + sideMonth),
      netLabel: hasSide ? '合计实发' : '实发工资',
      badge: badge ? badge.text : ''
    };
  }

  return {
    taxTag: mode === 'gross' ? '税前' : '税后',
    // 对比口径：额外读取税前一行，分享图里与税后并列展示
    isCompare: mode === 'compare',
    earned: txt('earnedToday'),
    monthEarned: txt('homeMonthEarned'),
    monthDays: txt('homeMonthDays'),
    hourly: txt('hourlyRate'),
    preTaxEarned: txt('preTaxEarnedToday'),
    preTaxMonth: txt('preTaxMonthEarned'),
    preTaxHourly: txt('preTaxHourly'),
    lifeHas: life.workDays > 0,
    lifeJobs: life.jobCount,
    lifeHours: Math.round(life.totalHours),
    lifeTenure: life.tenureDays,
    lifeWorkDays: life.workDays,
    lifeDays: life.lifeDays,
    lifeEarned: life.totalEarned,
    yearEarned: txt('annualEarned'),
    yearDays: txt('annualDays'),
    yearProgress: txt('annualProgressVal'),
    yearRemain: txt('annualRemainVal'),
    yearSpend: txt('annualSpendVal'),
    countdown: txt('countdownDisplay'),
    countdownLabel: txt('countdownLabel'),
    status: txt('statusText'),
    range: txt('startTimeLabel') + ' — ' + txt('endTimeLabel'),
    progress: Math.min(100, Math.max(0, parseFloat(progressEl && progressEl.style.width) || 0)),
    date: `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`,
    weekday: weekdays[now.getDay()],
    overtimeSettle: (settings.overtimeSettle || DEFAULTS.overtimeSettle) === 'leave' ? 'leave' : 'money',
    otTodayMoney: formatMoney(otToday.money),
    otTodayHours: otToday.hours,
    otMonthMoney: formatMoney(otMonth.money),
    otMonthHours: otMonth.hours,
    otAllHours: allOvertimeHours,
    otCount: overtimeRecords.length,
    leaveEarned,
    leaveUsed,
    spendMonth: formatMoney(monthSpend),
    spendAvg: formatMoney(ledgerDays ? monthSpend / ledgerDays : 0),
    spendWork: spentSeconds === null ? '—' : (monthSpend > 0 ? formatLedgerWork(spentSeconds) : '0'),
    spendToday: formatMoney(ledgerTotal(todayRecords)),
    ledgerCount: monthRecords.length,
    ledgerDays,
    tax,
    commuteBefore: commute.before,
    commuteAfter: commute.after,
    commuteTotal: commute.total,
    commuteInHourly: !!settings.commuteInHourly,
    commuteMode: (settings.commuteInputMode || DEFAULTS.commuteInputMode) === 'split' ? '往返分开填写' : '一天合计'
  };
}

// 分享图里的分区统计卡：左侧标题、右上角说明、下方若干列
function drawShareStatCard(ctx, x, y, w, h, title, note, cols, badge) {
  shareRoundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#171717';
  ctx.fill();
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `600 28px ${SHARE_FONT}`;
  ctx.fillStyle = '#ddd';
  ctx.fillText(title, x + 32, y + 52);

  // 工资口径徽章固定在右上角，与统计页卡片一致
  let noteRight = x + w - 32;
  if (badge) {
    ctx.font = `600 24px ${SHARE_FONT}`;
    const badgeW = ctx.measureText(badge).width + 28;
    drawShareTaxTag(ctx, noteRight - badgeW, y + 23, badge);
    noteRight -= badgeW + 16;
  }
  if (note) {
    ctx.textAlign = 'right';
    ctx.font = `400 22px ${SHARE_FONT}`;
    ctx.fillStyle = '#777';
    ctx.fillText(note, noteRight, y + 52);
    ctx.textAlign = 'left';
  }

  const inner = 32;
  const colW = (w - inner * 2) / cols.length;
  // 四列时收窄字号，避免长金额挤在一起
  const labelSize = cols.length >= 4 ? 20 : 22;
  const valueSize = cols.length >= 4 ? 30 : 34;
  cols.forEach((col, i) => {
    const cx = x + inner + i * colW;
    ctx.font = `400 ${labelSize}px ${SHARE_FONT}`;
    ctx.fillStyle = '#999';
    ctx.fillText(col.label, cx, y + h * 0.49);
    ctx.font = `700 ${valueSize}px ${SHARE_FONT}`;
    ctx.fillStyle = col.color || '#c8ff00';
    ctx.fillText(col.value, cx, y + h * 0.74);
    if (col.sub) {
      ctx.font = `400 20px ${SHARE_FONT}`;
      ctx.fillStyle = '#777';
      ctx.fillText(col.sub, cx, y + h * 0.895);
    }
  });
}

// 分享图里的成就墙数据：沿用统计页成就口径，已解锁的排在前面
function buildShareAchievements() {
  const list = getAchievements().map(a => {
    const hasLevel = Array.isArray(a.levels) && a.levels.length > 0;
    let level = 0;
    if (hasLevel) a.levels.forEach((lv, i) => { if (a.cur >= lv.goal) level = i + 1; });
    return {
      icon: hasLevel ? (level > 0 ? a.levels[level - 1].icon : a.levels[0].icon) : a.icon,
      title: hasLevel ? (level > 0 ? a.levels[level - 1].title : a.levels[0].title) : a.title,
      done: hasLevel ? level > 0 : !!a.done,
      level
    };
  });
  // 与统计页一致：已解锁在前，其余保持原有顺序
  return list.sort((x, y) => (y.done ? 1 : 0) - (x.done ? 1 : 0));
}

// 分享图里的口径胶囊：默认实心荧光绿，violet 用于对比口径的「税后」
function drawShareTaxTag(ctx, x, y, text, tone) {
  const violet = tone === 'violet';
  const h = 38;
  ctx.font = `600 24px ${SHARE_FONT}`;
  const w = ctx.measureText(text).width + 28;
  shareRoundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = violet ? '#a78bfa' : '#c8ff00';
  ctx.fill();
  ctx.fillStyle = '#0f0f0f';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h / 2 + 8);
  ctx.textAlign = 'left';
  return w;
}

// 分享图里的薪资卡：与计时页卡片同构，右上角口径标注 + 金额 + 辅助行
function drawShareSalaryCard(ctx, x, y, w, h, card) {
  const themes = {
    // 主色主题：今日已赚用荧光绿底，本月已赚用黑底描主色边
    green: { bg: '#c8ff00', border: null, text: '#000', label: 'rgba(0, 0, 0, .7)', note: '#000', sub: 'rgba(0, 0, 0, .6)' },
    net: { bg: '#1e1e1e', border: 'rgba(200, 255, 0, .35)', text: '#fff', label: '#999', note: '#fff', sub: '#888' },
    // 对照主题：税后两卡用紫色底 / 黑底描紫边
    compare: { bg: '#1e1830', border: '#463469', text: '#fff', label: 'rgba(255, 255, 255, .7)', note: '#a78bfa', sub: 'rgba(255, 255, 255, .55)' },
    flat: { bg: '#1e1e1e', border: 'rgba(167, 139, 250, .35)', text: '#fff', label: 'rgba(255, 255, 255, .7)', note: '#fff', sub: 'rgba(255, 255, 255, .55)' }
  };
  const t = themes[card.tone];

  shareRoundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = t.bg;
  ctx.fill();
  if (t.border) {
    ctx.strokeStyle = t.border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // 口径标注放右上角，与计时页卡片一致（实心荧光绿徽章）
  if (card.tag) {
    ctx.font = `600 24px ${SHARE_FONT}`;
    const tagW = ctx.measureText(card.tag).width + 28;
    drawShareTaxTag(ctx, x + w - 30 - tagW, y + 18, card.tag);
  }

  ctx.font = `400 26px ${SHARE_FONT}`;
  ctx.fillStyle = t.label;
  ctx.fillText(card.label, x + 30, y + h * 0.33);

  // 金额过长时自动收窄字号，避免溢出卡片
  const maxW = w - 60;
  let size = 56;
  for (; size > 28; size -= 2) {
    ctx.font = `800 ${size}px ${SHARE_MONO}`;
    if (ctx.measureText(card.value).width <= maxW) break;
  }
  ctx.fillStyle = card.valueColor || t.text;
  ctx.fillText(card.value, x + 30, y + h * 0.67);

  if (card.sub) {
    ctx.font = `400 24px ${SHARE_FONT}`;
    ctx.fillStyle = t.sub;
    ctx.fillText(card.sub, x + 30, y + h * 0.88);
  }
}

// 对比口径的明细卡：沿用单一口径同款卡片，卡片内分税前（绿）/税后（紫）两行
function drawShareCompareCard(ctx, x, y, w, h, label, preTax, afterTax) {
  shareRoundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#1e1e1e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 255, 0, .35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `400 26px ${SHARE_FONT}`;
  ctx.fillStyle = '#999';
  ctx.fillText(label, x + 30, y + h * 0.28);

  [
    { tag: '税前', value: preTax || '¥0.00', color: '#c8ff00' },
    { tag: '税后', value: afterTax || '¥0.00', color: '#a78bfa' }
  ].forEach((row, i) => {
    const baseY = y + h * (i === 0 ? 0.6 : 0.88);
    ctx.font = `400 22px ${SHARE_FONT}`;
    const tagW = ctx.measureText(row.tag).width;
    ctx.fillStyle = row.color;
    ctx.fillText(row.tag, x + 30, baseY);

    // 金额过长时收窄字号，避免两行金额挤在一起
    let size = 32;
    const maxW = w - 60 - tagW - 14;
    for (; size > 22; size -= 2) {
      ctx.font = `700 ${size}px ${SHARE_MONO}`;
      if (ctx.measureText(row.value).width <= maxW) break;
    }
    ctx.fillStyle = row.color;
    ctx.fillText(row.value, x + 30 + tagW + 14, baseY);
  });
}

// 分享图里的扣缴明细卡：两列键值行 + 底部合计实发强调行
function drawShareTaxCard(ctx, x, y, w, h, tax) {
  shareRoundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#171717';
  ctx.fill();
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `600 28px ${SHARE_FONT}`;
  ctx.fillStyle = '#ddd';
  ctx.fillText('本月扣缴明细', x + 32, y + 52);

  // 阶段 / 口径标注统一做成实心荧光绿徽章
  const taxBadge = tax.badge || '累计预扣法';
  ctx.font = `600 24px ${SHARE_FONT}`;
  const taxBadgeW = ctx.measureText(taxBadge).width + 28;
  drawShareTaxTag(ctx, x + w - 32 - taxBadgeW, y + 23, taxBadge);

  const inner = 32;
  const colGap = 48;
  const colW = (w - inner * 2 - colGap) / 2;
  const rowH = 54;
  const top = y + 96;
  const leftCol = [
    { label: '应发工资', value: tax.gross },
    { label: '社保个人', value: tax.social },
    { label: '个税（当月）', value: tax.tax }
  ];
  const rightCol = [
    { label: '其中补贴', value: tax.allowance },
    { label: '公积金个人', value: tax.fund },
    { label: '个税（累计已缴）', value: tax.cumTax }
  ];
  const drawRow = (label, value, rx, ry) => {
    ctx.textAlign = 'left';
    ctx.font = `400 24px ${SHARE_FONT}`;
    ctx.fillStyle = '#999';
    const labelW = ctx.measureText(label).width;
    ctx.fillText(label, rx, ry);
    // 金额过长时收窄字号，避免与左侧标签挤在一起
    const maxW = colW - labelW - 16;
    let size = 26;
    for (; size > 18; size -= 2) {
      ctx.font = `600 ${size}px ${SHARE_MONO}`;
      if (ctx.measureText(value).width <= maxW) break;
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ddd';
    ctx.fillText(value, rx + colW, ry);
    ctx.textAlign = 'left';
  };
  leftCol.forEach((r, i) => drawRow(r.label, r.value, x + inner, top + i * rowH));
  rightCol.forEach((r, i) => drawRow(r.label, r.value, x + inner + colW + colGap, top + i * rowH));

  // 底部分隔线 + 合计实发
  const lineY = top + 3 * rowH - 4;
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + inner, lineY);
  ctx.lineTo(x + w - inner, lineY);
  ctx.stroke();

  const totalY = lineY + 56;
  ctx.textAlign = 'left';
  ctx.font = `500 26px ${SHARE_FONT}`;
  ctx.fillStyle = '#ddd';
  ctx.fillText(tax.netLabel || '实发工资', x + inner, totalY);
  ctx.textAlign = 'right';
  ctx.font = `700 34px ${SHARE_MONO}`;
  ctx.fillStyle = '#c8ff00';
  ctx.fillText(tax.net, x + w - inner, totalY);
  ctx.textAlign = 'left';
}

function drawShareCard() {
  const data = getShareData();
  const W = 1080, pad = 72;
  const accent = '#c8ff00', dim = '#999', faint = '#777';
  const sec = shareSections;
  const isCompare = !!data.isCompare;
  const salaryCardH = 176;
  // 对比口径：上方两行大字，下方两张明细卡与单一口径一致
  const compareRowH = 104;
  const salaryBlockH = isCompare
    ? 92 + 2 * compareRowH + 24 + salaryCardH
    : 182 + salaryCardH;
  const countdownLead = 40;
  const countdownBlockH = countdownLead + 124 + 50 + 66 + 76;
  // 成就墙：已解锁在前，4 列宫格排布，与统计页成就墙的口径一致
  const achieveList = sec.achieve ? buildShareAchievements() : [];
  const achieveTileH = 146;
  const achieveTileGap = 16;
  const achieveRows = Math.max(1, Math.ceil(achieveList.length / 4));
  const achieveBlockH = 78 + achieveRows * achieveTileH + (achieveRows - 1) * achieveTileGap + 28;
  const statCount = [sec.commute, sec.overtime, sec.ledger, sec.life, sec.year].filter(Boolean).length;
  const statGap = 22;
  const statH = statCount >= 5 ? 190 : (statCount === 4 ? 210 : 232);
  // 扣缴明细：税前口径没有扣除项，与统计页一致，不占分享图空间
  const taxOn = sec.tax && !!data.tax;
  const taxBlockH = 344;
  // 模块顺序由分享选项的拖动顺序决定，取消勾选后对应模块不占空间
  const visibleOrder = shareOrder.filter(key => sec[key] && (key !== 'tax' || taxOn));
  const sectionHeight = key => key === 'countdown'
    ? countdownBlockH
    : key === 'salary'
      ? salaryBlockH + 76
      : key === 'tax'
        ? taxBlockH + statGap
        : key === 'achieve'
          ? achieveBlockH + statGap
          : statH + statGap;
  const contentBottom = 300 + visibleOrder.reduce((sum, key) => sum + sectionHeight(key), 0);
  const footerY = Math.max(1736, contentBottom + 30);
  // 页脚右侧放二维码，画布高度按二维码卡片预留
  const qrCardSize = 200;
  const H = Math.max(1920, footerY + qrCardSize + 60);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // 背景与右上角光晕
  ctx.fillStyle = '#0f0f0f';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W - 140, 40, 0, W - 140, 40, 780);
  glow.addColorStop(0, 'rgba(200, 255, 0, .13)');
  glow.addColorStop(1, 'rgba(200, 255, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 品牌与日期
  ctx.font = `800 58px ${SHARE_FONT}`;
  let bx = pad;
  ['千', '薪', '万苦'].forEach((ch, i) => {
    ctx.fillStyle = i === 1 ? accent : '#fff';
    ctx.fillText(ch, bx, 126);
    bx += ctx.measureText(ch).width;
  });
  // 状态徽章固定在右上角，不随模块勾选变化
  const statusText = data.status || '工作中';
  const statusTone = statusText === '工作中'
    ? { color: accent, bg: 'rgba(200, 255, 0, .10)', border: 'rgba(200, 255, 0, .35)' }
    : statusText === '通勤中'
      ? { color: '#4da3ff', bg: 'rgba(77, 163, 255, .10)', border: 'rgba(77, 163, 255, .35)' }
      : { color: '#ff6b6b', bg: 'rgba(255, 107, 107, .10)', border: 'rgba(255, 107, 107, .35)' };
  ctx.font = `600 26px ${SHARE_FONT}`;
  const badgeW = ctx.measureText(statusText).width + 66;
  const badgeX = W - pad - badgeW;
  const badgeY = 84;
  shareRoundRect(ctx, badgeX, badgeY, badgeW, 52, 26);
  ctx.fillStyle = statusTone.bg;
  ctx.fill();
  ctx.strokeStyle = statusTone.border;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = statusTone.color;
  ctx.beginPath();
  ctx.arc(badgeX + 26, badgeY + 26, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#999';
  ctx.fillText(statusText, badgeX + 44, badgeY + 35);

  // 日期排在徽章左侧
  ctx.font = `400 28px ${SHARE_FONT}`;
  ctx.fillStyle = faint;
  ctx.textAlign = 'right';
  ctx.fillText(`${data.date} ${data.weekday}`, badgeX - 16, 120);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, 176);
  ctx.lineTo(W - pad, 176);
  ctx.stroke();

  // 按自定义顺序纵向排布各模块
  let cursor = 300;
  const statW = W - pad * 2;

  const drawCountdownBlock = y => {
    const countdownLabelY = y + countdownLead;
    ctx.font = `400 30px ${SHARE_FONT}`;
    ctx.fillStyle = dim;
    ctx.fillText(data.countdownLabel || '距离今天下班', pad, countdownLabelY);
    ctx.font = `400 28px ${SHARE_FONT}`;
    ctx.fillStyle = faint;
    ctx.textAlign = 'right';
    ctx.fillText(`今日进度 ${Math.round(data.progress)}%`, W - pad, countdownLabelY);
    ctx.textAlign = 'left';

    const countdownY = countdownLabelY + 124;
    const barY = countdownY + 50;
    const rangeY = barY + 66;

    ctx.font = `700 104px ${SHARE_MONO}`;
    ctx.fillStyle = '#fff';
    ctx.fillText(data.countdown || '00:00:00', pad, countdownY);

    // 进度条
    const barH = 14;
    const barW = W - pad * 2;
    shareRoundRect(ctx, pad, barY, barW, barH, barH / 2);
    ctx.fillStyle = '#262626';
    ctx.fill();
    const fillW = barW * (data.progress / 100);
    if (fillW > 0) {
      shareRoundRect(ctx, pad, barY, Math.max(fillW, barH), barH, barH / 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }

    ctx.font = `400 24px ${SHARE_FONT}`;
    ctx.fillStyle = faint;
    ctx.fillText(data.range, pad, rangeY);
    ctx.textAlign = 'right';
    ctx.fillText('每 1 秒都在到账', W - pad, rangeY);
    ctx.textAlign = 'left';
  };

  const drawSalaryBlock = salaryY => {
    ctx.font = `400 32px ${SHARE_FONT}`;
    ctx.fillStyle = dim;
    ctx.fillText('今日已赚', pad, salaryY + 40);
    if (!isCompare) {
      const labelW = ctx.measureText('今日已赚').width;
      // 单一口径下不区分对照色，徽章统一用荧光绿
      drawShareTaxTag(ctx, pad + labelW + 16, salaryY + 10, data.taxTag);
    }

    const cardGap = 24;
    const cardW = (W - pad * 2 - cardGap) / 2;

    if (isCompare) {
      // 上方两行大字：税前绿色、税后紫色
      [
        { tag: '税前', color: accent, value: data.preTaxEarned },
        { tag: '税后', color: '#a78bfa', value: data.earned }
      ].forEach((row, i) => {
        const top = salaryY + 92 + i * compareRowH;
        const tagW = drawShareTaxTag(ctx, pad, top + 34, row.tag, row.tag === '税后' ? 'violet' : 'green');
        const value = row.value || '¥0.00';
        const maxW = W - pad * 2 - tagW - 20;
        let size = 84;
        for (; size > 48; size -= 4) {
          ctx.font = `800 ${size}px ${SHARE_MONO}`;
          if (ctx.measureText(value).width <= maxW) break;
        }
        ctx.fillStyle = row.color;
        ctx.fillText(value, pad + tagW + 20, top + 84);
      });

      // 下方两张明细卡与单一口径一致，卡片内分税前 / 税后两行
      const cardsTop = salaryY + 92 + 2 * compareRowH + 24;
      drawShareCompareCard(ctx, pad, cardsTop, cardW, salaryCardH, '本月已赚', data.preTaxMonth, data.monthEarned);
      drawShareCompareCard(ctx, pad + cardW + cardGap, cardsTop, cardW, salaryCardH, '时薪', data.preTaxHourly, data.hourly);
    } else {
      // 单一口径：今日已赚大字 + 本月已赚 / 时薪两张卡
      const value = (data.earned || '¥0.00').replace('¥', '');
      let heroSize = 128;
      for (; heroSize > 64; heroSize -= 4) {
        ctx.font = `800 ${heroSize}px ${SHARE_MONO}`;
        if (ctx.measureText(value).width <= W - pad * 2 - 52) break;
      }
      ctx.font = `600 54px ${SHARE_FONT}`;
      ctx.fillStyle = accent;
      ctx.fillText('¥', pad, salaryY + 150);
      ctx.font = `800 ${heroSize}px ${SHARE_MONO}`;
      ctx.fillText(value, pad + 52, salaryY + 150);

      const cardsTop = salaryY + 182;
      drawShareSalaryCard(ctx, pad, cardsTop, cardW, salaryCardH, {
        tone: 'net', tag: data.taxTag, label: '本月已赚', value: data.monthEarned || '¥0.00', sub: data.monthDays
      });
      drawShareSalaryCard(ctx, pad + cardW + cardGap, cardsTop, cardW, salaryCardH, {
        tone: 'net', tag: data.taxTag, label: '时薪', value: data.hourly, valueColor: accent
      });
    }
  };

  const hoursText = h => (h > 0 ? formatHours(h) : '0 小时');
  const commuteNote = data.commuteTotal <= 0
    ? '未设置通勤'
    : (data.commuteInHourly ? '已计入时薪' : '未计入时薪');
  const isLeave = data.overtimeSettle === 'leave';
  const lifeOn = data.lifeHas;
  const statCards = {
    commute: {
      title: '通勤', badge: commuteNote, cols: [
        { label: '去程', value: fmtDurationMinutes(data.commuteBefore), sub: '上班路上' },
        { label: '返程', value: fmtDurationMinutes(data.commuteAfter), sub: '下班路上' },
        { label: '每日通勤', value: fmtDurationMinutes(data.commuteTotal), sub: data.commuteMode, color: '#fff' }
      ]
    },
    overtime: {
      title: '加班', badge: isLeave ? '调休' : data.taxTag, cols: isLeave ? [
        { label: '换得调休', value: hoursText(data.leaveEarned), sub: '加班累计时长' },
        { label: '已休', value: hoursText(data.leaveUsed), sub: '请假页调休记录' },
        { label: '剩余调休', value: hoursText(data.leaveEarned - data.leaveUsed), sub: '换得 - 已休', color: '#fff' }
      ] : [
        { label: '今日加班费', value: data.otTodayMoney, sub: hoursText(data.otTodayHours) },
        { label: '本月加班费', value: data.otMonthMoney, sub: hoursText(data.otMonthHours) },
        { label: '累计加班', value: hoursText(data.otAllHours), sub: `${data.otCount} 条记录`, color: '#fff' }
      ]
    },
    ledger: {
      title: '记账', badge: `覆盖 ${data.ledgerDays} 天`, cols: [
        { label: '本月支出', value: data.spendMonth, sub: `日均 ${data.spendAvg}` },
        { label: '折算工作日', value: data.spendWork, sub: data.spendWork === '—' ? '未设置时薪' : '按时薪折算', color: '#fff' },
        { label: '今日支出', value: data.spendToday, sub: `本月 ${data.ledgerCount} 笔` }
      ]
    },
    life: {
      title: '生命消耗',
      badge: data.taxTag,
      note: lifeOn
        ? `累计 ${data.lifeHours.toLocaleString()} 小时${data.lifeJobs > 1 ? ` · ${data.lifeJobs} 段工作` : ''}`
        : '未设置入职日期',
      cols: [
        { label: '入职天数', value: (lifeOn ? data.lifeTenure : 0) + ' 天' },
        { label: '打工天数', value: (lifeOn ? data.lifeWorkDays : 0) + ' 天' },
        { label: '折合生命', value: (lifeOn ? data.lifeDays.toFixed(1) : '0') + ' 天' },
        { label: '已换工资', value: lifeOn ? fmtMoneyCompact(data.lifeEarned) : '¥0', color: '#fff' }
      ]
    },
    year: {
      title: '年度概览', badge: data.taxTag, note: data.yearDays, cols: [
        { label: '年度已赚', value: data.yearEarned || '¥0.00' },
        { label: '年度进度', value: data.yearProgress || '0%' },
        { label: '剩余预计', value: data.yearRemain || '¥0.00' },
        { label: '年度消费', value: data.yearSpend || '¥0.00', color: '#fff' }
      ]
    }
  };

  // 成就墙：标题 + 已解锁进度 + 4 列宫格（已解锁在前）
  const achieveUnlocked = achieveList.filter(a => a.done).length;
  const drawAchievementsBlock = y => {
    shareRoundRect(ctx, pad, y, statW, achieveBlockH, 24);
    ctx.fillStyle = '#171717';
    ctx.fill();
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = `600 28px ${SHARE_FONT}`;
    ctx.fillStyle = '#ddd';
    ctx.fillText('成就墙', pad + 32, y + 52);
    ctx.textAlign = 'right';
    ctx.font = `400 22px ${SHARE_FONT}`;
    ctx.fillStyle = '#777';
    ctx.fillText(`已解锁 ${achieveUnlocked} / ${achieveList.length}`, pad + statW - 32, y + 52);

    const inner = 32;
    const tileW = (statW - inner * 2 - achieveTileGap * 3) / 4;
    const top = y + 72;
    achieveList.forEach((a, i) => {
      const tx = pad + inner + (i % 4) * (tileW + achieveTileGap);
      const ty = top + Math.floor(i / 4) * (achieveTileH + achieveTileGap);
      const cx = tx + tileW / 2;
      shareRoundRect(ctx, tx, ty, tileW, achieveTileH, 18);
      // 点亮：荧光绿描边 + 更亮的底；未点亮：深底暗描边，整体压暗
      ctx.fillStyle = a.done ? 'rgba(200, 255, 0, .13)' : '#101010';
      ctx.fill();
      ctx.strokeStyle = a.done ? 'rgba(200, 255, 0, .55)' : '#242424';
      ctx.lineWidth = a.done ? 2.5 : 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.globalAlpha = a.done ? 1 : .25;
      ctx.font = `34px ${SHARE_FONT}`;
      ctx.fillStyle = '#fff';
      ctx.fillText(a.icon, cx, ty + 52);
      ctx.globalAlpha = 1;

      // 名称过长时逐字收窄，避免溢出格子
      ctx.font = `600 22px ${SHARE_FONT}`;
      ctx.fillStyle = a.done ? '#fff' : '#6f6f6f';
      let name = a.title;
      while (name.length > 1 && ctx.measureText(name).width > tileW - 18) name = name.slice(0, -1);
      ctx.fillText(name, cx, ty + 96);

      if (a.done) {
        // 点亮状态用荧光绿实心胶囊，和未解锁的灰色小字形成明显对比
        const label = a.level > 0 ? `Lv.${a.level}` : '已解锁';
        ctx.font = `600 18px ${SHARE_FONT}`;
        const pillW = ctx.measureText(label).width + 26;
        const pillH = 28;
        const pillY = ty + 108;
        shareRoundRect(ctx, cx - pillW / 2, pillY, pillW, pillH, pillH / 2);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = '#0f0f0f';
        ctx.fillText(label, cx, pillY + 20);
      } else {
        ctx.font = `400 18px ${SHARE_FONT}`;
        ctx.fillStyle = '#4a4a4a';
        ctx.fillText('未解锁', cx, ty + 126);
      }
    });
    ctx.textAlign = 'left';
  };

  visibleOrder.forEach(key => {
    if (key === 'countdown') {
      drawCountdownBlock(cursor);
    } else if (key === 'salary') {
      drawSalaryBlock(cursor);
    } else if (key === 'achieve') {
      drawAchievementsBlock(cursor);
    } else if (key === 'tax') {
      drawShareTaxCard(ctx, pad, cursor, statW, taxBlockH, data.tax);
    } else if (statCards[key]) {
      drawShareStatCard(ctx, pad, cursor, statW, statH, statCards[key].title, statCards[key].note, statCards[key].cols, statCards[key].badge);
    }
    cursor += sectionHeight(key);
  });

  // 页脚
  ctx.strokeStyle = '#222';
  ctx.beginPath();
  ctx.moveTo(pad, footerY);
  ctx.lineTo(W - pad, footerY);
  ctx.stroke();

  ctx.font = `500 26px ${SHARE_FONT}`;
  ctx.fillStyle = faint;
  ctx.fillText('千薪万苦 · 把薪水变成看得见的时间', pad, footerY + 54);

  ctx.font = `400 22px ${SHARE_FONT}`;
  ctx.fillStyle = '#555';
  ctx.fillText('数据仅保存在本地，不上传任何服务器', pad, footerY + 102);

  // 右侧网站二维码：白底卡片 + 左侧访问说明
  const qrX = W - pad - qrCardSize;
  const qrY = footerY + 30;
  drawShareQr(ctx, qrX, qrY, qrCardSize);
  ctx.textAlign = 'right';
  ctx.font = `600 28px ${SHARE_FONT}`;
  ctx.fillStyle = '#ddd';
  ctx.fillText('扫码访问网站', qrX - 24, qrY + 84);
  ctx.font = `400 24px ${SHARE_FONT}`;
  ctx.fillStyle = '#9bc200';
  ctx.fillText(SHARE_SITE_URL.replace(/^https?:\/\//, ''), qrX - 24, qrY + 124);
  ctx.textAlign = 'left';

  return canvas;
}

function generateShareCardBlob() {
  const canvas = drawShareCard();
  return new Promise(resolve => {
    if (canvas.toBlob) {
      canvas.toBlob(blob => resolve(blob), 'image/png');
      return;
    }
    // 老浏览器兜底：dataURL 转 Blob
    try {
      const bin = atob(canvas.toDataURL('image/png').split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      resolve(new Blob([bytes], { type: 'image/png' }));
    } catch (e) {
      resolve(null);
    }
  });
}

// 重新生成预览图：勾选变化后调用
async function refreshSharePreview() {
  const token = ++shareRenderToken;
  const blob = await generateShareCardBlob();
  // 生成期间勾选又变了，丢弃这次旧结果
  if (token !== shareRenderToken) return;
  if (!blob) {
    showToast('分享图生成失败');
    return;
  }
  shareCardBlob = blob;
  if (shareCardUrl) URL.revokeObjectURL(shareCardUrl);
  shareCardUrl = URL.createObjectURL(blob);
  document.getElementById('sharePreviewImg').src = shareCardUrl;

  let canShare = false;
  try {
    const file = new File([blob], shareCardName(), { type: 'image/png' });
    canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  } catch (e) {
    canShare = false;
  }
  document.getElementById('shareNativeBtn').style.display = canShare ? '' : 'none';
}

// 同步勾选按钮的选中态，并按自定义顺序排列
function syncShareOptions() {
  const wrap = document.getElementById('shareOptions');
  if (wrap) {
    shareOrder.forEach(key => {
      const btn = wrap.querySelector(`.share-option[data-section="${key}"]`);
      if (btn) wrap.appendChild(btn);
    });
  }
  document.querySelectorAll('#shareOptions .share-option').forEach(btn => {
    btn.classList.toggle('active', !!shareSections[btn.dataset.section]);
  });
}

// 分享选项：按住拖动（触摸需长按或明显移动）调整模块顺序，松手后保存并重新生成预览
function initShareOptionDrag() {
  const wrap = document.getElementById('shareOptions');
  if (!wrap) return;
  let pressTimer = null;
  let dragEl = null;
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let pointerId = null;
  let baseRect = null;

  const clearPress = () => {
    if (pressTimer) clearTimeout(pressTimer);
    pressTimer = null;
  };

  // 让被拖动的选项跟随指针：以「起始位置 + 指针位移」为目标，抵消换位带来的布局偏移
  const moveDragEl = (x, y) => {
    if (!dragEl || !baseRect) return;
    const targetLeft = baseRect.left + (x - startX);
    const targetTop = baseRect.top + (y - startY);
    dragEl.style.transform = 'none';
    const layout = dragEl.getBoundingClientRect();
    const dx = targetLeft - layout.left;
    const dy = targetTop - layout.top;
    dragEl.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
  };

  // 插入到目标位置，并用 FLIP 让其余选项平滑让位
  const reorderTo = (target, x) => {
    const others = Array.from(wrap.querySelectorAll('.share-option')).filter(el => el !== dragEl);
    others.forEach(el => {
      el.style.transition = 'none';
      el.style.transform = '';
    });
    const before = others.map(el => el.getBoundingClientRect());

    const rect = target.getBoundingClientRect();
    const after = x > rect.left + rect.width / 2;
    wrap.insertBefore(dragEl, after ? target.nextSibling : target);

    others.forEach((el, i) => {
      const a = before[i];
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
        el.style.transition = '';
        return;
      }
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      void el.offsetWidth;
      el.style.transition = 'transform .16s ease';
      el.style.transform = '';
      el.addEventListener('transitionend', () => { el.style.transition = ''; }, { once: true });
    });
    moved = true;
  };

  // 进入拖动状态：元素浮起，并捕获指针，保证拖出选项区域也能收到移动事件
  const beginDrag = () => {
    if (!dragEl || dragging) return;
    dragging = true;
    baseRect = dragEl.getBoundingClientRect();
    dragEl.style.transition = 'none';
    dragEl.classList.add('dragging');
    wrap.classList.add('reordering');
    if (navigator.vibrate) navigator.vibrate(8);
    if (pointerId !== null) {
      try { dragEl.setPointerCapture(pointerId); } catch (e) { /* 忽略不支持的情况 */ }
    }
  };

  wrap.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.share-option');
    if (!btn || (e.pointerType === 'mouse' && e.button !== 0)) return;
    dragEl = btn;
    pointerId = e.pointerId;
    dragging = false;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    clearPress();
    // 鼠标按住即可拖动；触摸长按或移动超过阈值后进入排序，避免误触
    if (e.pointerType === 'mouse') beginDrag();
    else pressTimer = setTimeout(beginDrag, 260);
  });

  wrap.addEventListener('pointermove', e => {
    if (!dragEl) return;
    if (!dragging) {
      // 长按生效前移动超过阈值，直接进入拖动而不是取消
      if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
        clearPress();
        beginDrag();
      }
      if (!dragging) return;
    }
    e.preventDefault();
    // 被拖动的选项浮在指针下，取指针位置下方最靠前的其他选项作为落点
    const stack = document.elementsFromPoint(e.clientX, e.clientY);
    let target = null;
    for (const node of stack) {
      const chip = node.closest ? node.closest('.share-option') : null;
      if (chip && chip !== dragEl && wrap.contains(chip)) { target = chip; break; }
    }
    if (target) reorderTo(target, e.clientX);
    moveDragEl(e.clientX, e.clientY);
  }, { passive: false });

  const finish = () => {
    clearPress();
    if (dragEl && dragging) {
      const el = dragEl;
      el.classList.remove('dragging');
      wrap.classList.remove('reordering');
      // 松手后平滑落回最终位置
      el.style.transition = 'transform .18s ease';
      el.style.transform = '';
      setTimeout(() => {
        el.style.transition = '';
        el.style.transform = '';
      }, 200);
      shareOrder = Array.from(wrap.querySelectorAll('.share-option')).map(b => b.dataset.section);
      saveShareOrder();
      if (moved) {
        // 拖动结束后拦截紧随其后的 click，避免误切换勾选
        el.dataset.skipClick = '1';
        setTimeout(() => { delete el.dataset.skipClick; }, 500);
        refreshSharePreview();
      }
    }
    dragging = false;
    dragEl = null;
    pointerId = null;
    baseRect = null;
  };
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
  wrap.addEventListener('pointerleave', () => { if (!dragging) clearPress(); });
  wrap.addEventListener('contextmenu', e => { if (dragging) e.preventDefault(); });

  // 拖动结束后拦截这次 click，避免误切换勾选
  wrap.addEventListener('click', e => {
    const btn = e.target.closest('.share-option');
    if (btn && btn.dataset.skipClick) {
      delete btn.dataset.skipClick;
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
}

// 勾选 / 取消分享模块；至少保留一个模块，避免生成空图
function toggleShareSection(section) {
  if (!(section in shareSections)) return;
  const activeCount = Object.values(shareSections).filter(Boolean).length;
  if (shareSections[section] && activeCount <= 1) {
    showToast('至少保留一个分享模块');
    return;
  }
  shareSections[section] = !shareSections[section];
  syncShareOptions();
  refreshSharePreview();
}

async function openShareModal() {
  shareCardBlob = null;
  document.getElementById('shareModal').classList.add('show');
  syncShareOptions();
  await refreshSharePreview();
}

function closeShareModal() {
  shareRenderToken++; // 取消尚未完成的预览图生成
  closeShareImageViewer();
  const modal = document.getElementById('shareModal');
  if (modal) modal.classList.remove('show');
  const img = document.getElementById('sharePreviewImg');
  if (img) img.removeAttribute('src');
  shareCardBlob = null;
  if (shareCardUrl) {
    URL.revokeObjectURL(shareCardUrl);
    shareCardUrl = '';
  }
}

// ============ 分享图放大预览 ============
// scale 为相对「适应屏幕」的倍数，x / y 为图像中心相对预览区中心的偏移
const shareViewerState = { scale: 1, x: 0, y: 0 };
const SHARE_VIEWER_MIN = 1;
const SHARE_VIEWER_MAX = 6;
const shareViewerPointers = new Map();
let shareViewerDrag = null;   // 单指 / 鼠标拖动起点
let shareViewerPinch = null;  // 双指缩放起始状态
let shareViewerLastTap = 0;   // 双击 / 双触判定
let shareViewerMoved = false; // 拖动后不再触发「点空白关闭」

function shareViewerIsOpen() {
  const el = document.getElementById('shareImageViewer');
  return !!(el && el.classList.contains('show'));
}

function applyShareViewerTransform() {
  const img = document.getElementById('shareViewerImg');
  if (!img) return;
  const s = shareViewerState;
  img.style.transform = `translate(${s.x}px, ${s.y}px) scale(${s.scale})`;
  img.classList.toggle('zoomed', s.scale > 1.001);
  const label = document.getElementById('shareViewerZoomLabel');
  if (label) label.textContent = s.scale > 1.001 ? Math.round(s.scale * 100) + '%' : '适应';
}

// 放大后限制平移范围，避免把图片拖出屏幕
function clampShareViewerPan() {
  const img = document.getElementById('shareViewerImg');
  const stage = document.getElementById('shareViewerStage');
  if (!img || !stage) return;
  const s = shareViewerState;
  const maxX = Math.max(0, (img.clientWidth * s.scale - stage.clientWidth) / 2);
  const maxY = Math.max(0, (img.clientHeight * s.scale - stage.clientHeight) / 2);
  s.x = Math.min(maxX, Math.max(-maxX, s.x));
  s.y = Math.min(maxY, Math.max(-maxY, s.y));
}

// 以指定屏幕坐标为锚点缩放
function zoomShareViewerAt(nextScale, clientX, clientY) {
  const stage = document.getElementById('shareViewerStage');
  if (!stage) return;
  const s = shareViewerState;
  const rect = stage.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const anchorX = clientX == null ? cx : clientX;
  const anchorY = clientY == null ? cy : clientY;
  const target = Math.min(SHARE_VIEWER_MAX, Math.max(SHARE_VIEWER_MIN, nextScale));

  // 让锚点下的图像位置保持不动
  const ux = (anchorX - cx - s.x) / s.scale;
  const uy = (anchorY - cy - s.y) / s.scale;
  s.scale = target;
  s.x = (anchorX - cx) - ux * target;
  s.y = (anchorY - cy) - uy * target;
  if (target <= 1.001) {
    s.scale = 1;
    s.x = 0;
    s.y = 0;
  } else {
    clampShareViewerPan();
  }
  applyShareViewerTransform();
}

function zoomShareImageViewer(dir) {
  if (!shareViewerIsOpen()) return;
  zoomShareViewerAt(dir > 0 ? shareViewerState.scale * 1.5 : shareViewerState.scale / 1.5);
}

function resetShareImageViewer() {
  shareViewerState.scale = 1;
  shareViewerState.x = 0;
  shareViewerState.y = 0;
  applyShareViewerTransform();
}

function openShareImageViewer() {
  if (!shareCardUrl) return;
  const overlay = document.getElementById('shareImageViewer');
  const img = document.getElementById('shareViewerImg');
  if (!overlay || !img) return;
  img.src = shareCardUrl;
  resetShareImageViewer();
  overlay.classList.add('show');
}

function closeShareImageViewer() {
  const overlay = document.getElementById('shareImageViewer');
  if (overlay) overlay.classList.remove('show');
  const img = document.getElementById('shareViewerImg');
  if (img) img.removeAttribute('src');
  shareViewerPointers.clear();
  shareViewerDrag = null;
  shareViewerPinch = null;
  shareViewerMoved = false;
  shareViewerLastTap = 0;
}

function initShareImageViewer() {
  const stage = document.getElementById('shareViewerStage');
  const img = document.getElementById('shareViewerImg');
  if (!stage || !img) return;

  const pointers = () => Array.from(shareViewerPointers.values());
  const stageCenter = () => {
    const r = stage.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  stage.addEventListener('pointerdown', e => {
    if (!shareViewerIsOpen()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    shareViewerPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    shareViewerMoved = false;

    if (shareViewerPointers.size === 1) {
      shareViewerDrag = { x: e.clientX, y: e.clientY, ox: shareViewerState.x, oy: shareViewerState.y };
      shareViewerPinch = null;
    } else if (shareViewerPointers.size === 2) {
      const [a, b] = pointers();
      shareViewerPinch = {
        dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        scale: shareViewerState.scale,
        x: shareViewerState.x,
        y: shareViewerState.y
      };
      shareViewerDrag = null;
    }
  });

  stage.addEventListener('pointermove', e => {
    if (!shareViewerPointers.has(e.pointerId)) return;
    shareViewerPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 单指 / 鼠标：放大后拖动查看
    if (shareViewerPointers.size === 1 && shareViewerDrag) {
      const dx = e.clientX - shareViewerDrag.x;
      const dy = e.clientY - shareViewerDrag.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) shareViewerMoved = true;
      if (shareViewerState.scale > 1.001) {
        shareViewerState.x = shareViewerDrag.ox + dx;
        shareViewerState.y = shareViewerDrag.oy + dy;
        clampShareViewerPan();
        applyShareViewerTransform();
      }
      return;
    }

    // 双指：按两指间距缩放，并跟随中点平移
    if (shareViewerPointers.size === 2 && shareViewerPinch) {
      const [a, b] = pointers();
      const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      const cx = (a.x + b.x) / 2;
      const cy = (a.y + b.y) / 2;
      const start = shareViewerPinch;
      const target = Math.min(SHARE_VIEWER_MAX, Math.max(SHARE_VIEWER_MIN, start.scale * (dist / start.dist)));
      const center = stageCenter();
      const ux = (start.cx - center.x - start.x) / start.scale;
      const uy = (start.cy - center.y - start.y) / start.scale;
      shareViewerState.scale = target;
      shareViewerState.x = (cx - center.x) - ux * target;
      shareViewerState.y = (cy - center.y) - uy * target;
      shareViewerMoved = true;
      if (target <= 1.001) {
        shareViewerState.scale = 1;
        shareViewerState.x = 0;
        shareViewerState.y = 0;
      } else {
        clampShareViewerPan();
      }
      applyShareViewerTransform();
    }
  });

  const endPointer = e => {
    if (!shareViewerPointers.has(e.pointerId)) return;
    shareViewerPointers.delete(e.pointerId);
    if (shareViewerPointers.size < 2) shareViewerPinch = null;
    if (shareViewerPointers.size === 0) {
      shareViewerDrag = null;
    } else if (shareViewerPointers.size === 1) {
      // 双指松掉一根后，剩下那根手指继续拖动
      const [p] = pointers();
      shareViewerDrag = { x: p.x, y: p.y, ox: shareViewerState.x, oy: shareViewerState.y };
    }

    // 双击 / 双触在「适应」与 2.5 倍之间切换
    const now = Date.now();
    if (!shareViewerMoved && now - shareViewerLastTap < 300) {
      zoomShareViewerAt(shareViewerState.scale > 1.001 ? 1 : 2.5, e.clientX, e.clientY);
      shareViewerLastTap = 0;
    } else {
      shareViewerLastTap = shareViewerMoved ? 0 : now;
    }
  };
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', e => {
    shareViewerPointers.delete(e.pointerId);
    if (shareViewerPointers.size < 2) shareViewerPinch = null;
    if (shareViewerPointers.size === 0) {
      shareViewerDrag = null;
    } else if (shareViewerPointers.size === 1) {
      const [p] = pointers();
      shareViewerDrag = { x: p.x, y: p.y, ox: shareViewerState.x, oy: shareViewerState.y };
    }
  });

  // 桌面端滚轮缩放
  stage.addEventListener('wheel', e => {
    if (!shareViewerIsOpen()) return;
    e.preventDefault();
    zoomShareViewerAt(shareViewerState.scale * Math.pow(1.0015, -e.deltaY), e.clientX, e.clientY);
  }, { passive: false });

  // 点击图片以外的空白区域关闭
  stage.addEventListener('click', e => {
    if (shareViewerMoved) {
      shareViewerMoved = false;
      return;
    }
    if (e.target !== img) closeShareImageViewer();
  });
}


async function shareNativeCard() {
  if (!shareCardBlob) return;
  try {
    const file = new File([shareCardBlob], shareCardName(), { type: 'image/png' });
    await navigator.share({
      files: [file],
      title: '千薪万苦 · 今日战绩',
      text: '看看我今天这一秒赚了多少'
    });
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    showToast('分享未完成，请稍后重试');
  }
}

// ============ 统计页分类 ============
// 统计卡片按「看一看 / 算一算」分组展示；新增卡片时只需放进对应 panel，
// 需要新增分类时在 #statsTabs 里补一个 .stats-tab 即可。
let statsTab = 'data';

function selectStatsTab(cat) {
  statsTab = cat;
  document.querySelectorAll('#statsTabs .stats-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === cat);
  });
  document.querySelectorAll('.stats-panel').forEach(panel => {
    panel.classList.toggle('active', panel.dataset.cat === cat);
  });
  updateStats();
}

// ============ 页面导航 ============
function switchScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navItem = document.querySelector(`.nav-item[data-screen="${name}"]`);
  if (navItem) navItem.classList.add('active');

  if (name === 'timer') updateTimer();
  if (name === 'ledger') renderLedger();
  if (name === 'stats') updateStats();
  if (name === 'overtime') {
    renderOvertime();
    updateOvertimePreview();
  }
  if (name === 'leave') renderLeave();
  if (name === 'settings') {
    fillSettingsForm();
  }
}

// ============ 轻提示 ============
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

// ============ 统一确认弹窗 ============
// 替代浏览器原生 confirm / alert，保持与应用一致的深色样式
let confirmResolver = null;

function showConfirm(message, options) {
  const opts = Object.assign({ title: '提示', okText: '确定', cancelText: '取消', alertOnly: false }, options || {});
  const overlay = document.getElementById('confirmModal');
  if (!overlay) return Promise.resolve(false);
  // 已有弹窗未处理时先按取消收尾，避免上一个 Promise 悬挂
  if (confirmResolver) resolveConfirm(false);
  document.getElementById('confirmTitle').textContent = opts.title;
  document.getElementById('confirmMessage').textContent = message;
  document.getElementById('confirmOkBtn').textContent = opts.okText;
  const cancelBtn = document.getElementById('confirmCancelBtn');
  cancelBtn.textContent = opts.cancelText;
  cancelBtn.style.display = opts.alertOnly ? 'none' : '';
  overlay.classList.add('show');
  return new Promise(resolve => { confirmResolver = resolve; });
}

// 只有「知道了」一个按钮的提示，用于替代原生 alert
function showAlert(message, options) {
  return showConfirm(message, Object.assign({ alertOnly: true, okText: '知道了' }, options || {}));
}

function resolveConfirm(ok) {
  const overlay = document.getElementById('confirmModal');
  if (overlay) overlay.classList.remove('show');
  const resolve = confirmResolver;
  confirmResolver = null;
  if (resolve) resolve(!!ok);
}

// ============ 数据备份 ============
function qxwkDataKeys() {
  return Object.keys(localStorage).filter(k => k.startsWith('qianxwk_'));
}

// 汇率与节假日缓存可自动重新获取，不参与导出
function isQxwkCacheKey(key) {
  return key === RATE_CACHE_KEY || key.startsWith(HOLIDAY_CACHE_PREFIX);
}

function qxwkBackupKeys() {
  return qxwkDataKeys().filter(k => !isQxwkCacheKey(k));
}

function exportQxwkData() {
  const data = {};
  qxwkBackupKeys().forEach(k => { data[k] = localStorage.getItem(k); });
  const payload = {
    app: 'qianxwk',
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'qianxwk-backup-' + fmtDateKey(new Date()) + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
  showToast('已导出数据备份');
}

function triggerQxwkImport() {
  const input = document.getElementById('qxwkImportFile');
  if (!input) return;
  input.value = '';
  input.click();
}

function importQxwkData(event) {
  const input = event && event.target;
  const file = input && input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async function () {
    let payload;
    try {
      payload = JSON.parse(reader.result);
    } catch (e) {
      showToast('备份文件不是有效的 JSON');
      return;
    }
    if (!payload || payload.app !== 'qianxwk' || !payload.data || typeof payload.data !== 'object') {
      showToast('备份文件格式不正确');
      return;
    }
    const keys = Object.keys(payload.data).filter(k => k.startsWith('qianxwk_'));
    if (!keys.length) {
      showToast('备份文件中没有可导入的数据');
      return;
    }
    let entries;
    try {
      entries = keys.map(k => {
        const v = payload.data[k];
        if (typeof v === 'string') return [k, v];
        if (v && typeof v === 'object') return [k, JSON.stringify(v)];
        return null;
      }).filter(Boolean);
    } catch (e) {
      showToast('备份文件内容无法读取');
      return;
    }
    if (!entries.length) {
      showToast('备份文件中没有可导入的数据');
      return;
    }
    if (!(await showConfirm('导入备份将覆盖当前本地数据，确定继续吗？', {
      title: '导入备份', okText: '继续导入'
    }))) return;

    const backup = {};
    qxwkDataKeys().forEach(k => { backup[k] = localStorage.getItem(k); });
    try {
      qxwkDataKeys().forEach(k => localStorage.removeItem(k));
      entries.forEach(([k, v]) => localStorage.setItem(k, v));
      await showAlert('导入成功，页面将重新加载。', { title: '导入成功' });
      location.reload();
    } catch (e) {
      try {
        qxwkDataKeys().forEach(k => localStorage.removeItem(k));
        Object.keys(backup).forEach(k => localStorage.setItem(k, backup[k]));
      } catch (e2) { /* 回滚失败时保留原数据尽力恢复 */ }
      showToast('导入失败：' + e.message);
    }
  };
  reader.onerror = function () { showToast('读取备份文件失败'); };
  reader.readAsText(file);
  if (input) input.value = '';
}

// ============ 全量刷新 ============
function updateAll() {
  updateTimer();
  updateStats();
  renderLedger();
}

// 关于页：APP 安装方式弹窗
function openAppInstallModal() {
  const modal = document.getElementById('appInstallModal');
  if (modal) modal.classList.add('show');
}

function closeAppInstallModal() {
  const modal = document.getElementById('appInstallModal');
  if (modal) modal.classList.remove('show');
}

// ============ 自绘下拉框 ============
// 原生 select 展开后的蓝色悬停高亮是系统绘制、CSS 无法覆盖，统一换成自绘菜单
function initCustomSelects() {
  document.querySelectorAll('.field-group select').forEach(enhanceCustomSelect);
}

function enhanceCustomSelect(sel) {
  if (sel.dataset.customSelect === '1') return;
  sel.dataset.customSelect = '1';

  const wrap = document.createElement('div');
  wrap.className = 'custom-select';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'custom-select-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = '<span class="custom-select-label"></span>'
    + '<svg class="custom-select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
    + ' stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'
    + '<polyline points="6 9 12 15 18 9"/></svg>';

  const menu = document.createElement('div');
  menu.className = 'custom-select-menu';
  menu.setAttribute('role', 'listbox');

  // 隐藏原生 select，但保留在 DOM 里作为取值与 onchange 的数据源
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(trigger);
  wrap.appendChild(menu);
  wrap.appendChild(sel);
  sel.classList.add('custom-select-native');

  const close = () => {
    wrap.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  };
  const open = () => {
    renderCustomSelectMenu(sel);
    wrap.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    const active = menu.querySelector('.custom-select-option.active');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: 'nearest' });
  };

  trigger.addEventListener('click', e => {
    e.stopPropagation();
    if (wrap.classList.contains('open')) close();
    else open();
  });

  menu.addEventListener('click', e => {
    const btn = e.target.closest('.custom-select-option');
    if (!btn) return;
    sel.value = btn.dataset.value;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    syncCustomSelect(sel);
    close();
  });

  document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  renderCustomSelectMenu(sel);
}

function renderCustomSelectMenu(sel) {
  const wrap = sel.closest('.custom-select');
  if (!wrap) return;
  const menu = wrap.querySelector('.custom-select-menu');
  menu.innerHTML = '';
  Array.from(sel.options).forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'custom-select-option' + (opt.value === sel.value ? ' active' : '');
    btn.dataset.value = opt.value;
    btn.textContent = opt.textContent;
    btn.setAttribute('role', 'option');
    menu.appendChild(btn);
  });
  syncCustomSelect(sel);
}

// 程序改动 select.value 后，同步触发器文案与选中态
function syncCustomSelect(sel) {
  const wrap = sel && sel.closest ? sel.closest('.custom-select') : null;
  if (!wrap) return;
  const label = wrap.querySelector('.custom-select-label');
  const opt = sel.options[sel.selectedIndex] || sel.options[0];
  if (label) label.textContent = opt ? opt.textContent : '';
  wrap.querySelectorAll('.custom-select-option').forEach(b => {
    b.classList.toggle('active', b.dataset.value === sel.value);
  });
}

// ============ 初始化 ============
// 首次进入（本地还没保存过参数）时直接停在设置页，先把工作参数填了
let isFirstRun = false;
try { isFirstRun = !localStorage.getItem('qianxwk_settings'); } catch (e) { isFirstRun = false; }

load();
populateCurrencySelect();
initCustomSelects();
fillSettingsForm();
renderDevices();
renderMyJobs();
renderAllowance();
initOvertime();
initLeave();
initShareOptionDrag();
initShareImageViewer();
updateAll();
refreshHolidays(); // 异步联网更新节假日，不阻塞首屏渲染
refreshRates();    // 异步联网更新外币汇率，不阻塞首屏渲染
maybePromptCustomWorkday(); // 自定义模式下每月首次打开时弹窗确认

if (isFirstRun) switchScreen('settings');

// 设置页自动保存：输入 / 选择 / 切换即时写入本地，无需保存按钮；
// change 视为输入结束，强制把薪资变化落到调薪记录
['input', 'change', 'click'].forEach(evt => {
  document.getElementById('screen-settings').addEventListener(evt, () => persistSettings(evt === 'change'));
});
// 只有真正编辑过薪资输入框，首次配置才会把薪资固化为初始调薪记录
const salaryField = document.getElementById('monthlySalary');
if (salaryField) salaryField.addEventListener('input', () => { salaryInputTouched = true; });

// 每秒定时刷新：跨天/跨月检查与界面计时更新
setInterval(() => {
  // 跨过零点后自动重新拉取汇率，避免应用长期开着仍沿用昨天的汇率
  const today = fmtDateKey(new Date());
  if (today !== fxDay) { fxDay = today; refreshRates(); }
  // 跨月后重新检查：自定义模式每月自动弹窗一次
  const monthKey = today.slice(0, 7);
  if (monthKey !== fxMonthKey) { fxMonthKey = monthKey; maybePromptCustomWorkday(); }

  const activeScreen = document.querySelector('.screen.active');
  if (activeScreen) {
    const id = activeScreen.id;
    if (id === 'screen-timer') updateTimer();
    if (id === 'screen-stats') {
      updatePaidLeave();
      updateStats();
    }
    // 记账图表收入与计时页一致，每秒实时累计
    if (id === 'screen-ledger') refreshLedgerStatsIncome();
  }
}, 1000);

// 点击遮罩空白处关闭弹窗
document.getElementById('customWorkdayModal').addEventListener('click', function(e) {
  if (e.target === this) closeCustomWorkdayModal();
});
document.getElementById('customMonthModal').addEventListener('click', function(e) {
  if (e.target === this) closeCustomMonthModal();
});
document.getElementById('ledgerModal').addEventListener('click', function(e) {
  if (e.target === this) closeLedgerModal();
});
document.getElementById('ledgerMonthModal').addEventListener('click', function(e) {
  if (e.target === this) closeLedgerMonthModal();
});
document.getElementById('ledgerRecurringModal').addEventListener('click', function(e) {
  if (e.target === this) closeLedgerRecurringModal();
});
document.getElementById('ledgerCityModal').addEventListener('click', function(e) {
  if (e.target === this) closeCityPicker();
});
document.getElementById('jobHistoryModal').addEventListener('click', function(e) {
  if (e.target === this) closeJobHistoryModal();
});
document.getElementById('jobKindModal').addEventListener('click', function(e) {
  if (e.target === this) closeJobKindChooser();
});

document.getElementById('salaryRecordModal').addEventListener('click', function(e) {
  if (e.target === this) closeSalaryRecordModal();
});
document.getElementById('confirmModal').addEventListener('click', function(e) {
  if (e.target === this) resolveConfirm(false);
});
document.getElementById('shareModal').addEventListener('click', function(e) {
  if (e.target === this) closeShareModal();
});
document.getElementById('pickerModal').addEventListener('click', function(e) {
  if (e.target === this) closePicker();
});

// 趋势图：点按任意位置，就近选中对应的日期 / 月份
document.getElementById('ledgerTrendBars').addEventListener('click', function(e) {
  const bars = Array.from(this.querySelectorAll('.ledger-trend-bar'));
  if (!bars.length) return;
  const rect = this.getBoundingClientRect();
  const x = e.clientX - rect.left;
  // 柱子再矮也能点中：按横向中心距离吸附最近的柱子
  let bar = null;
  let minDist = Infinity;
  bars.forEach(item => {
    const r = item.getBoundingClientRect();
    const dist = Math.abs(r.left + r.width / 2 - rect.left - x);
    if (dist < minDist) { minDist = dist; bar = item; }
  });
  if (!bar || !bar.dataset.label) return;
  bars.forEach(item => item.classList.remove('selected'));
  bar.classList.add('selected');
  const val = Number(bar.dataset.value) || 0;
  showTrendTip(bar.dataset.label, '¥' + val.toLocaleString('zh-CN', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  }));
});

// 点击所有带 data-picker 的输入框时，统一打开自定义日期 / 时间选择器
document.addEventListener('click', function(e) {
  const input = e.target && e.target.closest ? e.target.closest('input[data-picker]') : null;
  if (!input) return;
  e.preventDefault();
  openPickerForInput(input);
});
document.addEventListener('keydown', function(e) {
  if ((e.key === 'Enter' || e.key === ' ') && document.activeElement
    && document.activeElement.matches && document.activeElement.matches('input[data-picker]')) {
    e.preventDefault();
    openPickerForInput(document.activeElement);
  }
});

// 禁用移动端手指缩放：viewport 之外再拦掉 iOS 的 gesture 与多指触摸
document.addEventListener('gesturestart', function(e) { e.preventDefault(); });
document.addEventListener('gesturechange', function(e) { e.preventDefault(); });
document.addEventListener('touchmove', function(e) {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

// 快捷键：Esc 关闭所有弹窗并回到计时页
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const confirmOverlay = document.getElementById('confirmModal');
    if (confirmOverlay && confirmOverlay.classList.contains('show')) {
      resolveConfirm(false);
      return;
    }
    if (shareViewerIsOpen()) {
      closeShareImageViewer();
      return;
    }
    const pickerOverlay = document.getElementById('pickerModal');
    if (pickerOverlay && pickerOverlay.classList.contains('show')) {
      closePicker();
      return;
    }
    const salaryOverlay = document.getElementById('salaryRecordModal');
    if (salaryOverlay && salaryOverlay.classList.contains('show')) {
      closeSalaryRecordModal();
      return;
    }
    const kindOverlay = document.getElementById('jobKindModal');
    if (kindOverlay && kindOverlay.classList.contains('show')) {
      closeJobKindChooser();
      return;
    }
    closeCustomWorkdayModal();
    closeLedgerModal();
    closeLedgerMonthModal();
    closeJobHistoryModal();
    closeShareModal();
    switchScreen('timer');
  }
});

// ============ 离线应用：注册后台服务 ============
// 以本地文件方式打开时浏览器不允许注册后台服务，仅在 HTTP(S) 或 localhost 环境启用
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function (err) {
      console.warn('Service Worker 注册失败：', err);
    });
  });
}
