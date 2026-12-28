import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, setDoc, onSnapshot, collection, addDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// FIREBASE INITIALIZATION
// appId is the data path segment (artifacts/{appId}/...). It stays the same so the document layout is unchanged.
const appId = 'tips-tracker-40710';
// Firebase project: rredco-database (moved from tips-tracker-40710; starts empty).
const firebaseConfig = {
    apiKey: "AIzaSyAslKhO_Wn2l1paJkqWj5lhxX_2YSekynk",
    authDomain: "rredco-database.firebaseapp.com",
    projectId: "rredco-database",
    storageBucket: "rredco-database.firebasestorage.app",
    messagingSenderId: "96836268607",
    appId: "1:96836268607:web:5c0639e3b81bb8a49fbe8a",
    measurementId: "G-QD1D5PJ0QP"
};
const fbApp = initializeApp(firebaseConfig);
const db = getFirestore(fbApp);
const auth = getAuth(fbApp);

const { createApp, ref, computed, watch, onMounted, nextTick } = window.Vue;

const createEmptyDailyData = (daysCount) => {
    return Array.from({ length: daysCount }, () => ({ pool: null, hours: {}, driverTips: {} }));
};

const defaultInitialEmployees = [
    { id: 'emp_0338', tempId: '0338', firstName: 'Nicholas', lastName: 'Benjamin', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1759', tempId: '1759', firstName: 'Mackenna', lastName: 'Bradley', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_2197', tempId: '2197', firstName: 'Bryan', lastName: 'Brewer', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_8269', tempId: '8269', firstName: 'Mark', lastName: 'Brown', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1356', tempId: '1356', firstName: 'Flora', lastName: 'Davis', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_5290', tempId: '5290', firstName: 'Michael', lastName: 'Fisk', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_8551', tempId: '8551', firstName: 'Madison', lastName: 'Gama', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1857', tempId: '1857', firstName: 'Jenae', lastName: 'Hall', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_4998', tempId: '4998', firstName: 'Josiah', lastName: 'Hawkins', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_9419', tempId: '9419', firstName: 'Derrick', lastName: 'Hernandez-Wier', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_3605', tempId: '3605', firstName: 'David', lastName: 'Jones', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1351', tempId: '1351', firstName: 'Nicole', lastName: 'Long', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_3958', tempId: '3958', firstName: 'Ashley', lastName: 'Montoya', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_5495', tempId: '5495', firstName: 'Christopher', lastName: 'Morrow', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_0399', tempId: '0399', firstName: 'Michael', lastName: 'Novelo', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_0451', tempId: '0451', firstName: 'Amanda', lastName: 'Petlock', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1442', tempId: '1442', firstName: 'Alissia', lastName: 'Rico', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_7175', tempId: '7175', firstName: 'Christopher', lastName: 'Smith', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_2224', tempId: '2224', firstName: 'Cheyne', lastName: 'Tillemans', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_6039', tempId: '6039', firstName: 'Savannah', lastName: 'Vargas', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_0920', tempId: '0920', firstName: 'Kyle', lastName: 'Walter', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_1718', tempId: '1718', firstName: 'Gavin', lastName: 'Ward', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_6467', tempId: '6467', firstName: 'Hailey', lastName: 'Wilson', isDriver: false, isManager: false, sites: ['Redding'] },
    { id: 'emp_4668', tempId: '4668', firstName: 'Taylor', lastName: 'Bell', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_8746', tempId: '8746', firstName: 'James', lastName: 'Burnett', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_0305', tempId: '0305', firstName: 'Dominic', lastName: 'Costello', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_7497', tempId: '7497', firstName: 'Robert', lastName: 'Ellison', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_3657', tempId: '3657', firstName: 'Victoria', lastName: 'Fletes', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_8201', tempId: '8201', firstName: 'Abigail', lastName: 'Grant', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_7529', tempId: '7529', firstName: 'Tristan', lastName: 'Kellum', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_8367', tempId: '8367', firstName: 'Amber', lastName: 'Molina', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_8786', tempId: '8786', firstName: 'Ashley', lastName: 'Molina', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_3031', tempId: '3031', firstName: 'Lillyan', lastName: 'Mora', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_9902', tempId: '9902', firstName: 'Haley', lastName: 'Noland', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_6369', tempId: '6369', firstName: 'Tyler', lastName: 'Ritter', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_6607', tempId: '6607', firstName: 'Emma', lastName: 'Rosser', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_3813', tempId: '3813', firstName: 'Savannah', lastName: 'Simpson', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_1522', tempId: '1522', firstName: 'Kelsey', lastName: 'Smith', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_7470', tempId: '7470', firstName: 'Kaylie', lastName: 'Thatcher', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_7312', tempId: '7312', firstName: 'Alyssa', lastName: 'Todd', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_3373', tempId: '3373', firstName: 'Shasta', lastName: 'Van Lent', isDriver: false, isManager: false, sites: ['Red Bluff'] },
    { id: 'emp_9055', tempId: '9055', firstName: 'Nicole', lastName: 'Warnecke', isDriver: false, isManager: false, sites: ['Red Bluff'] }
];

const sanitizeEmployees = (empList) => {
    if (!Array.isArray(empList) || empList.length === 0) return defaultInitialEmployees;
    const reddingIds = new Set(['emp_0338', 'emp_1759', 'emp_2197', 'emp_8269', 'emp_1356', 'emp_5290', 'emp_8551', 'emp_1857', 'emp_4998', 'emp_9419', 'emp_3605', 'emp_1351', 'emp_3958', 'emp_5495', 'emp_0399', 'emp_0451', 'emp_1442', 'emp_7175', 'emp_2224', 'emp_6039', 'emp_0920', 'emp_1718', 'emp_6467', '0338', '1759', '2197', '8269', '1356', '5290', '8551', '1857', '4998', '9419', '3605', '1351', '3958', '5495', '0399', '0451', '1442', '7175', '2224', '6039', '0920', '1718', '6467']);
    const redBluffIds = new Set(['emp_4668', 'emp_8746', 'emp_0305', 'emp_7497', 'emp_3657', 'emp_8201', 'emp_7529', 'emp_8367', 'emp_8786', 'emp_3031', 'emp_9902', 'emp_6369', 'emp_6607', 'emp_3813', 'emp_1522', 'emp_7470', 'emp_7312', 'emp_3373', 'emp_9055', '4668', '8746', '0305', '7497', '3657', '8201', '7529', '8367', '8786', '3031', '9902', '6369', '6607', '3813', '1522', '7470', '7312', '3373', '9055']);

    return empList.map(emp => {
        let sites = emp.sites;
        if (!sites || !Array.isArray(sites) || sites.length === 0) {
            const tempIdStr = String(emp.tempId || emp.id || '').trim();
            if (reddingIds.has(emp.id) || reddingIds.has(tempIdStr)) {
                sites = ['Redding'];
            } else if (redBluffIds.has(emp.id) || redBluffIds.has(tempIdStr)) {
                sites = ['Red Bluff'];
            } else {
                sites = ['Red Bluff', 'Redding'];
            }
        }
        return { ...emp, sites };
    });
};

const ensureThirtyOneDays = (dataArray) => {
    let arr = Array.isArray(dataArray) ? [...dataArray] : [];
    arr = arr.map(day => ({
        pool: day?.pool || null,
        hours: day?.hours || {},
        driverTips: day?.driverTips || {}
    }));
    while (arr.length < 31) {
        arr.push({ pool: null, hours: {}, driverTips: {} });
    }
    return arr.slice(0, 31);
};

const roundQuarterTop = (num) => Math.round(num * 4) / 4;
const roundNickelTop = (num) => Math.round(num * 20) / 20;
const roundCentsTop = (num) => Math.round(num * 100) / 100;

// Rebuilds one archived month's totals purely from its daily entries (no totals are typed in by hand).
// Uses the same rules as the live workspace: quarter-dollar daily tips, managers excluded from hours,
// and the variance pool (carry-in plus this month's leftover) paid by hours at nickel rounding.
const rebuildMonthRecord = (daysInput, emps, carryIn) => {
    const days = ensureThirtyOneDays(daysInput);
    const nonMgr = emps.filter(e => !e.isManager);

    const calculatedTips = days.map(day => {
        const pool = parseFloat(day?.pool) || 0;
        let totalHours = 0;
        nonMgr.forEach(emp => { totalHours += parseFloat(day?.hours?.[emp.id]) || 0; });
        const rate = totalHours > 0 ? pool / totalHours : 0;
        let totalDistributed = 0;
        const tips = {};
        emps.forEach(emp => {
            const hrs = parseFloat(day?.hours?.[emp.id]) || 0;
            if (hrs > 0 && !emp.isManager) {
                const t = roundQuarterTop(hrs * rate);
                tips[emp.id] = t;
                totalDistributed += t;
            } else {
                tips[emp.id] = 0;
            }
        });
        return { totalHours, rate, hourlyRate: rate, tips, exactPayouts: tips, roundedPayouts: tips, totalDistributed, variance: pool > 0 ? (pool - totalDistributed) : 0 };
    });

    const totalPool = days.reduce((s, d) => s + (parseFloat(d?.pool) || 0), 0);
    const totalDistributed = calculatedTips.reduce((s, d) => s + d.totalDistributed, 0);
    const variance = roundCentsTop(totalPool - totalDistributed);

    // Variance pool settlement for this month.
    const poolToPay = roundCentsTop((Number(carryIn) || 0) + variance);
    const variancePayouts = {};
    let paid = 0;
    if (poolToPay > 0) {
        const hoursByEmp = {};
        let totalHours = 0;
        nonMgr.forEach(emp => {
            let h = 0;
            days.forEach(d => { h += parseFloat(d?.hours?.[emp.id]) || 0; });
            if (h > 0) { hoursByEmp[emp.id] = h; totalHours += h; }
        });
        if (totalHours > 0) {
            Object.entries(hoursByEmp).forEach(([id, h]) => {
                const share = roundNickelTop(poolToPay * h / totalHours);
                variancePayouts[id] = share;
                paid += share;
            });
        }
    }
    paid = roundCentsTop(paid);
    const carryOut = roundCentsTop(poolToPay - paid);

    const payouts = {};
    const hours = {};
    emps.forEach(emp => {
        let t = 0;
        let h = 0;
        days.forEach((d, i) => {
            t += calculatedTips[i].tips[emp.id] || 0;
            t += parseFloat(d?.driverTips?.[emp.id]) || 0;
            h += parseFloat(d?.hours?.[emp.id]) || 0;
        });
        payouts[emp.id] = roundCentsTop(t + (variancePayouts[emp.id] || 0));
        hours[emp.id] = h;
    });

    return {
        pool: totalPool,
        totalDistributed,
        variance,
        payouts,
        hours,
        varianceSettled: poolToPay,
        variancePaid: paid,
        varianceCarried: carryOut,
        dailyData: days,
        calculatedTips
    };
};

const app = createApp({
    setup() {
        const isDbConnected = ref(false); 
        let unsubscribeSite = null;
        let remoteStateHash = '';

        const activeSite = ref('Red Bluff');
        const numDays = ref(31); 
        const employees = ref([]); // Shared across all sites
        const dailyData = ref(createEmptyDailyData(31));
        const activeTab = ref('master'); 
        const masterDisplayMode = ref('tips'); 
        const multiYearDisplayMode = ref('tips');
        const archivedMonthDisplayMode = ref('tips');
        const selectedArchiveYear = ref(new Date().getFullYear().toString());
        const yearlyArchives = ref({});

        const showEmployeeModal = ref(false);
        const showPermissionsModal = ref(false);
        const showExtensionModal = ref(false);
        const showTimeoutModal = ref(false);
        const selectedArchivedMonthDetail = ref(null);
        
        const showPayrollModal = ref(false);
        const payrollStartDate = ref('');
        const payrollEndDate = ref('');

        const showImportModal = ref(false);
        const isDraggingExcel = ref(false);
        const isDraggingOCR = ref(false);
        const isProcessingOCR = ref(false);
        const ocrStatus = ref('');
        const ocrProgress = ref(0);
        const pastedRawText = ref('');

        const newEmp = ref({ first: '', last: '', tempId: '', isDriver: false, isManager: false, siteRB: true, siteRD: true });
        
        const isFullTimeId = (id) => {
            if (!id) return false;
            return /^\d{3,}$/.test(String(id).trim());
        };

        const formatFirstName = (emp) => {
            if (emp.tempId) {
                const idStr = String(emp.tempId).trim();
                if (isFullTimeId(idStr)) return emp.firstName + ' (' + idStr + ')';
                const prefix = activeSite.value === 'Redding' ? 'E11-T' : 'E12-T';
                return emp.firstName + ' (' + prefix + idStr + ')';
            }
            return emp.firstName;
        };

        const refreshIcons = () => {
            nextTick(() => {
                if (window.lucide) window.lucide.createIcons();
            });
        };
        
        const extensions = ref([]);
        
        const activeExtension = ref(null);
        const activeExtensionIframe = ref(null);
        const newExtension = ref({ name: '', html: '' });
        const isDraggingFile = ref(false);
        const editingExtension = ref(null);
        
        const currentPayPeriod = ref(new Date().toISOString().slice(0, 7));
        const formattedPayPeriod = computed(() => {
            if (!currentPayPeriod.value) return '';
            const [year, month] = currentPayPeriod.value.split('-');
            const date = new Date(year, month - 1);
            return date.toLocaleString('default', { month: 'long', year: 'numeric' });
        });

        const handlePeriodChange = (event) => {
            const newPeriod = currentPayPeriod.value;
            if (!newPeriod) return;

            const [newYear, newMonthStr] = newPeriod.split('-');
            const newMonthIdx = parseInt(newMonthStr, 10);

            if (yearlyArchives.value[newYear] && yearlyArchives.value[newYear][newMonthIdx]) {
                showAlert(`Data for ${formattedPayPeriod.value} has already been archived. To view or export it, please open the 'Multi-Year Ledger' tab.\n\nThe main workspace is intended only for your current, active pay period.`);
            } 
            else {
                showConfirm(`You changed the active date to ${formattedPayPeriod.value}.\n\nWould you like to clear the workspace to start a fresh month? The month you are leaving will be archived first.\n\n(Click Cancel if you are just fixing a typo in the date.)`, () => {
                    requireDevPin(`Clear Workspace for ${formattedPayPeriod.value}`, () => {
                        const archiveResult = archivePreviousMonth();
                        dailyData.value = createEmptyDailyData(numDays.value);
                        logAction("Started New Month", `DEV PIN authorized clearing workspace to begin ${formattedPayPeriod.value}.` + (archiveResult === 'archived' ? ` ${previousPayPeriod.value} was archived first.` : ''));
                        saveState();
                    });
                });
            }
            
            logAction('Changed Pay Period', 'Set period label to ' + formattedPayPeriod.value);
        };

        const ROLE_TIERS = {
            'DEV': 50,
            'ADMIN': 40,
            'MANAGER': 30,
            'SUPERVISOR': 20,
            'TEAM SHIFT LEAD': 10
        };

        const newUserAuth = ref({ name: '', pin: '', accessRB: true, accessRD: false, role: 'TEAM SHIFT LEAD' });
        const editingPin = ref(null);

        const currentUserData = ref(null);
        const loggedInUser = computed(() => currentUserData.value ? currentUserData.value.name : null);
        const currentUserAccess = computed(() => currentUserData.value ? currentUserData.value.access : []);
        const isManagerUnlocked = computed(() => currentUserData.value !== null);
        
        const currentUserRoleLevel = computed(() => {
            if (!currentUserData.value) return 0;
            return ROLE_TIERS[currentUserData.value.role] || 0;
        });

        const isDevUser = computed(() => currentUserRoleLevel.value === ROLE_TIERS['DEV']);
        const hasPermissionAccess = computed(() => currentUserRoleLevel.value >= ROLE_TIERS['MANAGER']); 
        const hasRoleAccess = computed(() => currentUserRoleLevel.value >= ROLE_TIERS['ADMIN']);

        const availableRolesToAssign = computed(() => {
            return Object.entries(ROLE_TIERS)
                .filter(([r, lvl]) => lvl < currentUserRoleLevel.value)
                .sort((a, b) => b[1] - a[1]) 
                .map(([r, lvl]) => r);
        });

        const getRoleBadgeClass = (role) => {
            switch(role) {
                case 'DEV': return 'bg-purple-100 text-purple-700 border border-purple-200';
                case 'ADMIN': return 'bg-red-100 text-red-700 border border-red-200';
                case 'MANAGER': return 'bg-amber-100 text-amber-700 border border-amber-200';
                case 'SUPERVISOR': return 'bg-blue-100 text-blue-700 border border-blue-200';
                case 'TEAM SHIFT LEAD': return 'bg-gray-100 text-gray-700 border border-gray-200';
                default: return 'bg-gray-100 text-gray-700 border border-gray-200';
            }
        };

        const pinInput = ref('');
        const setup2FA = ref({ isOpen: false, pin1: '', pin2: '' });
        const verify2FA = ref({ isOpen: false, personalPinInput: '' });
        const pending2FAUserPin = ref('');
        const pending2FAUserName = computed(() => {
            if (!pending2FAUserPin.value || !systemUsers.value[pending2FAUserPin.value]) return '';
            return systemUsers.value[pending2FAUserPin.value].name;
        });
        
        const defaultSystemUsers = {
            '4095': { name: 'Lenay A.', access: ['Red Bluff', 'Redding'], role: 'MANAGER', personalPin: null },
            '7444': { name: 'Tricia Kaplanis', access: ['Red Bluff', 'Redding'], role: 'ADMIN', personalPin: null },
            '2437': { name: 'Whitney M.', access: ['Red Bluff', 'Redding'], role: 'ADMIN', personalPin: null },
            '6032': { name: 'Kayley C.', access: ['Red Bluff', 'Redding'], role: 'ADMIN', personalPin: null },
            '7470': { name: 'Jordyn S.', access: ['Red Bluff'], role: 'TEAM SHIFT LEAD', personalPin: null },
            '6467': { name: 'William W.', access: ['Redding'], role: 'TEAM SHIFT LEAD', personalPin: null },
            '0500': { name: 'Nicholas G.', access: ['Red Bluff', 'Redding'], role: 'DEV', personalPin: null }
        };
        
        const systemUsers = ref(defaultSystemUsers);
        const sessionTimer = ref(null);
        const timeRemaining = ref(300);

        let isDragging = false;
        let startX = 0;
        let scrollLeft = 0;

        const auditLogs = ref([]);
        const modal = ref({ isOpen: false, type: 'alert', message: '', onConfirm: null });
        const devPinModal = ref({ isOpen: false, actionLabel: '', pinInput: '', errorMsg: '', onAuthorized: null });

        const history = ref([]);
        const historyIndex = ref(-1);
        let isUndoing = false;
        let isSwitchingSites = false;

        const availableArchiveYears = computed(() => {
            const yearsSet = new Set(Object.keys(yearlyArchives.value));
            if (currentPayPeriod.value) {
                yearsSet.add(currentPayPeriod.value.split('-')[0]);
            }
            if (yearsSet.size === 0) {
                yearsSet.add(new Date().getFullYear().toString());
            }
            return Array.from(yearsSet).sort();
        });

        const getMonthName = (mIdx) => {
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            return monthNames[mIdx - 1] || '';
        };

        const addNewYearTab = () => {
            const lastYear = availableArchiveYears.value[availableArchiveYears.value.length - 1] || new Date().getFullYear().toString();
            const nextYear = (parseInt(lastYear) + 1).toString();
            if (!yearlyArchives.value[nextYear]) {
                yearlyArchives.value[nextYear] = {};
            }
            selectedArchiveYear.value = nextYear;
            logAction("Added Year Tab", `Created year ${nextYear} in Multi-Year Ledger`);
        };

        const scrollToMonth = (mIdx) => {
            const el = document.getElementById(`month-section-${mIdx}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        const isCurrentPayPeriodMonth = (yearOrMIdx, maybeMIdx) => {
            if (!currentPayPeriod.value) return false;
            const targetYear = maybeMIdx !== undefined ? String(yearOrMIdx) : String(selectedArchiveYear.value);
            const targetMonth = maybeMIdx !== undefined ? Number(maybeMIdx) : Number(yearOrMIdx);
            const [year, monthStr] = currentPayPeriod.value.split('-');
            return year === targetYear && parseInt(monthStr, 10) === targetMonth;
        };

        const sortedAllEmployees = computed(() => {
            return [...employees.value].sort((a, b) => {
                const lastCmp = (a.lastName || '').localeCompare(b.lastName || '', undefined, { sensitivity: 'base' });
                if (lastCmp !== 0) return lastCmp;
                return (a.firstName || '').localeCompare(b.firstName || '', undefined, { sensitivity: 'base' });
            });
        });

        const sortedEmployees = computed(() => {
            return sortedAllEmployees.value.filter(emp => emp.sites && Array.isArray(emp.sites) && emp.sites.includes(activeSite.value));
        });

        const driverEmployees = computed(() => sortedEmployees.value.filter(e => e.isDriver));

        const getDailyActiveEmployees = (dayIndex) => {
            const day = dailyData.value[dayIndex];
            if (!day) return [];
            return sortedEmployees.value.filter(emp => (Number(day.hours[emp.id]) || 0) > 0);
        };

        const getDailyActiveDrivers = (dayIndex) => {
            const day = dailyData.value[dayIndex];
            if (!day) return [];
            return driverEmployees.value.filter(drv => (Number(day.driverTips[drv.id]) || 0) > 0 || (Number(day.hours[drv.id]) || 0) > 0);
        };

        const roundToQuarter = (num) => Math.round(num * 4) / 4;

        const calculatedTips = computed(() => {
            return dailyData.value.map(day => {
                const pool = parseFloat(day?.pool) || 0;
                let totalHours = 0;
                sortedEmployees.value.forEach(emp => {
                    if (!emp.isManager) totalHours += parseFloat(day?.hours?.[emp.id]) || 0;
                });
                const rate = totalHours > 0 ? pool / totalHours : 0;

                let totalDistributed = 0;
                const tips = {};
                sortedEmployees.value.forEach(emp => {
                    const hrs = parseFloat(day?.hours?.[emp.id]) || 0;
                    if (hrs > 0 && !emp.isManager) {
                        const roundedTip = roundToQuarter(hrs * rate);
                        tips[emp.id] = roundedTip;
                        totalDistributed += roundedTip;
                    } else {
                        tips[emp.id] = 0;
                    }
                });
                return {
                    totalHours,
                    rate,
                    hourlyRate: rate,
                    tips,
                    exactPayouts: tips,
                    roundedPayouts: tips,
                    totalDistributed,
                    variance: pool > 0 ? (pool - totalDistributed) : 0
                };
            });
        });

        const masterTotalTips = computed(() => dailyData.value.reduce((sum, day) => sum + (parseFloat(day.pool) || 0), 0));
        const masterTotalDistributed = computed(() => calculatedTips.value.reduce((sum, day) => sum + day.totalDistributed, 0));
        const masterTotalVariance = computed(() => masterTotalTips.value - masterTotalDistributed.value);

        // Variance pool: leftover cents from daily rounding carry month to month.
        // The balance carried into the live month is the carry-out of the latest archived month before it,
        // so re-archiving a month never double-counts.
        const carryInVariance = computed(() => {
            if (!currentPayPeriod.value) return 0;
            const [curYr, curMo] = currentPayPeriod.value.split('-').map(Number);
            const curKey = curYr * 12 + curMo;
            let bestKey = null;
            let carry = 0;
            Object.entries(yearlyArchives.value).forEach(([yr, months]) => {
                Object.entries(months || {}).forEach(([mo, rec]) => {
                    const key = Number(yr) * 12 + Number(mo);
                    if (key < curKey && (bestKey === null || key > bestKey)) {
                        bestKey = key;
                        carry = Number(rec?.varianceCarried) || 0;
                    }
                });
            });
            return carry;
        });

        // Settles the variance pool for the live month. Paid out in cents-rounded-to-nickel shares by total hours
        // (managers excluded). A shortfall is not paid; it carries forward and reduces the next payout.
        const liveMonthHasData = computed(() => dailyData.value.some(day =>
            (parseFloat(day?.pool) || 0) > 0 || Object.values(day?.hours || {}).some(h => (parseFloat(h) || 0) > 0)
        ));

        const livePeriodArchived = computed(() => {
            if (!currentPayPeriod.value) return false;
            const [y, m] = currentPayPeriod.value.split('-');
            return !!yearlyArchives.value[y]?.[parseInt(m, 10)];
        });

        const varianceSettlement = computed(() => {
            // An archived month that has been cleared has already settled its variance in its archive record.
            if (livePeriodArchived.value && !liveMonthHasData.value) {
                return { poolToPay: 0, payouts: {}, paid: 0, carryOut: 0 };
            }
            const poolToPay = Math.round((carryInVariance.value + masterTotalVariance.value) * 100) / 100;
            const payouts = {};
            let paid = 0;
            if (poolToPay > 0) {
                const hoursByEmp = {};
                let totalHours = 0;
                employees.value.forEach(emp => {
                    if (emp.isManager) return;
                    let h = 0;
                    dailyData.value.forEach(day => { h += parseFloat(day?.hours?.[emp.id]) || 0; });
                    if (h > 0) {
                        hoursByEmp[emp.id] = h;
                        totalHours += h;
                    }
                });
                if (totalHours > 0) {
                    Object.entries(hoursByEmp).forEach(([id, h]) => {
                        const share = Math.round((poolToPay * h / totalHours) * 20) / 20;
                        payouts[id] = share;
                        paid += share;
                    });
                }
            }
            const carryOut = Math.round((poolToPay - paid) * 100) / 100;
            return { poolToPay, payouts, paid: Math.round(paid * 100) / 100, carryOut };
        });

        const monthlyStats = computed(() => {
            const finalPayouts = {};
            sortedEmployees.value.forEach(emp => {
                let empTotal = 0;
                dailyData.value.forEach((day, dayIndex) => {
                    empTotal += calculatedTips.value[dayIndex]?.tips?.[emp.id] || 0;
                    empTotal += parseFloat(day?.driverTips?.[emp.id]) || 0;
                });
                empTotal += varianceSettlement.value.payouts[emp.id] || 0;
                finalPayouts[emp.id] = Math.round(empTotal * 100) / 100;
            });
            return {
                finalPayouts,
                totalDistributed: masterTotalDistributed.value,
                variance: masterTotalVariance.value
            };
        });

        const formatCurrency = (value, showSign = false) => {
            if (value === null || value === undefined || isNaN(value)) return '$ 0.00';
            const num = Math.abs(Number(value));
            const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
            if (showSign && value < 0) return `$ (${num.toFixed(2)})`;
            if (showSign && value > 0) return `+ ${formatted.replace('$', '$ ')}`;
            if (value < 0) return `- ${formatted.replace('$', '$ ')}`;
            return formatted.replace('$', '$ ');
        };

        const formatCurrencyBlanks = (value, isVariance = false) => {
            if (!value || value === 0) return isVariance ? '$ -' : '$  -';
            return formatCurrency(value, isVariance);
        };

        const getHourInputClass = (hours) => {
            if (hours === undefined || hours === null || hours === '' || parseFloat(hours) === 0) return 'bg-white';
            return 'bg-input-yellow';
        };

        const getDriverTipInputClass = (tip) => {
            if (tip === undefined || tip === null || tip === '' || parseFloat(tip) === 0) return 'bg-white';
            return 'bg-input-yellow';
        };

        const getYearDisplayData = (year) => {
            const yrStr = String(year);
            const dataMap = {};

            const liveHours = {};
            employees.value.forEach(emp => {
                let h = 0;
                dailyData.value.forEach(day => {
                    h += parseFloat(day?.hours?.[emp.id]) || 0;
                });
                liveHours[emp.id] = h;
            });

            for (let m = 1; m <= 12; m++) {
                if (yearlyArchives.value[yrStr]?.[m]) {
                    dataMap[m] = yearlyArchives.value[yrStr][m];
                } else {
                    let isLiveMonth = false;
                    if (currentPayPeriod.value) {
                        const [currYr, currMStr] = currentPayPeriod.value.split('-');
                        if (currYr === yrStr && parseInt(currMStr, 10) === m) {
                            isLiveMonth = true;
                        }
                    }

                    if (isLiveMonth) {
                        dataMap[m] = {
                            pool: masterTotalTips.value,
                            totalDistributed: masterTotalDistributed.value,
                            variance: masterTotalVariance.value,
                            payouts: monthlyStats.value.finalPayouts,
                            hours: liveHours,
                            dailyData: dailyData.value,
                            calculatedTips: calculatedTips.value,
                            isLive: true
                        };
                    } else {
                        dataMap[m] = {
                            pool: 0,
                            totalDistributed: 0,
                            variance: 0,
                            payouts: {},
                            hours: {},
                            dailyData: [],
                            calculatedTips: []
                        };
                    }
                }
            }
            return dataMap;
        };

        const activeYearDisplayData = computed(() => getYearDisplayData(selectedArchiveYear.value));

        const activeYearSummary = computed(() => {
            let totalPool = 0;
            let totalDistributed = 0;
            let totalVariance = 0;
            let archivedCount = 0;
            const year = selectedArchiveYear.value;

            for (let m = 1; m <= 12; m++) {
                const mData = activeYearDisplayData.value[m];
                if (yearlyArchives.value[year]?.[m]) {
                    archivedCount++;
                }
                totalPool += parseFloat(mData.pool) || 0;
                totalDistributed += parseFloat(mData.totalDistributed) || 0;
                totalVariance += parseFloat(mData.variance) || 0;
            }
            return { totalPool, totalDistributed, totalVariance, archivedCount };
        });

        const activeYearEmployeeYTD = computed(() => {
            const totals = {};
            employees.value.forEach(emp => {
                let tips = 0;
                let hours = 0;
                for (let m = 1; m <= 12; m++) {
                    const mData = activeYearDisplayData.value[m];
                    tips += mData.payouts?.[emp.id] || 0;
                    hours += mData.hours?.[emp.id] || 0;
                }
                totals[emp.id] = { tips, hours };
            });
            return totals;
        });

        const getMonthDisplayData = (year, mIdx) => {
            if (yearlyArchives.value[year]?.[mIdx]) {
                return yearlyArchives.value[year][mIdx];
            }
            if (currentPayPeriod.value) {
                const [currYr, currMStr] = currentPayPeriod.value.split('-');
                if (currYr === year && parseInt(currMStr, 10) === mIdx) {
                    const livePayouts = monthlyStats.value.finalPayouts;
                    const liveHours = {};
                    employees.value.forEach(emp => {
                        let h = 0;
                        dailyData.value.forEach(day => {
                            h += parseFloat(day?.hours?.[emp.id]) || 0;
                        });
                        liveHours[emp.id] = h;
                    });
                    return {
                        pool: masterTotalTips.value,
                        totalDistributed: masterTotalDistributed.value,
                        variance: masterTotalVariance.value,
                        payouts: livePayouts,
                        hours: liveHours,
                        dailyData: dailyData.value,
                        calculatedTips: calculatedTips.value,
                        isLive: true
                    };
                }
            }
            return { pool: 0, totalDistributed: 0, variance: 0, payouts: {}, hours: {}, dailyData: [], calculatedTips: [] };
        };

        const getYearlySummary = (year) => {
            let totalPool = 0;
            let totalDistributed = 0;
            let totalVariance = 0;
            let archivedCount = 0;

            for (let m = 1; m <= 12; m++) {
                if (yearlyArchives.value[year]?.[m]) {
                    archivedCount++;
                    totalPool += parseFloat(yearlyArchives.value[year][m].pool) || 0;
                    totalDistributed += parseFloat(yearlyArchives.value[year][m].totalDistributed) || 0;
                    totalVariance += parseFloat(yearlyArchives.value[year][m].variance) || 0;
                } else if (currentPayPeriod.value) {
                    const [currYr, currMStr] = currentPayPeriod.value.split('-');
                    if (currYr === year && parseInt(currMStr, 10) === m) {
                        totalPool += masterTotalTips.value;
                        totalDistributed += masterTotalDistributed.value;
                        totalVariance += masterTotalVariance.value;
                    }
                }
            }
            return { totalPool, totalDistributed, totalVariance, archivedCount };
        };

        const getEmployeeYTDTotal = (year, empId) => {
            let tips = 0;
            let hours = 0;
            for (let m = 1; m <= 12; m++) {
                const mData = getMonthDisplayData(year, m);
                tips += mData.payouts?.[empId] || 0;
                hours += mData.hours?.[empId] || 0;
            }
            return { tips, hours };
        };

        // --- SITE SWITCHING WITH STATE PRESERVATION ---
        const switchSite = async (site) => {
            if (activeSite.value === site) return;
            
            // 1. Immediately save current site data before switching
            isSwitchingSites = true;
            await saveState();
            
            // 2. Set new active site & reset tab to master
            activeSite.value = site;
            activeTab.value = 'master';
            localStorage.setItem('sundial-last-site', activeSite.value);
            logAction("Switched Site", `Switched location view to ${site}`);
            
            // 3. Load the target site's independent workspace
            loadSiteData();
        };

        // Writes the live month into the archive. Returns 'archived', 'empty' (no data, nothing written)
        // or 'empty-kept' (no data, but an archive already exists, so it is left untouched).
        const archiveMonthRecord = () => {
            if (!currentPayPeriod.value) return 'empty';
            const [year, monthStr] = currentPayPeriod.value.split('-');
            const monthIdx = parseInt(monthStr, 10);

            if (!liveMonthHasData.value) {
                return yearlyArchives.value[year]?.[monthIdx] ? 'empty-kept' : 'empty';
            }

            if (!yearlyArchives.value[year]) {
                yearlyArchives.value[year] = {};
            }

            const monthPayouts = {};
            const monthHours = {};

            employees.value.forEach(emp => {
                monthPayouts[emp.id] = monthlyStats.value.finalPayouts[emp.id] || 0;
                let totalH = 0;
                dailyData.value.forEach(day => {
                    totalH += parseFloat(day?.hours?.[emp.id]) || 0;
                });
                monthHours[emp.id] = totalH;
            });

            yearlyArchives.value[year][monthIdx] = {
                pool: masterTotalTips.value,
                totalDistributed: masterTotalDistributed.value,
                variance: masterTotalVariance.value,
                payouts: monthPayouts,
                hours: monthHours,
                varianceSettled: varianceSettlement.value.poolToPay,
                variancePaid: varianceSettlement.value.paid,
                varianceCarried: varianceSettlement.value.carryOut,
                dailyData: JSON.parse(JSON.stringify(dailyData.value)),
                calculatedTips: JSON.parse(JSON.stringify(calculatedTips.value)),
                archivedAt: new Date().toISOString()
            };

            logAction('Archived Month', `Archived ${formattedPayPeriod.value} with complete daily records into Multi-Year Master Ledger.`);
            saveState();
            return 'archived';
        };

        // Remembers the period before the month picker changes, so clearing a month can archive the month being left.
        const previousPayPeriod = ref('');
        const rememberPeriod = () => { previousPayPeriod.value = currentPayPeriod.value; };

        const archivePreviousMonth = () => {
            const newPeriod = currentPayPeriod.value;
            const oldPeriod = previousPayPeriod.value;
            if (!oldPeriod || oldPeriod === newPeriod) return 'empty';
            currentPayPeriod.value = oldPeriod;
            const result = archiveMonthRecord();
            currentPayPeriod.value = newPeriod;
            return result;
        };

        // ---- Archived month editing, automatic recalculation and change history ----
        const AUDIT_COLLECTION = 'sundial_archive_audit';
        const archiveEdit = ref(null);
        const archiveHistory = ref(null);

        const monthLabelFor = (year, monthIdx) => new Date(Number(year), Number(monthIdx) - 1).toLocaleString('default', { month: 'long', year: 'numeric' });

        // Carry-out of the latest archived month before the given period (the balance that rolls into it).
        const carryBeforePeriod = (year, monthIdx) => {
            const curKey = Number(year) * 12 + Number(monthIdx);
            let bestKey = null;
            let carry = 0;
            Object.entries(yearlyArchives.value).forEach(([yr, months]) => {
                Object.entries(months || {}).forEach(([mo, rec]) => {
                    const key = Number(yr) * 12 + Number(mo);
                    if (key < curKey && (bestKey === null || key > bestKey)) {
                        bestKey = key;
                        carry = Number(rec?.varianceCarried) || 0;
                    }
                });
            });
            return carry;
        };

        const archivedMonthsInOrder = () => {
            const list = [];
            Object.entries(yearlyArchives.value).forEach(([yr, months]) => {
                Object.entries(months || {}).forEach(([mo, rec]) => {
                    if (rec) list.push({ year: yr, monthIdx: Number(mo), key: Number(yr) * 12 + Number(mo) });
                });
            });
            return list.sort((a, b) => a.key - b.key);
        };

        const openArchiveEditor = (year, monthIdx) => {
            if (!hasPermissionAccess.value) return showAlert("Only managers and above can edit archived months.");
            const rec = yearlyArchives.value[year]?.[monthIdx];
            if (!rec) return;
            const draftDays = ensureThirtyOneDays(JSON.parse(JSON.stringify(rec.dailyData || [])));
            draftDays.forEach(d => {
                if (!d.hours) d.hours = {};
                if (!d.driverTips) d.driverTips = {};
            });
            archiveEdit.value = { year: String(year), monthIdx: Number(monthIdx), label: monthLabelFor(year, monthIdx), draftDays, selectedDay: 1, reason: '', error: '' };
        };

        const closeArchiveEditor = () => { archiveEdit.value = null; };
        const closeArchiveHistory = () => { archiveHistory.value = null; };

        const snapshotForAudit = (rec) => JSON.stringify({
            pool: rec.pool,
            totalDistributed: rec.totalDistributed,
            variance: rec.variance,
            payouts: rec.payouts,
            hours: rec.hours,
            varianceSettled: rec.varianceSettled,
            variancePaid: rec.variancePaid,
            varianceCarried: rec.varianceCarried,
            dailyData: rec.dailyData
        });

        const parseAuditSnap = (s) => { try { return JSON.parse(s) || {}; } catch (e) { return {}; } };

        const auditSummary = (entry) => {
            const b = parseAuditSnap(entry.before);
            const a = parseAuditSnap(entry.after);
            const sumPayouts = (o) => Object.values(o || {}).reduce((s, v) => s + (Number(v) || 0), 0);
            return `Pool ${formatCurrency(b.pool)} → ${formatCurrency(a.pool)} · Payouts ${formatCurrency(sumPayouts(b.payouts))} → ${formatCurrency(sumPayouts(a.payouts))} · Carried out ${formatCurrency(b.varianceCarried)} → ${formatCurrency(a.varianceCarried)}`;
        };

        const saveArchiveEdit = () => {
            const ed = archiveEdit.value;
            if (!ed) return;
            const reason = (ed.reason || '').trim();
            if (reason.length < 5) { ed.error = 'Enter a reason for this change (at least 5 characters).'; return; }
            if (!isDbConnected.value || !auth.currentUser) { ed.error = 'Not connected to the cloud database. Try again in a moment.'; return; }
            ed.error = '';
            showConfirm(`Save changes to ${ed.label}? Archived months after it will be recalculated automatically. Every change is recorded in the change history.`, () => commitArchiveEdit(ed, reason));
        };

        const commitArchiveEdit = async (ed, reason) => {
            const emps = sortedEmployees.value;
            const siteId = activeSite.value.replace(/\s+/g, '').toLowerCase();
            const who = loggedInUser.value || 'Unknown';
            const when = new Date().toISOString();
            const changes = [];

            const targetBefore = yearlyArchives.value[ed.year][ed.monthIdx];
            const targetRebuilt = rebuildMonthRecord(ed.draftDays, emps, carryBeforePeriod(ed.year, ed.monthIdx));
            changes.push({
                year: ed.year, monthIdx: ed.monthIdx, action: 'edit', reason,
                before: targetBefore,
                after: { ...targetBefore, ...targetRebuilt, archivedAt: targetBefore.archivedAt, editedAt: when }
            });

            let carry = targetRebuilt.varianceCarried;
            const targetKey = Number(ed.year) * 12 + ed.monthIdx;
            archivedMonthsInOrder().filter(m => m.key > targetKey).forEach(m => {
                const rec = yearlyArchives.value[m.year][m.monthIdx];
                const rebuilt = rebuildMonthRecord(rec.dailyData, emps, carry);
                const changed = ['pool', 'variance', 'varianceSettled', 'variancePaid', 'varianceCarried']
                    .some(k => (Number(rec[k]) || 0) !== (Number(rebuilt[k]) || 0))
                    || JSON.stringify(rec.payouts) !== JSON.stringify(rebuilt.payouts);
                if (changed) {
                    changes.push({
                        year: m.year, monthIdx: m.monthIdx, action: 'recalculate',
                        reason: `Automatic recalculation after ${ed.label} changed: ${reason}`,
                        before: rec,
                        after: { ...rec, ...rebuilt, archivedAt: rec.archivedAt, recalculatedAt: when }
                    });
                }
                carry = rebuilt.varianceCarried;
            });

            // Write every change to the audit trail first. If any write fails, nothing is applied.
            try {
                const auditCol = collection(db, 'artifacts', appId, 'public', 'data', AUDIT_COLLECTION);
                for (const ch of changes) {
                    await addDoc(auditCol, {
                        site: siteId,
                        siteName: activeSite.value,
                        year: String(ch.year),
                        month: Number(ch.monthIdx),
                        action: ch.action,
                        user: who,
                        timestamp: when,
                        reason: ch.reason,
                        before: snapshotForAudit(ch.before),
                        after: snapshotForAudit(ch.after)
                    });
                }
            } catch (e) {
                console.error("Audit write failed:", e);
                ed.error = 'Could not write the change history, so nothing was changed. Check the connection and try again.';
                return;
            }

            changes.forEach(ch => { yearlyArchives.value[ch.year][ch.monthIdx] = ch.after; });
            const recalcCount = changes.length - 1;
            logAction('Edited Archived Month', `${ed.label}: ${reason}. ${recalcCount} later archived month(s) recalculated.`);
            saveState();
            archiveEdit.value = null;
            showAlert(`${ed.label} updated. ${changes.length} record(s) changed and logged in the change history.`);
        };

        const openArchiveHistory = async (year, monthIdx) => {
            if (!isDbConnected.value || !auth.currentUser) return showAlert("Not connected to the cloud database.");
            const siteId = activeSite.value.replace(/\s+/g, '').toLowerCase();
            try {
                const q = query(
                    collection(db, 'artifacts', appId, 'public', 'data', AUDIT_COLLECTION),
                    where('site', '==', siteId),
                    where('year', '==', String(year)),
                    where('month', '==', Number(monthIdx))
                );
                const snap = await getDocs(q);
                const entries = snap.docs.map(d => ({ id: d.id, ...d.data() }))
                    .sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
                archiveHistory.value = { year: String(year), monthIdx: Number(monthIdx), label: monthLabelFor(year, monthIdx), entries };
            } catch (e) {
                console.error(e);
                showAlert("Could not load the change history.");
            }
        };

        const archiveCurrentMonth = () => {
            if (!currentPayPeriod.value) return showAlert("Please select a pay period first.");
            const [year] = currentPayPeriod.value.split('-');

            showConfirm(`Archive ${formattedPayPeriod.value} data (including full 31-day breakdown) into the Multi-Year Master Ledger?`, () => {
                if (archiveMonthRecord() !== 'archived') {
                    return showAlert(`${formattedPayPeriod.value} has no data to archive.`);
                }
                activeTab.value = 'multiyear';
                selectedArchiveYear.value = year;
                showAlert(`${formattedPayPeriod.value} has been archived with full 31-day daily tracking!`);
            });
        };

        const viewArchivedMonthDetail = (year, monthIdx) => {
            const mData = getMonthDisplayData(year, monthIdx);
            if (mData && mData.dailyData && mData.dailyData.length > 0) {
                selectedArchivedMonthDetail.value = { year, monthIdx, data: mData };
                archivedMonthDisplayMode.value = 'tips';
                refreshIcons();
            } else {
                showAlert("Detailed daily tracking is not available for this archived month.");
            }
        };

        const closeArchivedMonthDetail = () => {
            selectedArchivedMonthDetail.value = null;
        };

        const showAlert = (msg) => { modal.value = { isOpen: true, type: 'alert', message: msg, onConfirm: null }; refreshIcons(); };
        const showConfirm = (msg, callback) => { modal.value = { isOpen: true, type: 'confirm', message: msg, onConfirm: callback }; refreshIcons(); };
        const closeModal = () => {
            modal.value.isOpen = false;
            modal.value.onConfirm = null;
        };
        const confirmModal = () => {
            const callback = modal.value.onConfirm;
            closeModal();
            if (callback) {
                setTimeout(() => { callback(); }, 50);
            }
        };

        const logAction = (action, details) => {
            if (!loggedInUser.value) return; 
            const now = new Date();
            const timeString = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            auditLogs.value.unshift({
                id: Date.now() + Math.random().toString(36).substring(2, 7),
                timestamp: timeString,
                user: loggedInUser.value,
                action: action,
                details: details
            });
            saveState();
        };

        const requireDevPin = (actionLabel, callback) => {
            devPinModal.value = {
                isOpen: true,
                actionLabel: actionLabel,
                pinInput: '',
                errorMsg: '',
                onAuthorized: callback
            };
            refreshIcons();
        };

        const closeDevPinModal = () => {
            devPinModal.value.isOpen = false;
            devPinModal.value.pinInput = '';
            devPinModal.value.errorMsg = '';
            devPinModal.value.onAuthorized = null;
        };

        const confirmDevPinModal = () => {
            const entered = devPinModal.value.pinInput.trim();
            if (!entered) {
                devPinModal.value.errorMsg = "Please enter the DEV PIN code.";
                return;
            }

            let isAuthorizedDev = false;
            Object.entries(systemUsers.value).forEach(([basePin, user]) => {
                if (user && user.role === 'DEV') {
                    if (user.personalPin) {
                        if (entered === basePin || entered === user.personalPin || entered === (basePin + user.personalPin)) {
                            isAuthorizedDev = true;
                        }
                    } else if (entered === basePin) {
                        isAuthorizedDev = true;
                    }
                }
            });

            if (!isAuthorizedDev) {
                devPinModal.value.errorMsg = "Invalid DEV PIN. Data clearing requires DEV authorization.";
                devPinModal.value.pinInput = '';
                return;
            }

            const callback = devPinModal.value.onAuthorized;
            closeDevPinModal();
            if (callback) {
                setTimeout(() => { callback(); }, 50);
            }
        };

        const clearAuditLog = () => {
            showConfirm("Are you sure you want to delete the entire audit log? This cannot be undone.", () => {
                requireDevPin("Clear Entire Audit Log", () => {
                    auditLogs.value = [];
                    logAction("Cleared Audit Log", "DEV PIN authorized wiping the audit history.");
                    saveState();
                });
            });
        };

        const exportAuditLog = () => {
            try {
                const wb = XLSX.utils.book_new();
                const logData = [['Date / Time', 'User', 'Action', 'Details']];
                auditLogs.value.forEach(log => {
                    logData.push([log.timestamp, log.user, log.action, log.details]);
                });
                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(logData), 'Audit Log');
                XLSX.writeFile(wb, `Sundial_${activeSite.value.replace(/\s+/g, '_')}_AuditLog.xlsx`);
                logAction("Exported Audit Log", "User exported system audit log.");
            } catch (error) { 
                console.error(error);
                showAlert('Error generating Excel file. Please try again.'); 
            }
        };

        const PIN_RESET_VERSION = 'v3_two_layer_2fa_reset';

        const resetPersonalPin = (pin) => {
            const targetUser = systemUsers.value[pin];
            if (!targetUser) return;
            if (ROLE_TIERS[targetUser.role] > currentUserRoleLevel.value) {
                return showAlert("Unauthorized. You cannot reset a user with higher clearance.");
            }
            showConfirm(`Are you sure you want to reset the 2FA personal PIN for ${targetUser.name}? Their next sign-in will be treated as a first-time login.`, () => {
                systemUsers.value[pin].personalPin = null;
                logAction("2FA Reset", `Admin reset the personal PIN for user ${targetUser.name}. User forced to re-initialize 2FA as a first-time user.`);
                saveGlobalSettings();
                if (currentUserData.value?.pin === pin) {
                    forceLock("Session locked. Your 2FA PIN was reset; please sign in again as a first-time user.");
                }
            });
        };

        const resetAllUserPins = () => {
            if (!hasRoleAccess.value && !isDevUser.value) {
                return showAlert("Unauthorized. Only Admin or Dev users can reset all user PINs.");
            }
            showConfirm("Are you sure you want to reset ALL users' 2FA PINs? Every user (including you) will be treated as a first-time sign-in on their next login. No employee roster or tip data will be affected.", async () => {
                const updatedUsers = {};
                Object.keys(defaultSystemUsers).forEach(pin => {
                    updatedUsers[pin] = { ...defaultSystemUsers[pin], personalPin: null };
                });
                Object.keys(systemUsers.value).forEach(pin => {
                    updatedUsers[pin] = {
                        ...systemUsers.value[pin],
                        personalPin: null
                    };
                });
                Object.keys(defaultSystemUsers).forEach(pin => {
                    updatedUsers[pin].role = defaultSystemUsers[pin].role;
                    updatedUsers[pin].access = defaultSystemUsers[pin].access;
                    updatedUsers[pin].personalPin = null;
                });
                systemUsers.value = updatedUsers;
                logAction("Global 2FA Reset", "All user PINs were reset to first-time sign-in status.");
                await saveGlobalSettings();
                showAlert("All user PINs have been reset to first-time sign-in status.");
            });
        };

        const editSystemUser = (pin) => {
            const user = systemUsers.value[pin];
            if (ROLE_TIERS[user.role] >= currentUserRoleLevel.value) {
                return showAlert("Unauthorized. You cannot edit a user with equal or higher clearance.");
            }
            newUserAuth.value = {
                name: user.name,
                pin: pin,
                accessRB: user.access.includes('Red Bluff'),
                accessRD: user.access.includes('Redding'),
                role: user.role
            };
            editingPin.value = pin;
        };

        const cancelEdit = () => {
            const defaultRole = availableRolesToAssign.value.length > 0 ? availableRolesToAssign.value[availableRolesToAssign.value.length - 1] : 'TEAM SHIFT LEAD';
            newUserAuth.value = { name: '', pin: '', accessRB: true, accessRD: false, role: defaultRole };
            editingPin.value = null;
        };

        const saveSystemUser = () => {
            const newPin = newUserAuth.value.pin.trim();
            const name = newUserAuth.value.name.trim();
            const targetRole = newUserAuth.value.role;

            if (newPin.length !== 4 || isNaN(newPin)) return showAlert("PIN must be exactly 4 digits.");
            if (!name) return showAlert("Please enter a name for the user.");
            
            if (ROLE_TIERS[targetRole] >= currentUserRoleLevel.value) {
                return showAlert("Unauthorized. You cannot assign a role equal to or higher than your own clearance.");
            }
            
            if (editingPin.value) {
                const existingTargetUser = systemUsers.value[editingPin.value];
                if (ROLE_TIERS[existingTargetUser.role] >= currentUserRoleLevel.value) {
                    return showAlert("Unauthorized. You cannot edit a user with equal or higher clearance.");
                }
                if (newPin !== editingPin.value && systemUsers.value[newPin]) {
                    return showAlert("This new PIN is already in use by another account.");
                }
            } else {
                if (systemUsers.value[newPin]) return showAlert("This PIN is already in use by another account.");
            }
            
            const access = [];
            if (newUserAuth.value.accessRB) access.push('Red Bluff');
            if (newUserAuth.value.accessRD) access.push('Redding');
            
            if (access.length === 0) return showAlert("User must have access to at least one site.");

            const userData = {
                name: name,
                access: access,
                role: targetRole,
                personalPin: editingPin.value ? systemUsers.value[editingPin.value].personalPin : null
            };

            if (editingPin.value) {
                if (newPin !== editingPin.value) {
                    delete systemUsers.value[editingPin.value];
                }
                systemUsers.value[newPin] = userData;
                logAction("User Edited", `Updated system access for ${name} (PIN: ${newPin}).`);
                
                if (editingPin.value === currentUserData.value?.pin) {
                    if (newPin !== currentUserData.value.pin) {
                        forceLock("Session locked. You modified your own PIN and must sign back in.");
                        cancelEdit();
                        return;
                    } else {
                        currentUserData.value = { ...userData, pin: newPin };
                    }
                }
            } else {
                systemUsers.value[newPin] = userData;
                logAction("User Added", `Created system access for ${name}.`);
            }
            
            cancelEdit();
        };

        const removeSystemUser = (pin, name) => {
            const targetUser = systemUsers.value[pin];
            if (ROLE_TIERS[targetUser.role] >= currentUserRoleLevel.value) {
                return showAlert("Unauthorized. You cannot remove a user with equal or higher clearance.");
            }
            showConfirm(`Are you sure you want to revoke system access for ${name}?`, () => {
                delete systemUsers.value[pin];
                logAction("User Revoked", `Removed system access for ${name}.`);
            });
        };

        // --- WATCHERS FOR GLOBAL SETTINGS & SHARED ROSTER ---
        watch(systemUsers, async () => {
            if (!isDbConnected.value || !auth.currentUser) return;
            try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), { systemUsers: systemUsers.value, extensions: extensions.value, employees: employees.value }, { merge: true }); } catch (e) { console.error(e); }
        }, { deep: true });

        watch(extensions, async () => {
            if (!isDbConnected.value || !auth.currentUser) return;
            try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), { systemUsers: systemUsers.value, extensions: extensions.value, employees: employees.value }, { merge: true }); } catch (e) { console.error(e); }
        }, { deep: true });

        // Synchronize shared employee roster globally
        watch(employees, async () => {
            if (!isDbConnected.value || !auth.currentUser) return;
            try { await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), { systemUsers: systemUsers.value, extensions: extensions.value, employees: employees.value }, { merge: true }); } catch (e) { console.error(e); }
        }, { deep: true });

        const launchExtension = (ext) => {
            activeExtension.value = ext;
            showExtensionModal.value = false;
            nextTick(() => lucide.createIcons());
        };

        const closeExtension = () => {
            activeExtension.value = null;
            nextTick(() => lucide.createIcons());
        };

        const addExtension = () => {
            if (!newExtension.value.name.trim() || !newExtension.value.html.trim()) {
                return showAlert("Please provide both a Tool Name and the HTML code to install it.");
            }
            extensions.value.push({
                id: 'ext_' + Date.now() + Math.random().toString(36).substr(2, 5),
                name: newExtension.value.name.trim(),
                html: newExtension.value.html.trim()
            });
            logAction("Installed Virtual Tool", `Installed new app extension: ${newExtension.value.name}`);
            newExtension.value = { name: '', html: '' };
        };

        const removeExtension = (id) => {
            showConfirm("Are you sure you want to permanently delete this installed tool?", () => {
                extensions.value = extensions.value.filter(e => e.id !== id);
                logAction("Removed Virtual Tool", "Deleted an app extension from the App Hub.");
            });
        };

        const handleFileDrop = (event) => {
            isDraggingFile.value = false;
            const file = event.dataTransfer?.files?.[0];
            if (!file) return;

            if (!file.name.toLowerCase().endsWith('.html') && !file.name.toLowerCase().endsWith('.htm') && !file.name.toLowerCase().endsWith('.txt')) {
                return showAlert("Please drop a valid HTML file.");
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                let fileName = file.name.replace(/\.[^/.]+$/, ""); 
                fileName = fileName.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()); 
                
                newExtension.value.name = fileName;
                newExtension.value.html = content;
            };
            reader.readAsText(file);
        };

        const editExtension = (ext) => {
            editingExtension.value = { ...ext };
            nextTick(() => lucide.createIcons());
        };
        
        const updateExtension = () => {
            if (!editingExtension.value.name.trim() || !editingExtension.value.html.trim()) return showAlert("Tool name and HTML code cannot be empty.");
            const index = extensions.value.findIndex(e => e.id === editingExtension.value.id);
            if (index !== -1) {
                extensions.value[index].name = editingExtension.value.name.trim();
                extensions.value[index].html = editingExtension.value.html.trim();
                logAction("Updated Virtual Tool", `Injected new code updates into: ${extensions.value[index].name}`);
                editingExtension.value = null;
                nextTick(() => lucide.createIcons());
            }
        };

        const cancelEditExtension = () => {
            editingExtension.value = null;
            nextTick(() => lucide.createIcons());
        };

        const syncDataToExtension = () => {
            if (activeExtensionIframe.value && activeExtensionIframe.value.contentWindow) {
                const cleanEmployees = JSON.parse(JSON.stringify(employees.value));
                const cleanDailyData = JSON.parse(JSON.stringify(dailyData.value));
                
                const payload = {
                    type: 'SUNDIAL_DATA_SYNC',
                    site: activeSite.value,
                    period: formattedPayPeriod.value,
                    employees: cleanEmployees,
                    data: cleanDailyData,
                    calculatedTips: JSON.parse(JSON.stringify(calculatedTips.value)),
                    masterTotalTips: masterTotalTips.value,
                    masterTotalDistributed: masterTotalDistributed.value,
                    masterTotalVariance: masterTotalVariance.value,
                    monthlyPayouts: JSON.parse(JSON.stringify(monthlyStats.value.finalPayouts)),
                    yearlyArchives: JSON.parse(JSON.stringify(yearlyArchives.value))
                };
                
                activeExtensionIframe.value.contentWindow.postMessage(payload, '*');
                logAction("API Sync", `Pushed live data payload to Virtual Tool: ${activeExtension.value.name}`);
                
                const btn = document.querySelector('button[title="Push live data to this tool"]');
                if (btn) {
                    const originalHTML = btn.innerHTML;
                    btn.innerHTML = '<i data-lucide="check-circle" class="w-4 h-4"></i> Data Sent!';
                    btn.classList.add('bg-green-500');
                    btn.classList.remove('bg-blue-500');
                    nextTick(() => lucide.createIcons());
                    setTimeout(() => {
                        btn.innerHTML = originalHTML;
                        btn.classList.remove('bg-green-500');
                        btn.classList.add('bg-blue-500');
                        nextTick(() => lucide.createIcons());
                    }, 2000);
                }
            }
        };

        const formattedTimeRemaining = computed(() => {
            const m = Math.floor(timeRemaining.value / 60);
            const s = timeRemaining.value % 60;
            return `${m}:${s.toString().padStart(2, '0')}`;
        });

        const forceLock = (reason = "Manager manually locked the app.") => {
            clearInterval(sessionTimer.value);
            showTimeoutModal.value = false;
            showPermissionsModal.value = false;
            showEmployeeModal.value = false;
            showExtensionModal.value = false;
            showImportModal.value = false;
            setup2FA.value.isOpen = false;
            verify2FA.value.isOpen = false;
            verify2FA.value.personalPinInput = '';
            pending2FAUserPin.value = '';
            activeExtension.value = null;
            selectedArchivedMonthDetail.value = null;
            if (loggedInUser.value) {
                logAction('System Locked', reason);
                currentUserData.value = null; 
            }
            nextTick(() => lucide.createIcons());
        };

        const startSessionTimer = () => {
            clearInterval(sessionTimer.value);
            timeRemaining.value = 300; 
            showTimeoutModal.value = false;
            sessionTimer.value = setInterval(() => {
                timeRemaining.value--;
                if (timeRemaining.value === 90) {
                    showTimeoutModal.value = true;
                    nextTick(() => lucide.createIcons());
                }
                if (timeRemaining.value <= 0) {
                    forceLock("Session time expired (5 minutes limit reached).");
                }
            }, 1000);
        };

        const resetTimerActivity = () => {
            if (isManagerUnlocked.value && timeRemaining.value > 0) {
                if (timeRemaining.value < 300) timeRemaining.value = 300;
                if (showTimeoutModal.value) showTimeoutModal.value = false;
            }
        };

        const extendSession = () => {
            timeRemaining.value = 300;
            showTimeoutModal.value = false;
            logAction("Session Extended", "Manager added 5 more minutes to the session.");
        };

        const startDrag = (e) => {
            if (['INPUT', 'BUTTON', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
            isDragging = true;
            startX = e.pageX - e.currentTarget.offsetLeft;
            scrollLeft = e.currentTarget.scrollLeft;
            e.currentTarget.style.userSelect = 'none'; 
        };

        const onDrag = (e) => {
            if (!isDragging) return;
            e.preventDefault(); 
            const x = e.pageX - e.currentTarget.offsetLeft;
            const walk = (x - startX) * 1.5; 
            e.currentTarget.scrollLeft = scrollLeft - walk;
        };

        const stopDrag = (e) => {
            isDragging = false;
            e.currentTarget.style.userSelect = ''; 
        };

        const processWorkbook = (wb, isPastedSingleSheet = false) => {
            const parsedEmployees = new Map();
            employees.value.forEach(e => {
                const key = `${e.lastName.toLowerCase().trim()}_${e.firstName.toLowerCase().trim()}`;
                parsedEmployees.set(key, JSON.parse(JSON.stringify(e)));
            });

            const newDailyData = JSON.parse(JSON.stringify(dailyData.value));

            const getEmp = (ln, fn) => {
                if(!ln) return null;
                
                let origFn = String(fn||'').trim();
                let cleanFn = origFn.toLowerCase();
                let extractedTemp = '';
                const tempMatch = origFn.match(/\(T-(.*?)\)/i);
                if (tempMatch) {
                    extractedTemp = tempMatch[1].trim();
                    origFn = origFn.replace(/\s*\(T-.*?\)/i, '').trim();
                    cleanFn = origFn.toLowerCase();
                }

                const key = `${String(ln).toLowerCase().trim()}_${cleanFn}`;
                if(!parsedEmployees.has(key)) {
                    const existing = employees.value.find(e => e.lastName.toLowerCase() === String(ln).toLowerCase().trim() && e.firstName.toLowerCase() === cleanFn);
                    parsedEmployees.set(key, { 
                        id: existing ? existing.id : 'emp_' + Date.now() + Math.random().toString(36).substr(2, 9), 
                        lastName: String(ln).trim(), 
                        firstName: origFn, 
                        isDriver: existing ? existing.isDriver : false,
                        isManager: existing ? existing.isManager : false,
                        tempId: extractedTemp || (existing ? (existing.tempId || '') : '')
                    });
                }
                return parsedEmployees.get(key);
            };

            const parseNumber = (val) => {
                if (val === null || val === undefined || val === '') return 0;
                if (typeof val === 'number') return val;
                const cleaned = String(val).replace(/[^0-9.-]+/g,"");
                const num = parseFloat(cleaned);
                return isNaN(num) ? 0 : num;
            };

            const firstSheet = wb.Sheets[wb.SheetNames[0]];
            const txtTest = XLSX.utils.sheet_to_csv(firstSheet).toLowerCase();
            
            if (txtTest.includes('detailed daily breakdown') || (txtTest.includes('--- tip distribution') && txtTest.includes('day 1') && txtTest.includes('day 2'))) {
                const rows = XLSX.utils.sheet_to_json(firstSheet, {header: 1, defval: null});
                let mode = null; 
                let dayCols = {}; 
                
                for (let r = 0; r < rows.length; r++) {
                    const row = rows[r]; if (!row) continue;
                    const col0 = String(row[0] || '').toLowerCase().trim();
                    
                    if (col0.includes('--- tip distribution')) { mode = 'tips'; continue; }
                    if (col0.includes('--- hours worked')) { mode = 'hours'; continue; }
                    if (col0.includes('--- driver direct tips')) { mode = 'drivers'; continue; }
                    
                    if (col0.includes('last name') || col0 === 'last') {
                        dayCols = {};
                        for (let c = 2; c < row.length; c++) {
                            const cellStr = String(row[c] || '').toLowerCase().trim();
                            if (cellStr.startsWith('day ')) {
                                const dayNum = parseInt(cellStr.replace('day ', ''));
                                if (!isNaN(dayNum) && dayNum >= 1 && dayNum <= 31) {
                                    dayCols[c] = dayNum - 1;
                                }
                            }
                        }
                        continue;
                    }
                    
                    if (mode === 'tips' && col0.includes('daily tip pool')) {
                        for (const c in dayCols) {
                            if (row[c] !== null && row[c] !== '') newDailyData[dayCols[c]].pool = parseNumber(row[c]);
                        }
                        continue;
                    }
                    
                    if (col0.includes('daily variance') || col0.includes('rounding')) continue;
                    
                    if (col0 && col0 !== '') {
                        const ln = row[0];
                        const fn = row[1];
                        if (!ln) continue;
                        
                        const emp = getEmp(ln, fn);
                        if (emp) {
                            if (mode === 'hours') {
                                for (const c in dayCols) {
                                    if (row[c] !== null && row[c] !== '') newDailyData[dayCols[c]].hours[emp.id] = parseNumber(row[c]);
                                }
                            } else if (mode === 'drivers') {
                                emp.isDriver = true;
                                for (const c in dayCols) {
                                    if (row[c] !== null && row[c] !== '') newDailyData[dayCols[c]].driverTips[emp.id] = parseNumber(row[c]);
                                }
                            }
                        }
                    }
                }
                
                employees.value = Array.from(parsedEmployees.values());
                dailyData.value = newDailyData;
                numDays.value = 31;
                activeTab.value = 'master';
                logAction("System Override: Raw Data Inject", `Injected Horizontal Multi-Day Breakdown data.`);
                saveState();
                showImportModal.value = false;
                pastedRawText.value = '';
                return showAlert("Success! Parsed Multi-Day Breakdown and populated all 31 days.");
            }

            let masterSheetName = wb.SheetNames.find(n => n.toLowerCase().includes('master'));
            let dailySheetNames = wb.SheetNames.filter(n => n.replace(/[^0-9]/g, '').length > 0).sort((a,b) => parseInt(a.replace(/[^0-9]/g, '')) - parseInt(b.replace(/[^0-9]/g, '')));

            if (isPastedSingleSheet && wb.SheetNames.length === 1 && !masterSheetName && dailySheetNames.length === 0) {
                const ws = wb.Sheets[wb.SheetNames[0]];
                const txt = XLSX.utils.sheet_to_csv(ws).toLowerCase();
                if (txt.includes('total tip pool') || txt.includes('final total')) {
                    masterSheetName = wb.SheetNames[0];
                } else {
                    dailySheetNames = [wb.SheetNames[0]];
                }
            }

            if (masterSheetName) {
                const mWs = wb.Sheets[masterSheetName];
                const mRows = XLSX.utils.sheet_to_json(mWs, {header: 1, defval: null});
                let mInRoster = false;
                let mLnCol = -1, mFnCol = -1;
                
                for(let r=0; r<mRows.length; r++) {
                    const row = mRows[r]; if(!row) continue;
                    if(!mInRoster) {
                        for(let c=0; c<row.length; c++) {
                            const str = String(row[c] || '').toLowerCase().trim();
                            if(str === 'last name' || str === 'last') mLnCol = c;
                            if(str === 'first name' || str === 'first') mFnCol = c;
                        }
                        if(mLnCol !== -1 && mFnCol !== -1) { mInRoster = true; continue; }
                    }
                    if(mInRoster) {
                        const ln = row[mLnCol];
                        const fn = row[mFnCol];
                        const str = String(ln || '').toLowerCase().trim();
                        if(!ln || str === '' || str.includes('overage') || str.includes('variance') || str.includes('total')) {
                            mInRoster = false;
                        } else {
                            getEmp(ln, fn); 
                        }
                    }
                }
            }

            dailySheetNames.forEach((sheetName) => {
                let index = 0;
                if (isPastedSingleSheet) {
                    index = typeof activeTab.value === 'number' ? activeTab.value : 0;
                } else {
                    const match = sheetName.match(/\d+/);
                    if (!match) return;
                    const dayNum = parseInt(match[0]);
                    if (dayNum < 1 || dayNum > 31) return;
                    index = dayNum - 1; 
                }
                
                const ws = wb.Sheets[sheetName];
                const rows = XLSX.utils.sheet_to_json(ws, {header: 1, defval: null});
                let poolParsed = false, inRoster = false, inDrivers = false;
                let lastNameCol = -1, firstNameCol = -1, hoursCol = -1, driverNameCol = -1, driverTipCol = -1;

                for (let r = 0; r < rows.length; r++) {
                    const row = rows[r]; if (!row) continue;
                    
                    if (!poolParsed) {
                        for (let c = 0; c < row.length; c++) {
                            const cellStr = String(row[c] || '').toLowerCase().trim();
                            if (cellStr.includes('total amount') || cellStr.includes('tip pool') || cellStr.includes('pool')) {
                                let val = parseNumber(row[c+1]);
                                if(val === 0 && row.length > c+2) val = parseNumber(row[c+2]);
                                if(val === 0 && rows[r+1]) val = parseNumber(rows[r+1][c]); 
                                if(val === 0 && rows[r+1] && rows[r+1].length > c+1) val = parseNumber(rows[r+1][c+1]);
                                newDailyData[index].pool = val; 
                                poolParsed = true; 
                                break; 
                            }
                        }
                    }

                    if (!inRoster && !inDrivers) {
                        for (let c = 0; c < row.length; c++) {
                            const cellStr = String(row[c] || '').toLowerCase().trim();
                            if (cellStr.includes('last name') || cellStr === 'last') lastNameCol = c;
                            if (cellStr.includes('first name') || cellStr === 'first') firstNameCol = c;
                            if (cellStr.includes('hours') || cellStr.includes('hrs')) hoursCol = c;
                        }
                        if (lastNameCol === -1 && String(row[0]||'').toLowerCase().includes('last')) lastNameCol = 0;
                        if (firstNameCol === -1 && String(row[1]||'').toLowerCase().includes('first')) firstNameCol = 1;
                        if (hoursCol === -1 && (String(row[2]||'').toLowerCase().includes('hour') || String(row[2]||'').toLowerCase().includes('hrs'))) hoursCol = 2;
                        if (lastNameCol !== -1 && firstNameCol !== -1 && hoursCol !== -1) { 
                            inRoster = true; 
                            continue; 
                        }
                    }

                    if (inRoster && !inDrivers) {
                        const ln = row[lastNameCol]; 
                        const fn = row[firstNameCol];
                        const cellStr = String(ln || '').toLowerCase().trim();
                        if (!ln || cellStr === '' || cellStr.includes('verification') || cellStr.includes('overage') || cellStr.includes('totals') || cellStr.includes('driver')) { 
                            inRoster = false; 
                        } else {
                            const emp = getEmp(ln, fn);
                            if (emp) newDailyData[index].hours[emp.id] = parseNumber(row[hoursCol]);
                        }
                    }

                    if (!inRoster && !inDrivers) {
                        for (let c = 0; c < row.length; c++) {
                            const cellStr = String(row[c] || '').toLowerCase().trim();
                            if (cellStr.includes('driver')) driverNameCol = c;
                            if (cellStr.includes('tip')) driverTipCol = c;
                        }
                        if (driverNameCol !== -1 && driverTipCol !== -1) { 
                            inDrivers = true; 
                            continue; 
                        }
                    }

                    if (inDrivers) {
                        const drvNameStr = row[driverNameCol];
                        const cellStr = String(drvNameStr || '').toLowerCase().trim();
                        if (!drvNameStr || cellStr === '' || cellStr.includes('total') || cellStr.includes('variance')) {
                        } else {
                            let ln = '', fn = '';
                            if (String(drvNameStr).includes(',')) {
                                const parts = String(drvNameStr).split(',');
                                ln = parts[0].trim(); fn = parts[1].trim();
                            } else { 
                                ln = String(drvNameStr).trim(); 
                            }
                            const emp = getEmp(ln, fn);
                            if (emp) { 
                                emp.isDriver = true; 
                                newDailyData[index].driverTips[emp.id] = parseNumber(row[driverTipCol]); 
                            }
                        }
                    }
                }
            });

            employees.value = Array.from(parsedEmployees.values());
            dailyData.value = newDailyData; 
            numDays.value = 31;
            activeTab.value = 'master';
            
            logAction("System Override: Raw Data Inject", `Bypassed UI locks. Successfully parsed and injected raw data.`);
            saveState(); 
            showImportModal.value = false;
            pastedRawText.value = '';
            
            let msg = isPastedSingleSheet ? `Success! Pasted data cleanly injected into Day ${typeof activeTab.value === 'number' ? activeTab.value + 1 : 1}.` : `Success! Excel data instantly injected into ${activeSite.value}.`;
            showAlert(msg);
        };

        const handleExcelDrop = (event) => {
            isDraggingExcel.value = false;
            const file = event.dataTransfer?.files?.[0];
            if (!file) return;
            
            if (!file.name.toLowerCase().endsWith('.xlsx') && !file.name.toLowerCase().endsWith('.xls') && !file.name.toLowerCase().endsWith('.csv')) {
                return showAlert("Please drop a valid Excel file (.xlsx, .xls, .csv).");
            }
            
            const mockEvent = { target: { files: [file] } };
            importExcel(mockEvent);
        };

        const handleOCRDrop = (event) => {
            isDraggingOCR.value = false;
            const file = event.dataTransfer?.files?.[0];
            if (!file) return;
            const mockEvent = { target: { files: [file] } };
            importOCR(mockEvent);
        };

        const loadExternalScript = (src) => {
            return new Promise((resolve, reject) => {
                if (document.querySelector(`script[src="${src}"]`)) return resolve();
                const s = document.createElement('script');
                s.src = src;
                s.onload = () => resolve();
                s.onerror = () => reject(new Error(`Failed to load ${src}`));
                document.head.appendChild(s);
            });
        };

        const importOCR = async (event) => {
            const file = event.target.files[0];
            if (!file) return;
            if (app.refs && app.refs.ocrUpload) app.refs.ocrUpload.value = '';

            if (employees.value.length === 0) {
                return showAlert("Please add employees to your roster first so the scanner can match names.");
            }

            isProcessingOCR.value = true;
            ocrStatus.value = 'Preparing file...';

            try {
                let imageSrc = '';
                if (file.type === 'application/pdf') {
                    ocrStatus.value = 'Rendering PDF...';
                    if (!window.pdfjsLib) {
                        await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
                    }
                    if (window.pdfjsLib) {
                        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                    }
                    const arrayBuffer = await file.arrayBuffer();
                    const pdf = await window.pdfjsLib.getDocument({data: arrayBuffer}).promise;
                    const page = await pdf.getPage(1);
                    const viewport = page.getViewport({scale: 2.5}); 
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    await page.render({canvasContext: context, viewport: viewport}).promise;
                    imageSrc = canvas.toDataURL('image/png');
                } else {
                    imageSrc = URL.createObjectURL(file);
                }

                ocrStatus.value = 'Initializing AI Scanner...';
                if (!window.Tesseract) {
                    await loadExternalScript('https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js');
                }
                const worker = await window.Tesseract.createWorker({
                    logger: m => {
                        if (m.status === 'recognizing text') {
                            ocrProgress.value = m.progress;
                            ocrStatus.value = `Scanning... ${Math.round(m.progress * 100)}%`;
                        }
                    }
                });

                await worker.loadLanguage('eng');
                await worker.initialize('eng');
                const { data: { text } } = await worker.recognize(imageSrc);
                await worker.terminate();

                autoFillFromOCR(text);

            } catch (err) {
                console.error(err);
                showAlert("OCR Scanning Failed: " + err.message);
            } finally {
                isProcessingOCR.value = false;
                ocrStatus.value = '';
            }
        };

        const autoFillFromOCR = (text) => {
            let poolAmount = '';
            const poolMatch = text.match(/(?:Amount|Total).*?(\d+\.\d{2})/i);
            if (poolMatch) poolAmount = poolMatch[1];

            let tsv = `Total Amount of Tips\t${poolAmount}\n\n`;
            tsv += `Last Name\tFirst Name\tHours Worked\n`;

            const lines = text.split('\n');
            lines.forEach(line => {
                let matchedEmp = null;
                for (const emp of employees.value) {
                    const regex = new RegExp(`\\b${emp.firstName}\\b`, 'i');
                    if (regex.test(line)) {
                        matchedEmp = emp;
                        break;
                    }
                }
                
                if (matchedEmp) {
                    const nums = line.match(/\d+\.\d{1,2}|\b\d+\b/g);
                    if (nums && nums.length >= 1) {
                        const hrs = nums[0];
                        tsv += `${matchedEmp.lastName}\t${matchedEmp.firstName}\t${hrs}\n`;
                    }
                }
            });

            pastedRawText.value = tsv;
            logAction("Performed OCR Scan", "Extracted data from an uploaded image/PDF into the injection hub.");
            nextTick(() => lucide.createIcons());
        };

        const handleGlobalPaste = (event) => {
            if (event.target.tagName === 'TEXTAREA' || event.target.tagName === 'INPUT') return;

            const items = (event.clipboardData || event.originalEvent.clipboardData).items;
            for (let index in items) {
                const item = items[index];
                if (item.kind === 'file') {
                    const blob = item.getAsFile();
                    if (blob && (blob.name.endsWith('.xlsx') || blob.name.endsWith('.xls') || blob.type.includes('excel') || blob.type.includes('spreadsheet') || blob.name.endsWith('.csv'))) {
                        const mockEvent = { target: { files: [blob] } };
                        importExcel(mockEvent);
                        event.preventDefault();
                        return;
                    }
                }
            }
            
            const text = event.clipboardData.getData('text');
            if (text) {
                pastedRawText.value = text;
                processPastedText();
                event.preventDefault();
            }
        };

        const processPastedText = () => {
            const txt = pastedRawText.value.trim();
            if (!txt) return showAlert("Please paste some data or a JSON backup string into the box first.");
            
            try {
                const wb = XLSX.read(txt, {type: 'string'});
                processWorkbook(wb, true);
            } catch(e) {
                console.error(e);
                showAlert("Error parsing pasted text. Ensure you are pasting valid copied cells directly from Excel.");
            }
        };

        const importExcel = async (event) => {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const wb = XLSX.read(data, {type: 'array'});
                    processWorkbook(wb, false);
                } catch (err) { 
                    console.error(err);
                    showAlert("Error parsing file. Please ensure it is a valid Excel format exported from this app."); 
                }
                finally { 
                    if(app.refs && app.refs.fileUpload) {
                        app.refs.fileUpload.value = ''; 
                    }
                }
            };
            reader.readAsArrayBuffer(file);
        };

        const finalizeLogin = (matchedUser, pin) => {
            currentUserData.value = { ...matchedUser, pin: pin };
            if (!matchedUser.access.includes(activeSite.value)) {
                switchSite(matchedUser.access[0]);
            }
            logAction('System Unlocked', 'Logged into manager session.');
            startSessionTimer();
        };

        const handleLogin = () => {
            let parsedPin = pinInput.value.trim();
            
            if (parsedPin.length === 8) {
                const basePin = parsedPin.substring(0, 4);
                const persPin = parsedPin.substring(4, 8);
                const matchedUser = systemUsers.value[basePin];
                
                if (matchedUser) {
                    if (!matchedUser.personalPin) {
                        pending2FAUserPin.value = basePin;
                        setup2FA.value.isOpen = true;
                        setup2FA.value.pin1 = '';
                        setup2FA.value.pin2 = '';
                    } else if (matchedUser.personalPin === persPin) {
                        finalizeLogin(matchedUser, basePin);
                    } else {
                        showAlert("Incorrect Personal PIN. Access Denied.");
                    }
                } else {
                    showAlert("Unrecognized Admin PIN. Access Denied.");
                }
            } 
            else if (parsedPin.length === 4) {
                const matchedUser = systemUsers.value[parsedPin];
                if (matchedUser) {
                    if (matchedUser.personalPin) {
                        showAlert("Sign-in requires your 8-digit PIN: your 4-digit Admin PIN followed by your 4-digit Personal PIN.");
                    } else {
                        pending2FAUserPin.value = parsedPin;
                        setup2FA.value.isOpen = true;
                        setup2FA.value.pin1 = '';
                        setup2FA.value.pin2 = '';
                    }
                } else {
                    showAlert("Incorrect Admin PIN. Access Denied.");
                }
            } else {
                showAlert("Please enter your 8-digit PIN to sign in. First-time sign-in: enter your 4-digit Admin PIN.");
            }
            pinInput.value = '';
            nextTick(() => lucide.createIcons());
        };

        const verifyPersonalPinLogin = () => {
            const basePin = pending2FAUserPin.value;
            const persPin = verify2FA.value.personalPinInput.trim();
            const matchedUser = systemUsers.value[basePin];

            if (!matchedUser) {
                cancel2FALayer();
                return showAlert("Session expired or user not found. Please enter your Admin PIN again.");
            }
            if (persPin.length !== 4 || isNaN(persPin)) {
                return showAlert("Please enter your 4-digit Personal PIN.");
            }
            if (matchedUser.personalPin === persPin) {
                verify2FA.value.isOpen = false;
                verify2FA.value.personalPinInput = '';
                pending2FAUserPin.value = '';
                finalizeLogin(matchedUser, basePin);
            } else {
                verify2FA.value.personalPinInput = '';
                showAlert("Incorrect Personal PIN for " + matchedUser.name + ". Access Denied.");
            }
        };

        const cancel2FALayer = () => {
            setup2FA.value.isOpen = false;
            setup2FA.value.pin1 = '';
            setup2FA.value.pin2 = '';
            verify2FA.value.isOpen = false;
            verify2FA.value.personalPinInput = '';
            pending2FAUserPin.value = '';
            pinInput.value = '';
            nextTick(() => lucide.createIcons());
        };

        const save2FASetup = () => {
            if (setup2FA.value.pin1.length !== 4 || isNaN(setup2FA.value.pin1)) {
                return showAlert("Personal PIN must be exactly 4 digits.");
            }
            if (setup2FA.value.pin1 !== setup2FA.value.pin2) {
                return showAlert("PINs do not match. Please try again.");
            }
            
            const basePin = pending2FAUserPin.value;
            systemUsers.value[basePin].personalPin = setup2FA.value.pin1;
            
            setup2FA.value.isOpen = false;
            pending2FAUserPin.value = '';
            saveGlobalSettings();
            logAction("2FA Setup", `User configured their 4-digit personal PIN for the first time.`);
            finalizeLogin(systemUsers.value[basePin], basePin);
        };

        const quickLogin = (pinOrRole) => {
            let pin = pinOrRole;
            let user = systemUsers.value[pinOrRole];
            if (!user) {
                const entry = Object.entries(systemUsers.value).find(([k, u]) => u.role === pinOrRole);
                if (entry) {
                    pin = entry[0];
                    user = entry[1];
                }
            }
            if (user) {
                finalizeLogin(user, pin);
            }
        };

        const saveGlobalSettings = async () => {
            if (!isDbConnected.value || !auth.currentUser) return;
            try {
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), {
                    systemUsers: systemUsers.value,
                    pinResetVersion: PIN_RESET_VERSION,
                    extensions: extensions.value,
                    employees: employees.value
                }, { merge: true });
            } catch (e) {
                console.error("Global save error:", e);
            }
        };

        const addEmployee = () => {
            if (!newEmp.value.first.trim() || !newEmp.value.last.trim()) return showAlert("Please enter both a first and last name.");

            const assignedSites = [];
            if (newEmp.value.siteRB) assignedSites.push('Red Bluff');
            if (newEmp.value.siteRD) assignedSites.push('Redding');

            if (assignedSites.length === 0) {
                return showAlert("Please select at least one site location for this employee.");
            }

            employees.value.push({
                id: 'emp_' + Date.now() + Math.random().toString(36).substring(2, 9),
                firstName: newEmp.value.first.trim(),
                lastName: newEmp.value.last.trim(),
                isDriver: newEmp.value.isDriver,
                isManager: newEmp.value.isManager,
                tempId: newEmp.value.tempId ? newEmp.value.tempId.trim() : '',
                sites: assignedSites
            });
            logAction("Added Employee", `Added ${newEmp.value.first.trim()} ${newEmp.value.last.trim()} to store roster (${assignedSites.join(', ')}).`);
            newEmp.value = { first: '', last: '', tempId: '', isDriver: false, isManager: false, siteRB: true, siteRD: true };
            saveGlobalSettings();
            saveState();
        };

        const toggleEmployeeSite = (emp, site) => {
            if (!emp.sites || !Array.isArray(emp.sites)) {
                emp.sites = ['Red Bluff', 'Redding'];
            }
            if (emp.sites.includes(site)) {
                if (emp.sites.length === 1) {
                    return showAlert("An employee must belong to at least one site location.");
                }
                emp.sites = emp.sites.filter(s => s !== site);
            } else {
                emp.sites.push(site);
            }
            logAction("Updated Employee Site Access", `Updated site access for ${emp.firstName} ${emp.lastName}: ${emp.sites.join(', ')}`);
            saveGlobalSettings();
            saveState();
        };

        const removeEmployee = (id) => {
            const target = employees.value.find(e => e.id === id);
            showConfirm(`Remove ${target ? target.firstName + ' ' + target.lastName : 'this employee'} from the roster?`, () => {
                employees.value = employees.value.filter(e => e.id !== id);
                logAction("Removed Employee", `Removed ${target ? target.firstName + ' ' + target.lastName : id} from store roster.`);
                saveGlobalSettings();
                saveState();
            });
        };

        const clearData = () => {
            showConfirm(`Are you sure you want to clear all hours and tip pools for the current active pay period (${formattedPayPeriod.value})? The month is archived first, so its totals stay in the Multi-Year Ledger.`, () => {
                requireDevPin(`Reset Pay Period Data (${formattedPayPeriod.value})`, () => {
                    const archiveResult = archiveMonthRecord();
                    dailyData.value = createEmptyDailyData(31);
                    logAction("Cleared Month Data", `DEV PIN authorized wiping all active hours and tip pools for ${formattedPayPeriod.value}.` + (archiveResult === 'archived' ? ' Month was archived first.' : ''));
                    saveState();
                });
            });
        };

        const nukeAllData = () => {
            showConfirm(`CRITICAL WARNING: This will permanently erase ALL current daily data AND ALL historical multi-year archives for ${activeSite.value}. Are you absolutely sure?`, () => {
                requireDevPin(`Nuke All Active & Historical Data (${activeSite.value})`, () => {
                    dailyData.value = createEmptyDailyData(31);
                    yearlyArchives.value = {};
                    auditLogs.value = [];
                    logAction("System Nuke", `DEV PIN authorized completely wiping all live and archived data for ${activeSite.value}.`);
                    saveState();
                    showAlert("All site data and archives have been reset.");
                });
            });
        };

        const downloadExcelFile = (wb, fileName) => {
            const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([wbout], { type: 'application/octet-stream' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            document.body.appendChild(a);
            a.style.display = 'none';
            a.href = url;
            a.download = fileName;
            a.click();
            setTimeout(() => {
                URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }, 1000);
        };

        const buildDailyBreakdownSheet = (titleText, daysArray, calcTipsArray, payoutsMap, totalPoolVal, totalVarianceVal) => {
            const mDailyData = [[titleText], [], ['--- TIP DISTRIBUTION ($) ---']];
            const mTipsHeader = ['Last Name', 'First Name'];
            for (let d = 1; d <= 31; d++) mTipsHeader.push(`Day ${d}`);
            mTipsHeader.push('Month Total');
            mDailyData.push(mTipsHeader);

            const mDailyPoolRow = ['Daily Tip Pool ->', ''];
            for (let d = 1; d <= 31; d++) {
                mDailyPoolRow.push(daysArray[d - 1]?.pool || 0);
            }
            mDailyPoolRow.push(totalPoolVal || 0);
            mDailyData.push(mDailyPoolRow);

            sortedEmployees.value.forEach(emp => {
                const empRow = [emp.lastName, formatFirstName(emp)];
                for (let d = 1; d <= 31; d++) {
                    empRow.push(calcTipsArray?.[d - 1]?.tips?.[emp.id] || 0);
                }
                empRow.push(payoutsMap?.[emp.id] || 0);
                mDailyData.push(empRow);
            });

            const mVarRow = ['Daily Variance ->', ''];
            for (let d = 1; d <= 31; d++) {
                mVarRow.push(calcTipsArray?.[d - 1]?.variance || 0);
            }
            mVarRow.push(totalVarianceVal || 0);
            mDailyData.push(mVarRow);

            mDailyData.push([], [], ['--- HOURS WORKED (h) ---']);
            const mHoursHeader = ['Last Name', 'First Name'];
            for (let d = 1; d <= 31; d++) mHoursHeader.push(`Day ${d}`);
            mHoursHeader.push('Month Total');
            mDailyData.push(mHoursHeader);

            sortedEmployees.value.forEach(emp => {
                const empRow = [emp.lastName, formatFirstName(emp)];
                let monthHours = 0;
                for (let d = 1; d <= 31; d++) {
                    const h = parseFloat(daysArray[d - 1]?.hours?.[emp.id]) || 0;
                    empRow.push(h);
                    monthHours += h;
                }
                empRow.push(monthHours);
                mDailyData.push(empRow);
            });

            const monthDrivers = sortedEmployees.value.filter(e => e.isDriver);
            if (monthDrivers.length > 0) {
                mDailyData.push([], [], ['--- DRIVER DIRECT TIPS ($) ---']);
                const mDrvHeader = ['Last Name', 'First Name'];
                for (let d = 1; d <= 31; d++) mDrvHeader.push(`Day ${d}`);
                mDrvHeader.push('Month Total');
                mDailyData.push(mDrvHeader);

                monthDrivers.forEach(drv => {
                    const drvRow = [drv.lastName, formatFirstName(drv)];
                    let monthDrvTips = 0;
                    for (let d = 1; d <= 31; d++) {
                        const dt = parseFloat(daysArray[d - 1]?.driverTips?.[drv.id]) || 0;
                        drvRow.push(dt);
                        monthDrvTips += dt;
                    }
                    drvRow.push(monthDrvTips);
                    mDailyData.push(drvRow);
                });
            }
            return mDailyData;
        };

        const exportToExcel = () => {
            try {
                const wb = XLSX.utils.book_new();
                const wsData = [
                    [`RR Sundial ${activeSite.value} LLC - Tip Tracker`],
                    [`Pay Period: ${formattedPayPeriod.value}`],
                    ['Total Tip Pool:', masterTotalTips.value, 'Total Distributed:', masterTotalDistributed.value],
                    [],
                    ['Last Name', 'First Name', 'Final Total Payout ($)']
                ];
                sortedEmployees.value.forEach(emp => {
                    wsData.push([emp.lastName, formatFirstName(emp), monthlyStats.value.finalPayouts[emp.id] || 0]);
                });
                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Tips Summary');

                const breakdownData = buildDailyBreakdownSheet(
                    `RR Sundial ${activeSite.value} LLC - ${formattedPayPeriod.value} Detailed Daily Breakdown`,
                    dailyData.value,
                    calculatedTips.value,
                    monthlyStats.value.finalPayouts,
                    masterTotalTips.value,
                    masterTotalVariance.value
                );
                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(breakdownData), 'Detailed Daily Breakdown');

                downloadExcelFile(wb, `Sundial_${activeSite.value.replace(/\s+/g, '_')}_${currentPayPeriod.value}.xlsx`);
            } catch (e) {
                console.error(e);
                showAlert("Failed to export Excel workbook.");
            }
        };

        const exportHistoricalLedger = () => {
            try {
                const wb = XLSX.utils.book_new();
                const yearsToExport = availableArchiveYears.value;

                yearsToExport.forEach(year => {
                    const yrDisplayData = getYearDisplayData(year);
                    const yrSummary = getYearlySummary(year);
                    const myData = [
                        [`RR Sundial ${activeSite.value} LLC - Multi-Year Master Ledger (${year})`],
                        ['YTD Total Tip Pool:', yrSummary.totalPool, 'YTD Distributed:', yrSummary.totalDistributed],
                        []
                    ];

                    const myHeader = ['Last Name', 'First Name'];
                    for (let m = 1; m <= 12; m++) myHeader.push(getMonthName(m));
                    myHeader.push('YTD Total Tips ($)', 'YTD Total Hours (h)');
                    myData.push(myHeader);

                    const myPoolRow = ['Monthly Tip Pool ->', ''];
                    for (let m = 1; m <= 12; m++) {
                        myPoolRow.push(yrDisplayData[m]?.pool || 0);
                    }
                    myPoolRow.push(yrSummary.totalPool, '');
                    myData.push(myPoolRow);

                    sortedEmployees.value.forEach(emp => {
                        const empRow = [emp.lastName, formatFirstName(emp)];
                        let ytdTips = 0;
                        let ytdHours = 0;
                        for (let m = 1; m <= 12; m++) {
                            const mTips = yrDisplayData[m]?.payouts?.[emp.id] || 0;
                            const mHrs = yrDisplayData[m]?.hours?.[emp.id] || 0;
                            empRow.push(mTips);
                            ytdTips += mTips;
                            ytdHours += mHrs;
                        }
                        empRow.push(ytdTips, ytdHours);
                        myData.push(empRow);
                    });

                    myData.push([]);
                    const myVarianceRow = ['Monthly Rounding Variance', ''];
                    for (let m = 1; m <= 12; m++) {
                        myVarianceRow.push(yrDisplayData[m]?.variance || 0);
                    }
                    myVarianceRow.push(yrSummary.totalVariance, '');
                    myData.push(myVarianceRow);

                    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(myData), `Year ${year}`);

                    for (let m = 1; m <= 12; m++) {
                        const mDataObj = yrDisplayData[m];
                        if (mDataObj && mDataObj.dailyData && mDataObj.dailyData.length > 0 && (mDataObj.isLive || yearlyArchives.value[year]?.[m])) {
                            const mName = getMonthName(m);
                            const mDailyData = buildDailyBreakdownSheet(
                                `RR Sundial ${activeSite.value} LLC - ${mName} ${year} Detailed Daily Breakdown`,
                                mDataObj.dailyData,
                                mDataObj.calculatedTips,
                                mDataObj.payouts,
                                mDataObj.pool,
                                mDataObj.variance
                            );
                            const sheetName = `${mName.slice(0, 3)} ${year}`.slice(0, 31);
                            XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mDailyData), sheetName);
                        }
                    }
                });
                downloadExcelFile(wb, `Sundial_${activeSite.value.replace(/\s+/g, '_')}_Historical_Master_Ledger.xlsx`);
            } catch (e) {
                console.error(e);
                showAlert("Failed to export Historical Master Ledger.");
            }
        };
        const generateCustomDateReport = () => {
            if (!payrollStartDate.value || !payrollEndDate.value) {
                return showAlert("Please select both a start date and an end date.");
            }

            try {
                const dStart = new Date(payrollStartDate.value + 'T00:00:00');
                const dEnd = new Date(payrollEndDate.value + 'T23:59:59');

                const wb = XLSX.utils.book_new();
                const wsData = [
                    [`RR Sundial ${activeSite.value} LLC - Payroll / Custom Date Report`],
                    [`Date Range: ${payrollStartDate.value} to ${payrollEndDate.value}`],
                    [],
                    ['Last Name', 'First Name', 'Total Hours Worked', 'Total Tips Earned ($)']
                ];

                const empTotals = {};
                sortedEmployees.value.forEach(emp => { empTotals[emp.id] = { hours: 0, tips: 0 }; });

                const processMonthData = (year, month, mData) => {
                    if (!mData || !mData.dailyData) return;
                    for (let d = 0; d < mData.dailyData.length; d++) {
                        const currentDay = new Date(year, month - 1, d + 1);
                        if (currentDay >= dStart && currentDay <= dEnd) {
                            const dayObj = mData.dailyData[d];
                            const calcObj = mData.calculatedTips ? mData.calculatedTips[d] : null;

                            if (dayObj && dayObj.hours) {
                                Object.keys(dayObj.hours).forEach(empId => {
                                    if (empTotals[empId]) empTotals[empId].hours += parseFloat(dayObj.hours[empId]) || 0;
                                });
                            }
                            if (calcObj && calcObj.tips) {
                                Object.keys(calcObj.tips).forEach(empId => {
                                    if (empTotals[empId]) empTotals[empId].tips += parseFloat(calcObj.tips[empId]) || 0;
                                });
                            }
                            if (dayObj && dayObj.driverTips) {
                                Object.keys(dayObj.driverTips).forEach(empId => {
                                    if (empTotals[empId]) empTotals[empId].tips += parseFloat(dayObj.driverTips[empId]) || 0;
                                });
                            }
                        }
                    }
                };

                Object.keys(yearlyArchives.value).forEach(yKey => {
                    const yNum = parseInt(yKey, 10);
                    Object.keys(yearlyArchives.value[yKey]).forEach(mKey => {
                        const mNum = parseInt(mKey, 10);
                        processMonthData(yNum, mNum, yearlyArchives.value[yKey][mKey]);
                    });
                });

                if (currentPayPeriod.value) {
                    const [currYr, currM] = currentPayPeriod.value.split('-');
                    if (!yearlyArchives.value[currYr]?.[parseInt(currM, 10)]) {
                        processMonthData(parseInt(currYr, 10), parseInt(currM, 10), {
                            dailyData: dailyData.value,
                            calculatedTips: calculatedTips.value
                        });
                    }
                }

                let grandHours = 0;
                let grandTips = 0;
                sortedEmployees.value.forEach(emp => {
                    const t = empTotals[emp.id];
                    if (t && (t.hours > 0 || t.tips > 0)) {
                        wsData.push([emp.lastName, formatFirstName(emp), t.hours, t.tips]);
                        grandHours += t.hours;
                        grandTips += t.tips;
                    }
                });

                wsData.push([]);
                wsData.push(['GRAND TOTALS', '', grandHours, grandTips]);

                XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(wsData), 'Payroll Report');
                downloadExcelFile(wb, `Sundial_${activeSite.value.replace(/\s+/g, '_')}_DateRange_Report.xlsx`);
                showPayrollModal.value = false;
            } catch (err) {
                console.error(err);
                showAlert("Error generating custom report.");
            }
        };

        const generateMockData = () => {
            showConfirm("DEV MODE: Overwrite the current active period with 31 days of random mock data?", () => {
                if (employees.value.length === 0) {
                    employees.value = [
                        { id: 'mock_1', lastName: 'Doe', firstName: 'John', isDriver: false, isManager: false },
                        { id: 'mock_2', lastName: 'Smith', firstName: 'Jane', isDriver: true, isManager: false },
                        { id: 'mock_3', lastName: 'Manager', firstName: 'Test', isDriver: false, isManager: true }
                    ];
                }
                const newDailyData = createEmptyDailyData(numDays.value);
                for (let d = 0; d < numDays.value; d++) {
                    newDailyData[d].pool = Math.floor(Math.random() * 701) + 200;
                    employees.value.forEach(emp => {
                        if (Math.random() > 0.25) {
                            const possibleHours = [4, 4.5, 5, 6, 7, 7.5, 8, 8.5, 9, 10];
                            newDailyData[d].hours[emp.id] = possibleHours[Math.floor(Math.random() * possibleHours.length)];
                            if (emp.isDriver) {
                                newDailyData[d].driverTips[emp.id] = Math.floor(Math.random() * 41) + 5;
                            }
                        }
                    });
                }
                dailyData.value = newDailyData;
                logAction("Generated Mock Data", "Dev injected a full month of random mock data.");
                saveState();
                showAlert("31 days of random mock data generated successfully!");
            });
        };

        const applySnapshot = (data) => {
            const currentDataStr = JSON.stringify({
                dailyData: dailyData.value,
                numDays: numDays.value,
                auditLogs: auditLogs.value,
                currentPayPeriod: currentPayPeriod.value,
                yearlyArchives: yearlyArchives.value
            });
            
            const newDataStr = JSON.stringify({
                dailyData: data.dailyData || createEmptyDailyData(31),
                numDays: data.numDays || 31,
                auditLogs: data.auditLogs || [],
                currentPayPeriod: data.currentPayPeriod || '',
                yearlyArchives: data.yearlyArchives || {}
            });

            if (currentDataStr === newDataStr) return;

            numDays.value = data.numDays || 31;
            let loadedData = data.dailyData || createEmptyDailyData(31);
            if (loadedData.length < 31) {
                const padding = createEmptyDailyData(31 - loadedData.length);
                loadedData = [...loadedData, ...padding];
            }
            dailyData.value = ensureThirtyOneDays(loadedData);
            auditLogs.value = data.auditLogs || [];
            if (data.currentPayPeriod) currentPayPeriod.value = data.currentPayPeriod;
            yearlyArchives.value = data.yearlyArchives || {};
            
            remoteStateHash = newDataStr;
        };

        const saveState = async () => {
            if (isUndoing || isSwitchingSites || !isDbConnected.value || !auth.currentUser) return;
            
            const payload = {
                dailyData: dailyData.value, 
                numDays: numDays.value, 
                auditLogs: auditLogs.value,
                currentPayPeriod: currentPayPeriod.value,
                yearlyArchives: yearlyArchives.value
            };

            const payloadStr = JSON.stringify(payload);
            if (payloadStr === remoteStateHash) return;

            try {
                const siteId = activeSite.value.replace(/\s+/g, '').toLowerCase();
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_sites', siteId), payload);
                remoteStateHash = payloadStr;
            } catch (e) {
                console.error("Failed to push data to cloud:", e);
            }
        };

        const pushHistory = () => {
            if (isUndoing || isSwitchingSites) return;
            const snap = JSON.stringify({ e: employees.value, d: dailyData.value, n: numDays.value, p: currentPayPeriod.value });
            if (historyIndex.value < history.value.length - 1) history.value = history.value.slice(0, historyIndex.value + 1);
            if (history.value.length > 0 && history.value[historyIndex.value] === snap) return;
            history.value.push(snap);
            if (history.value.length > 30) history.value.shift();
            historyIndex.value = history.value.length - 1;
            saveState();
        };

        let historyDebounceTimer = null;
        watch([dailyData, numDays, currentPayPeriod], () => {
            if (historyDebounceTimer) clearTimeout(historyDebounceTimer);
            historyDebounceTimer = setTimeout(() => {
                pushHistory();
            }, 400);
        }, { deep: true });

        const undo = () => {
            if (historyIndex.value > 0) {
                isUndoing = true; historyIndex.value--;
                const snap = JSON.parse(history.value[historyIndex.value]);
                employees.value = snap.e || employees.value; 
                
                let loadedData = snap.d;
                if (loadedData.length < 31) {
                    const padding = createEmptyDailyData(31 - loadedData.length);
                    loadedData = [...loadedData, ...padding];
                }
                dailyData.value = ensureThirtyOneDays(loadedData);
                
                numDays.value = 31;
                if (snap.p) currentPayPeriod.value = snap.p;
                saveState();
                setTimeout(() => isUndoing = false, 50);
            }
        };

        const loadSiteData = () => {
            if (!isDbConnected.value || !auth.currentUser) return;
            
            if (unsubscribeSite) unsubscribeSite();
            const siteId = activeSite.value.replace(/\s+/g, '').toLowerCase();
            
            unsubscribeSite = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_sites', siteId), (docSnap) => {
                if (docSnap.exists()) {
                    applySnapshot(docSnap.data());
                } else {
                    numDays.value = 31;
                    dailyData.value = createEmptyDailyData(31);
                    auditLogs.value = [];
                    yearlyArchives.value = {};
                }
                
                history.value = [];
                historyIndex.value = -1;
                isSwitchingSites = false;
                pushHistory();
                nextTick(() => lucide.createIcons());
            }, (error) => console.error("Error fetching site state:", error));
        };

        const initAuth = async () => {
            try {
                await signInAnonymously(auth);
            } catch (e) {
                console.error("Auth Error:", e);
                if (e.code === 'auth/admin-restricted-operation' || e.code === 'auth/operation-not-allowed') {
                    showAlert("Firebase Auth Error: Please ensure 'Anonymous' Sign-In is enabled in your Firebase Console (Build -> Authentication -> Sign-in method).");
                }
            }
        };

        onMounted(async () => {
            const lastSite = localStorage.getItem('sundial-last-site');
            if (lastSite && (lastSite === 'Red Bluff' || lastSite === 'Redding')) activeSite.value = lastSite;
            
            await initAuth();
            if (!auth.currentUser) {
                showAlert("Failed to authenticate with cloud database.");
                return;
            }

            // Global settings listener (Loads systemUsers, extensions, and the shared employee roster)
            onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.extensions) extensions.value = data.extensions;
                    if (data.employees) employees.value = sanitizeEmployees(data.employees);

                    if (data.pinResetVersion !== PIN_RESET_VERSION) {
                        const resetUsers = { ...defaultSystemUsers };
                        if (data.systemUsers && typeof data.systemUsers === 'object') {
                            Object.keys(data.systemUsers).forEach(pin => {
                                resetUsers[pin] = {
                                    ...data.systemUsers[pin],
                                    personalPin: null
                                };
                            });
                        }
                        Object.keys(defaultSystemUsers).forEach(pin => {
                            resetUsers[pin] = {
                                ...(resetUsers[pin] || defaultSystemUsers[pin]),
                                role: defaultSystemUsers[pin].role,
                                access: defaultSystemUsers[pin].access,
                                personalPin: null
                            };
                        });
                        systemUsers.value = resetUsers;
                        setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), {
                            systemUsers: resetUsers,
                            pinResetVersion: PIN_RESET_VERSION
                        }, { merge: true });
                    } else if (data.systemUsers) {
                        systemUsers.value = data.systemUsers;
                    }
                } else {
                    employees.value = defaultInitialEmployees;

                    setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'sundial_globals', 'settings'), {
                        systemUsers: defaultSystemUsers,
                        pinResetVersion: PIN_RESET_VERSION,
                        extensions: [],
                        employees: defaultInitialEmployees
                    });
                }
            }, (error) => console.error("Global Setting fetch error:", error));

            isDbConnected.value = true;
            loadSiteData();
            nextTick(() => lucide.createIcons());
            
            window.addEventListener('mousemove', resetTimerActivity);
            window.addEventListener('keydown', (e) => {
                resetTimerActivity();
                if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); } 
            });
            
            window.addEventListener('message', (event) => {
                if (event.data && event.data.type === 'SUNDIAL_REQUEST_DATA') {
                    syncDataToExtension();
                }
            });
        });

        watch(activeTab, () => nextTick(() => lucide.createIcons()));

        return {
            isDbConnected, activeSite, switchSite, numDays, employees, sortedAllEmployees, sortedEmployees, driverEmployees, dailyData, activeTab, masterDisplayMode,
            showEmployeeModal, showPermissionsModal, showExtensionModal, showPayrollModal, showTimeoutModal,
            newEmp, newUserAuth, editingPin, historyIndex, calculatedTips, monthlyStats, carryInVariance, varianceSettlement, rememberPeriod,
            archiveEdit, archiveHistory, openArchiveEditor, closeArchiveEditor, saveArchiveEdit, openArchiveHistory, closeArchiveHistory, auditSummary,
            masterTotalTips, masterTotalDistributed, masterTotalVariance,
            getDailyActiveEmployees, getDailyActiveDrivers, toggleEmployeeSite,
            addEmployee, removeEmployee, clearData, nukeAllData, exportToExcel, undo, pushHistory, generateMockData, quickLogin,
            formatCurrency, formatCurrencyBlanks, getHourInputClass, getDriverTipInputClass,
            modal, closeModal, confirmModal, devPinModal, requireDevPin, closeDevPinModal, confirmDevPinModal, formatFirstName, isFullTimeId,
            loggedInUser, isManagerUnlocked, currentUserAccess, isDevUser, hasPermissionAccess, hasRoleAccess, pinInput, handleLogin, forceLock,
            systemUsers, saveSystemUser, editSystemUser, cancelEdit, removeSystemUser, resetPersonalPin, resetAllUserPins, ROLE_TIERS, currentUserRoleLevel, availableRolesToAssign, getRoleBadgeClass,
            setup2FA, verify2FA, pending2FAUserPin, pending2FAUserName, save2FASetup, verifyPersonalPinLogin, cancel2FALayer,
            extensions, activeExtension, activeExtensionIframe, newExtension, isDraggingFile, handleFileDrop, launchExtension, closeExtension, addExtension, removeExtension, syncDataToExtension,
            editingExtension, editExtension, updateExtension, cancelEditExtension,
            showImportModal, isDraggingExcel, isDraggingOCR, isProcessingOCR, ocrStatus, ocrProgress, pastedRawText, handleGlobalPaste, processPastedText, handleExcelDrop, importExcel, handleOCRDrop, importOCR,
            payrollStartDate, payrollEndDate, generateCustomDateReport,
            auditLogs, logAction, clearAuditLog, exportAuditLog,
            timeRemaining, formattedTimeRemaining, extendSession,
            startDrag, onDrag, stopDrag,
            currentPayPeriod, formattedPayPeriod, handlePeriodChange,
            saveState, saveGlobalSettings,
            yearlyArchives, selectedArchiveYear, multiYearDisplayMode, availableArchiveYears, getMonthName, addNewYearTab, getYearlySummary, getEmployeeYTDTotal, archiveCurrentMonth, exportHistoricalLedger,
            selectedArchivedMonthDetail, archivedMonthDisplayMode, viewArchivedMonthDetail, closeArchivedMonthDetail,
            scrollToMonth, isCurrentPayPeriodMonth, getMonthDisplayData,
            activeYearDisplayData, activeYearSummary, activeYearEmployeeYTD,
            refreshIcons
        };
    }
});

app.mount('#app');
