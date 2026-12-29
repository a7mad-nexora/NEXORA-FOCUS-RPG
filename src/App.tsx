import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import {
  Sparkles, Home, User, Bell, Settings, Zap, Trophy, Flame,
  CheckCircle2, Circle, RotateCcw, Globe, Download, Award, Check,
  Target, Edit3, Activity, Play, Pause, Share2, Timer, Lock, Trash2,
  ShoppingBag, Plus, BarChart3, CalendarDays, ListTodo
} from 'lucide-react';

const STORAGE_KEY = 'nexora_mvp_v4';
const FOCUS_SECONDS = 25 * 60;
const TIMER_NOTIF_ID = 1001;
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.nexora.focusrpg';

const AVATARS = ['🚀', '⚡', '🌌', '🧠', '🛡️', '👑', '🔮', '🎯'];

const THEMES = [
  { id: 'cyber', price: 0, primary: '#00D2FF', secondary: '#8A2BE2', ar: 'سايبر أزرق', en: 'Cyber Blue' },
  { id: 'ember', price: 80, primary: '#F97316', secondary: '#DC2626', ar: 'لهب التركيز', en: 'Focus Ember' },
  { id: 'emerald', price: 120, primary: '#10B981', secondary: '#06B6D4', ar: 'زمردي هادئ', en: 'Calm Emerald' },
  { id: 'gold', price: 200, primary: '#F59E0B', secondary: '#A855F7', ar: 'نخبة الذهب', en: 'Elite Gold' }
];

const EVOLUTION_STAGES = [
  { minLevel: 1, ar: 'الظل المستيقظ', en: 'Awakened Shade' },
  { minLevel: 2, ar: 'صاعد الأفق', en: 'Umbral Ascendant' },
  { minLevel: 4, ar: 'فارس التركيز', en: 'Focus Knight' },
  { minLevel: 7, ar: 'حارس الزمن', en: 'Time Warden' },
  { minLevel: 10, ar: 'مهندس المستقبل', en: 'Apex Architect' },
  { minLevel: 15, ar: 'أسطورة الانضباط', en: 'Discipline Legend' },
  { minLevel: 20, ar: 'سيد NEXORA', en: 'NEXORA Sovereign' }
];

const DAILY_CHALLENGES_DEF = [
  {
    id: 'ch_focus_25',
    xp: 40,
    coins: 15,
    timerLocked: true,
    ar: { title: 'جلسة تركيز عميق (25 دقيقة)', desc: 'يفتح تلقائياً عند انتهاء المؤقت بالأعلى.' },
    en: { title: 'Deep Focus Session (25m)', desc: 'Unlocks automatically when the timer finishes.' }
  },
  {
    id: 'ch_plan_3',
    xp: 30,
    coins: 10,
    timerLocked: false,
    ar: { title: 'رتب أولويات اليوم (3 مهام)', desc: 'حدد أهم 3 أهداف تريد إنجازها اليوم.' },
    en: { title: 'Plan Top 3 Priorities', desc: 'Define the 3 most important goals for today.' }
  },
  {
    id: 'ch_hydrate',
    xp: 20,
    coins: 5,
    timerLocked: false,
    ar: { title: 'استراحة صحية وترطيب', desc: 'اشرب كوب ماء وخذ استراحة بصرية لدقيقتين.' },
    en: { title: 'Healthy Break & Hydrate', desc: 'Drink water and rest your eyes for 2 minutes.' }
  }
];

const WEEKLY_QUESTS_DEF = [
  {
    id: 'wk_focus_100',
    target: 100,
    metric: 'focusMinutes' as const,
    xp: 120,
    coins: 50,
    ar: { title: '100 دقيقة تركيز هذا الأسبوع', desc: 'أكمل 4 جلسات تركيز عميق.' },
    en: { title: '100 Focus Minutes This Week', desc: 'Complete 4 deep focus sessions.' }
  },
  {
    id: 'wk_tasks_5',
    target: 5,
    metric: 'tasksDone' as const,
    xp: 90,
    coins: 35,
    ar: { title: 'أنجز 5 مهام شخصية', desc: 'أضف مهامك وأنهها من تبويب المهام.' },
    en: { title: 'Finish 5 Custom Tasks', desc: 'Add and complete tasks in the Tasks tab.' }
  }
];

const BADGES_DEF = [
  { id: 'b_pioneer', reqXp: 0, reqStreak: 0, icon: '🌌', ar: { title: 'رائد البداية', desc: 'بدأت رحلتك في NEXORA.' }, en: { title: 'Pioneer', desc: 'Started your NEXORA journey.' } },
  { id: 'b_spark', reqXp: 50, reqStreak: 0, icon: '⚡', ar: { title: 'شرارة الإنجاز', desc: 'اجمع 50 نقطة XP.' }, en: { title: 'First Spark', desc: 'Earn 50 XP.' } },
  { id: 'b_streak3', reqXp: 0, reqStreak: 3, icon: '🔥', ar: { title: 'شعلة 3 أيام', desc: 'حافظ على سلسلة 3 أيام.' }, en: { title: '3-Day Flame', desc: 'Reach a 3-day streak.' } },
  { id: 'b_level3', reqXp: 200, reqStreak: 0, icon: '🛡️', ar: { title: 'درع الالتزام', desc: 'اجمع 200 نقطة XP.' }, en: { title: 'Iron Shield', desc: 'Earn 200 XP.' } },
  { id: 'b_streak7', reqXp: 0, reqStreak: 7, icon: '⚔️', ar: { title: 'محارب الأسبوع', desc: 'حافظ على سلسلة 7 أيام.' }, en: { title: 'Week Warrior', desc: 'Reach a 7-day streak.' } },
  { id: 'b_xp500', reqXp: 500, reqStreak: 0, icon: '💎', ar: { title: 'عقل ماسي', desc: 'اجمع 500 نقطة XP.' }, en: { title: 'Diamond Mind', desc: 'Earn 500 XP.' } },
  { id: 'b_streak14', reqXp: 0, reqStreak: 14, icon: '🏆', ar: { title: 'سيد العادات', desc: 'حافظ على سلسلة 14 يوماً.' }, en: { title: 'Habit Master', desc: 'Reach a 14-day streak.' } },
  { id: 'b_master', reqXp: 1500, reqStreak: 0, icon: '👑', ar: { title: 'نخبة NEXORA', desc: 'اجمع 1500 نقطة XP.' }, en: { title: 'NEXORA Elite', desc: 'Earn 1500 XP.' } }
];

const getLocalDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getYesterdayLocalKey = (fromDate = new Date()) => {
  const d = new Date(fromDate);
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
};

const getLocalWeekKey = (date = new Date()) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay() || 7;
  d.setDate(d.getDate() + 4 - day);
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const getLast7DaysKeys = () => {
  const keys: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(getLocalDateKey(d));
  }
  return keys;
};

const getLevelInfo = (xp: number) => {
  const level = Math.floor(xp / 100) + 1;
  const currentLevelXp = xp % 100;
  return { level, currentLevelXp, xpToNext: 100 - currentLevelXp, progress: currentLevelXp };
};

const getEvolutionStage = (level: number) => {
  let current = EVOLUTION_STAGES[0];
  for (const s of EVOLUTION_STAGES) if (level >= s.minLevel) current = s;
  return current;
};

const formatTime = (sec: number) => {
  const clamped = Math.max(0, sec);
  const m = Math.floor(clamped / 60).toString().padStart(2, '0');
  const s = (clamped % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

const playCompletionSound = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.35);
    });
  } catch {}
};

type CustomTask = {
  id: string;
  text: string;
  done: boolean;
  rewarded: boolean;
  createdAt: string;
};

type DailyStat = {
  focusMinutes: number;
  tasksDone: number;
};

const defaultState = () => ({
  lang: 'ar' as 'ar' | 'en',
  name: 'لاعب جديد',
  bio: 'أطوّر تركيزي يومياً في NEXORA.',
  avatar: '🚀',
  xp: 0,
  coins: 50,
  streak: 0,
  lastEarnedDate: null as string | null,
  lastResetDate: getLocalDateKey(),
  lastWeekKey: getLocalWeekKey(),
  completedChallengeIds: [] as string[],
  completedWeeklyIds: [] as string[],
  weeklyProgress: { focusMinutes: 0, tasksDone: 0 },
  dailyStats: {} as Record<string, DailyStat>,
  customTasks: [] as CustomTask[],
  ownedThemes: ['cyber'],
  activeTheme: 'cyber',
  notifications: [] as { id: string; title: string; desc: string; read: boolean; time: string }[],
  timerEndAt: null as number | null,
  timerPausedLeft: FOCUS_SECONDS
});

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const today = getLocalDateKey();
        const thisWeek = getLocalWeekKey();
        if (parsed.lastResetDate !== today) {
          parsed.completedChallengeIds = [];
          parsed.lastResetDate = today;
          if (parsed.lastEarnedDate !== getYesterdayLocalKey() && parsed.lastEarnedDate !== today) {
            parsed.streak = 0;
          }
        }
        if (parsed.lastWeekKey !== thisWeek) {
          parsed.lastWeekKey = thisWeek;
          parsed.completedWeeklyIds = [];
          parsed.weeklyProgress = { focusMinutes: 0, tasksDone: 0 };
        }
        return { ...defaultState(), ...parsed };
      }
    } catch {}
    return defaultState();
  });

  const [activeTab, setActiveTab] = useState<'home' | 'tasks' | 'stats' | 'shop' | 'profile' | 'notifications' | 'settings'>('home');
  const [toast, setToast] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({ name: state.name, bio: state.bio, avatar: state.avatar });
  const [newTaskText, setNewTaskText] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());

  const isRtl = state.lang === 'ar';
  const theme = useMemo(() => THEMES.find((t) => t.id === state.activeTheme) || THEMES[0], [state.activeTheme]);
  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);
  const evoStage = useMemo(() => getEvolutionStage(levelInfo.level), [levelInfo.level]);
  const unlockedBadges = useMemo(
    () => BADGES_DEF.filter((b) => state.xp >= b.reqXp && state.streak >= b.reqStreak),
    [state.xp, state.streak]
  );
  const unreadCount = useMemo(() => state.notifications.filter((n) => !n.read).length, [state.notifications]);

  const last7Days = useMemo(() => getLast7DaysKeys(), [state.lastResetDate]);
  const weekFocusTotal = useMemo(
    () => last7Days.reduce((acc, k) => acc + (state.dailyStats[k]?.focusMinutes || 0), 0),
    [last7Days, state.dailyStats]
  );
  const weekTasksTotal = useMemo(
    () => last7Days.reduce((acc, k) => acc + (state.dailyStats[k]?.tasksDone || 0), 0),
    [last7Days, state.dailyStats]
  );
  const maxDayFocus = useMemo(
    () => Math.max(25, ...last7Days.map((k) => state.dailyStats[k]?.focusMinutes || 0)),
    [last7Days, state.dailyStats]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      LocalNotifications.requestPermissions().catch(() => {});
      AdMob.initialize({
        initializeForTesting: true
      })
        .then(() =>
          AdMob.showBanner({
            adId: 'ca-app-pub-3940256099942544/6300978111',
            adSize: BannerAdSize.ADAPTIVE_BANNER,
            position: BannerAdPosition.BOTTOM_CENTER,
            margin: 64,
            isTesting: true
          })
        )
        .catch((err) => {
          showToast('AdMob Error: ' + (err?.message || JSON.stringify(err)));
        });
    }
  }, []);

  const checkMidnightAndWeekReset = useCallback(() => {
    const today = getLocalDateKey();
    const thisWeek = getLocalWeekKey();
    setState((prev: typeof state) => {
      let changed = false;
      let next = { ...prev };
      if (prev.lastResetDate !== today) {
        const keepStreak = prev.lastEarnedDate === getYesterdayLocalKey() || prev.lastEarnedDate === today;
        next.completedChallengeIds = [];
        next.lastResetDate = today;
        next.streak = keepStreak ? prev.streak : 0;
        changed = true;
      }
      if (prev.lastWeekKey !== thisWeek) {
        next.lastWeekKey = thisWeek;
        next.completedWeeklyIds = [];
        next.weeklyProgress = { focusMinutes: 0, tasksDone: 0 };
        changed = true;
      }
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(checkMidnightAndWeekReset, 60000);
    const onVisible = () => { if (document.visibilityState === 'visible') checkMidnightAndWeekReset(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [checkMidnightAndWeekReset]);

  useEffect(() => {
    if (!state.timerEndAt) return;
    const id = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, [state.timerEndAt]);

  const timeLeft = state.timerEndAt
    ? Math.max(0, Math.ceil((state.timerEndAt - nowMs) / 1000))
    : state.timerPausedLeft;

  const grantReward = useCallback(
    (
      xp: number,
      coins: number,
      title: string,
      opts?: { challengeId?: string; weeklyId?: string; earnedTimestamp?: number; addFocusMin?: number; addTaskCount?: number }
    ) => {
      setState((prev: typeof state) => {
        const refDate = opts?.earnedTimestamp ? new Date(opts.earnedTimestamp) : new Date();
        const earnKey = getLocalDateKey(refDate);
        const yestKey = getYesterdayLocalKey(refDate);
        let newStreak = prev.streak;
        let newLastEarned = prev.lastEarnedDate;

        if (!prev.lastEarnedDate || earnKey > prev.lastEarnedDate) {
          newStreak = prev.lastEarnedDate === yestKey ? prev.streak + 1 : prev.lastEarnedDate === earnKey ? prev.streak : 1;
          newLastEarned = earnKey;
        }

        const oldLvl = getLevelInfo(prev.xp).level;
        const newXp = prev.xp + xp;
        const newLvl = getLevelInfo(newXp).level;
        const completed =
          opts?.challengeId && earnKey === getLocalDateKey() && !prev.completedChallengeIds.includes(opts.challengeId)
            ? [...prev.completedChallengeIds, opts.challengeId]
            : prev.completedChallengeIds;

        const completedWeekly =
          opts?.weeklyId && !prev.completedWeeklyIds.includes(opts.weeklyId)
            ? [...prev.completedWeeklyIds, opts.weeklyId]
            : prev.completedWeeklyIds;

        const prevDay = prev.dailyStats[earnKey] || { focusMinutes: 0, tasksDone: 0 };
        const updatedDailyStats = {
          ...prev.dailyStats,
          [earnKey]: {
            focusMinutes: prevDay.focusMinutes + (opts?.addFocusMin || 0),
            tasksDone: prevDay.tasksDone + (opts?.addTaskCount || 0)
          }
        };

        const updatedWeeklyProgress = {
          focusMinutes: prev.weeklyProgress.focusMinutes + (opts?.addFocusMin || 0),
          tasksDone: prev.weeklyProgress.tasksDone + (opts?.addTaskCount || 0)
        };

        const notifTitle = newLvl > oldLvl
          ? (prev.lang === 'ar' ? `مبروك! وصلت للمستوى ${newLvl} 🎉` : `Level Up! Level ${newLvl} 🎉`)
          : title;

        return {
          ...prev,
          xp: newXp,
          coins: prev.coins + coins,
          streak: newStreak,
          lastEarnedDate: newLastEarned,
          completedChallengeIds: completed,
          completedWeeklyIds: completedWeekly,
          dailyStats: updatedDailyStats,
          weeklyProgress: updatedWeeklyProgress,
          notifications: [
            {
              id: `n_${Date.now()}`,
              title: notifTitle,
              desc: `+${xp} XP · +${coins} 🪙`,
              read: false,
              time: refDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            },
            ...prev.notifications
          ].slice(0, 30)
        };
      });
      showToast(isRtl ? `حصلت على +${xp} XP و +${coins} 🪙!` : `Earned +${xp} XP & +${coins} 🪙!`);
    },
    [isRtl]
  );

  const scheduleTimerNotification = async (secondsFromNow: number, isFirstToday: boolean) => {
    if (!Capacitor.isNativePlatform()) return;
    const xpReward = isFirstToday ? 40 : 20;
    const coinReward = isFirstToday ? 15 : 5;
    try {
      await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIF_ID }] });
      await LocalNotifications.schedule({
        notifications: [
          {
            id: TIMER_NOTIF_ID,
            title: isRtl ? 'انتهت جلسة التركيز العميق! 🔥' : 'Deep Focus Complete! 🔥',
            body: isRtl
              ? `ممتاز! افتح NEXORA لاستلام +${xpReward} XP و +${coinReward} عملة.`
              : `Great work! Open NEXORA to claim +${xpReward} XP & +${coinReward} coins.`,
            schedule: { at: new Date(Date.now() + secondsFromNow * 1000), allowWhileIdle: true },
            sound: 'default'
          }
        ]
      });
    } catch {}
  };

  const cancelTimerNotification = async () => {
    if (!Capacitor.isNativePlatform()) return;
    try {
      await LocalNotifications.cancel({ notifications: [{ id: TIMER_NOTIF_ID }] });
    } catch {}
  };

  useEffect(() => {
    if (state.timerEndAt && timeLeft === 0) {
      const finishedAt = state.timerEndAt;
      const isAppVisible = document.visibilityState === 'visible';
      setState((prev: typeof state) => ({ ...prev, timerEndAt: null, timerPausedLeft: FOCUS_SECONDS }));
      if (isAppVisible) playCompletionSound();
      cancelTimerNotification();

      const isFirstToday = !state.completedChallengeIds.includes('ch_focus_25');
      if (isFirstToday) {
        grantReward(40, 15, isRtl ? 'أكملت جلسة تركيز عميق!' : 'Deep Focus Completed!', {
          challengeId: 'ch_focus_25',
          earnedTimestamp: finishedAt,
          addFocusMin: 25
        });
      } else {
        grantReward(20, 5, isRtl ? 'جلسة تركيز إضافية!' : 'Bonus Focus Session!', {
          earnedTimestamp: finishedAt,
          addFocusMin: 25
        });
      }
    }
  }, [state.timerEndAt, timeLeft, state.completedChallengeIds, grantReward, isRtl]);

  const toggleTimer = () => {
    if (state.timerEndAt) {
      const remaining = Math.max(1, Math.ceil((state.timerEndAt - Date.now()) / 1000));
      setState((prev: typeof state) => ({ ...prev, timerEndAt: null, timerPausedLeft: remaining }));
      cancelTimerNotification();
    } else {
      const endAt = Date.now() + state.timerPausedLeft * 1000;
      const isFirstToday = !state.completedChallengeIds.includes('ch_focus_25');
      setNowMs(Date.now());
      setState((prev: typeof state) => ({ ...prev, timerEndAt: endAt }));
      scheduleTimerNotification(state.timerPausedLeft, isFirstToday);
    }
  };

  const resetTimer = () => {
    setState((prev: typeof state) => ({ ...prev, timerEndAt: null, timerPausedLeft: FOCUS_SECONDS }));
    cancelTimerNotification();
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;
    const task: CustomTask = {
      id: `t_${Date.now()}`,
      text,
      done: false,
      rewarded: false,
      createdAt: new Date().toISOString()
    };
    setState((p: typeof state) => ({ ...p, customTasks: [task, ...p.customTasks] }));
    setNewTaskText('');
  };

  const handleToggleTask = (task: CustomTask) => {
    const nextDone = !task.done;
    const shouldReward = nextDone && !task.rewarded;
    setState((p: typeof state) => ({
      ...p,
      customTasks: p.customTasks.map((t) =>
        t.id === task.id ? { ...t, done: nextDone, rewarded: t.rewarded || nextDone } : t
      )
    }));
    if (shouldReward) {
      grantReward(15, 5, isRtl ? `أنجزت: ${task.text}` : `Done: ${task.text}`, { addTaskCount: 1 });
    }
  };

  const handleDeleteTask = (id: string) => {
    setState((p: typeof state) => ({ ...p, customTasks: p.customTasks.filter((t) => t.id !== id) }));
  };

  const handleChallengeClick = (ch: typeof DAILY_CHALLENGES_DEF[number]) => {
    if (state.completedChallengeIds.includes(ch.id)) return;
    if (ch.timerLocked) {
      showToast(isRtl ? 'شغّل مؤقت الـ 25 دقيقة بالأعلى لفتح هذا التحدي!' : 'Run the 25m timer above to unlock this quest!');
      return;
    }
    grantReward(ch.xp, ch.coins, ch[state.lang].title, { challengeId: ch.id });
  };

  const handleClaimWeekly = (wq: typeof WEEKLY_QUESTS_DEF[number]) => {
    if (state.completedWeeklyIds.includes(wq.id)) return;
    const current = state.weeklyProgress[wq.metric];
    if (current < wq.target) return;
    grantReward(wq.xp, wq.coins, wq[state.lang].title, { weeklyId: wq.id });
  };

  const handleBuyOrEquipTheme = (item: typeof THEMES[number]) => {
    if (state.ownedThemes.includes(item.id)) {
      setState((p: typeof state) => ({ ...p, activeTheme: item.id }));
      showToast(isRtl ? `تم تفعيل ثيم ${item.ar}` : `Activated ${item.en} theme`);
      return;
    }
    if (state.coins < item.price) {
      showToast(isRtl ? 'عملاتك غير كافية! أكمل التحديات لربح المزيد.' : 'Not enough coins! Complete quests to earn more.');
      return;
    }
    setState((p: typeof state) => ({
      ...p,
      coins: p.coins - item.price,
      ownedThemes: [...p.ownedThemes, item.id],
      activeTheme: item.id
    }));
    showToast(isRtl ? `تم شراء وتفعيل ثيم ${item.ar}! 🎉` : `Unlocked ${item.en}! 🎉`);
  };

  const handleShare = async () => {
    const text = isRtl
      ? `🚀 وصلت للمستوى ${levelInfo.level} (${evoStage.ar}) بـ ${state.xp} XP وسلسلة ${state.streak} يوم في NEXORA!\nجرّب التطبيق: ${PLAY_STORE_URL}`
      : `🚀 Level ${levelInfo.level} (${evoStage.en}) with ${state.xp} XP & a ${state.streak}-day streak on NEXORA!\nGet the app: ${PLAY_STORE_URL}`;
    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({ title: 'NEXORA — Focus RPG', text, url: PLAY_STORE_URL });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: 'NEXORA', text, url: PLAY_STORE_URL });
        return;
      }
      await navigator.clipboard.writeText(text);
      showToast(isRtl ? 'تم نسخ نص إنجازك مع رابط التطبيق!' : 'Copied achievement text with link!');
    } catch (err: any) {
      const msg = String(err?.message || err || '').toLowerCase();
      if (err?.name === 'AbortError' || msg.includes('cancel') || msg.includes('dismiss')) return;
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(state, null, 2);
    if (Capacitor.isNativePlatform()) {
      Share.share({ title: 'NEXORA Backup', text: dataStr }).catch(() => {});
      return;
    }
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAccount = () => {
    cancelTimerNotification();
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState());
    setShowResetConfirm(false);
    setActiveTab('home');
    showToast(isRtl ? 'تم حذف البيانات والبدء من جديد.' : 'Data cleared.');
  };

  const navItems = [
    { id: 'home', icon: Home, label: isRtl ? 'الرئيسية' : 'Home' },
    { id: 'tasks', icon: ListTodo, label: isRtl ? 'المهام' : 'Tasks' },
    { id: 'stats', icon: BarChart3, label: isRtl ? 'الإحصائيات' : 'Stats' },
    { id: 'shop', icon: ShoppingBag, label: isRtl ? 'المتجر' : 'Shop' },
    { id: 'profile', icon: User, label: isRtl ? 'حسابي' : 'Profile' }
  ] as const;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#04040C] text-slate-100 pb-36" style={{ fontFamily: isRtl ? "'Cairo', sans-serif" : "'Inter', sans-serif" }}>
      <style>{`
        .card { background: rgba(16, 18, 36, 0.78); backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.08); }
        .btn-main { background: linear-gradient(135deg, ${theme.primary}, ${theme.secondary}); }
      `}</style>

      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-max max-w-[90vw] px-4 py-2.5 rounded-2xl card shadow-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-white text-center" style={{ borderColor: `${theme.primary}88` }}>
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.primary }} />
          <span className="leading-snug">{toast}</span>
        </div>
      )}

      <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl btn-main flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
            <div>
              <div className="font-extrabold tracking-wider text-white">NEXORA</div>
              <div className="text-[10px] font-bold" style={{ color: theme.primary }}>FOCUS RPG</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('notifications')} className="relative p-2 rounded-xl card" style={{ color: activeTab === 'notifications' ? theme.primary : '#cbd5e1' }}>
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-purple-600 text-[9px] font-bold text-white flex items-center justify-center">{unreadCount}</span>}
            </button>
            <button onClick={() => setActiveTab('settings')} className="p-2 rounded-xl card" style={{ color: activeTab === 'settings' ? theme.primary : '#cbd5e1' }}>
              <Settings className="w-4 h-4" />
            </button>
            <button onClick={handleShare} className="p-2 rounded-xl card" style={{ color: theme.primary }} title="Share"><Share2 className="w-4 h-4" /></button>
          </div>
        </header>

        {activeTab === 'home' && (
          <>
            <section className="card rounded-3xl p-6 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5" style={{ color: theme.primary }}><Zap className="w-3.5 h-3.5" /> {evoStage[state.lang]}</div>
                <h1 className="text-2xl font-extrabold text-white">{state.name}</h1>
                <div className="text-xs text-slate-400">{state.xp} XP · {levelInfo.xpToNext} {isRtl ? 'للمستوى التالي' : 'to next level'}</div>
                <div className="w-48 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full btn-main transition-all duration-500" style={{ width: `${levelInfo.progress}%` }} /></div>
              </div>
              <div className="w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center shrink-0" style={{ borderColor: `${theme.primary}88` }}>
                <span className="text-[9px] text-slate-400 uppercase">{isRtl ? 'المستوى' : 'LVL'}</span>
                <span className="text-3xl font-extrabold text-white">{levelInfo.level}</span>
              </div>
            </section>

            <section className="card rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: `${theme.primary}44` }}>
              <div>
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2"><Timer className="w-5 h-5" style={{ color: theme.primary }} /> {isRtl ? 'مؤقت التركيز العميق' : 'Deep Focus Timer'}</h2>
                <p className="text-xs text-slate-400 mt-1">{isRtl ? 'صوت وإشعار دقيق حتى لو قفلت الشاشة.' : 'Sound & exact alert even when locked.'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-mono font-extrabold" style={{ color: theme.primary }}>{formatTime(timeLeft)}</span>
                <button onClick={toggleTimer} className="btn-main px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5">
                  {state.timerEndAt ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {state.timerEndAt ? (isRtl ? 'إيقاف' : 'Pause') : (isRtl ? 'ابدأ' : 'Start')}
                </button>
                <button onClick={resetTimer} className="p-2.5 rounded-xl bg-white/10 text-slate-300"><RotateCcw className="w-4 h-4" /></button>
              </div>
            </section>

            <div className="grid grid-cols-3 gap-3">
              <div className="card rounded-2xl p-4 text-center"><Flame className="w-5 h-5 text-amber-400 mx-auto mb-1" /><div className="text-xl font-extrabold">{state.streak}</div><div className="text-[11px] text-slate-400">{isRtl ? 'السلسلة' : 'Streak'}</div></div>
              <div className="card rounded-2xl p-4 text-center"><Trophy className="w-5 h-5 text-purple-400 mx-auto mb-1" /><div className="text-xl font-extrabold">{unlockedBadges.length}/{BADGES_DEF.length}</div><div className="text-[11px] text-slate-400">{isRtl ? 'الشارات' : 'Badges'}</div></div>
              <div className="card rounded-2xl p-4 text-center"><Activity className="w-5 h-5 mx-auto mb-1" style={{ color: theme.primary }} /><div className="text-xl font-extrabold">{state.coins}</div><div className="text-[11px] text-slate-400">{isRtl ? 'العملات' : 'Coins'}</div></div>
            </div>

            <section className="card rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2"><Target className="w-5 h-5" style={{ color: theme.primary }} /> {isRtl ? 'التحديات اليومية' : 'Daily Quests'}</h2>
              {DAILY_CHALLENGES_DEF.map((ch) => {
                const done = state.completedChallengeIds.includes(ch.id);
                const locked = ch.timerLocked && !done;
                return (
                  <button key={ch.id} onClick={() => handleChallengeClick(ch)} className={`w-full text-start p-4 rounded-2xl border flex items-center justify-between gap-3 transition ${done ? 'bg-emerald-500/10 border-emerald-500/30 opacity-80' : 'bg-white/[0.03] border-white/10'}`}>
                    <div className="flex items-start gap-3">
                      {done ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : locked ? <Lock className="w-5 h-5 text-amber-400 shrink-0" /> : <Circle className="w-5 h-5 text-slate-500 shrink-0" />}
                      <div>
                        <div className={`text-sm font-bold ${done ? 'line-through text-emerald-200' : 'text-white'}`}>{ch[state.lang].title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{ch[state.lang].desc}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold shrink-0" style={{ color: theme.primary }}>{done ? (isRtl ? 'مكتمل' : 'Done') : `+${ch.xp} XP`}</span>
                  </button>
                );
              })}
            </section>
          </>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-5">
            <section className="card rounded-3xl p-5 space-y-3">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2"><CalendarDays className="w-5 h-5 text-amber-400" /> {isRtl ? 'التحديات الأسبوعية' : 'Weekly Quests'}</h2>
              {WEEKLY_QUESTS_DEF.map((wq) => {
                const claimed = state.completedWeeklyIds.includes(wq.id);
                const cur = Math.min(wq.target, state.weeklyProgress[wq.metric]);
                const pct = Math.round((cur / wq.target) * 100);
                const ready = cur >= wq.target && !claimed;
                return (
                  <div key={wq.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">{wq[state.lang].title}</div>
                        <div className="text-xs text-slate-400">{wq[state.lang].desc}</div>
                      </div>
                      <button onClick={() => handleClaimWeekly(wq)} disabled={!ready} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${claimed ? 'bg-emerald-500/20 text-emerald-300' : ready ? 'btn-main text-white' : 'bg-white/10 text-slate-400'}`}>
                        {claimed ? (isRtl ? 'تم الاستلام' : 'Claimed') : ready ? (isRtl ? `استلام +${wq.xp} XP` : `Claim +${wq.xp}`) : `${cur}/${wq.target}`}
                      </button>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full btn-main transition-all" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </section>

            <section className="card rounded-3xl p-5 space-y-4">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2"><ListTodo className="w-5 h-5" style={{ color: theme.primary }} /> {isRtl ? 'مهامي الشخصية (+15 XP لكل مهمة)' : 'My Custom Tasks (+15 XP each)'}</h2>
              <form onSubmit={handleAddTask} className="flex gap-2">
                <input
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder={isRtl ? 'أضف مهمة جديدة...' : 'Add a new task...'}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                />
                <button type="submit" className="btn-main px-4 rounded-xl text-white flex items-center justify-center"><Plus className="w-5 h-5" /></button>
              </form>
              <div className="space-y-2">
                {state.customTasks.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">{isRtl ? 'لا توجد مهام بعد. أضف أول مهمة لك!' : 'No tasks yet. Add your first task!'}</p>
                ) : (
                  state.customTasks.map((task) => (
                    <div key={task.id} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                      <button onClick={() => handleToggleTask(task)} className="flex items-center gap-3 text-start flex-1 min-w-0">
                        {task.done ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <Circle className="w-5 h-5 text-slate-500 shrink-0" />}
                        <span className={`text-sm truncate ${task.done ? 'line-through text-slate-400' : 'text-white'}`}>{task.text}</span>
                      </button>
                      <button onClick={() => handleDeleteTask(task.id)} className="p-1.5 text-slate-500 hover:text-rose-400"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="card rounded-2xl p-4 text-center">
                <Timer className="w-5 h-5 mx-auto mb-1" style={{ color: theme.primary }} />
                <div className="text-2xl font-extrabold text-white">{weekFocusTotal}</div>
                <div className="text-[11px] text-slate-400">{isRtl ? 'دقيقة تركيز (آخر 7 أيام)' : 'Focus mins (7d)'}</div>
              </div>
              <div className="card rounded-2xl p-4 text-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                <div className="text-2xl font-extrabold text-white">{weekTasksTotal}</div>
                <div className="text-[11px] text-slate-400">{isRtl ? 'مهمة مكتملة (آخر 7 أيام)' : 'Tasks done (7d)'}</div>
              </div>
            </div>

            <section className="card rounded-3xl p-5 space-y-4">
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5" style={{ color: theme.primary }} />
                {isRtl ? 'نشاط آخر 7 أيام' : 'Last 7 Days Activity'}
              </h2>
              <div className="flex items-end justify-between gap-2 h-40 pt-4">
                {last7Days.map((dayKey) => {
                  const mins = state.dailyStats[dayKey]?.focusMinutes || 0;
                  const heightPct = Math.max(8, Math.round((mins / maxDayFocus) * 100));
                  const label = dayKey.slice(5);
                  return (
                    <div key={dayKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-slate-300">{mins}m</span>
                      <div className="w-full max-w-[32px] bg-white/5 rounded-t-lg overflow-hidden h-full flex items-end">
                        <div className="w-full btn-main rounded-t-lg transition-all duration-500" style={{ height: `${heightPct}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-400">{label}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'shop' && (
          <div className="space-y-4">
            <div className="card rounded-3xl p-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" style={{ color: theme.primary }} />
                  {isRtl ? 'متجر الثيمات' : 'Theme Shop'}
                </h2>
                <p className="text-xs text-slate-400 mt-1">{isRtl ? 'اشترِ ثيمات جديدة باستخدام عملاتك.' : 'Unlock new themes with your coins.'}</p>
              </div>
              <div className="px-3.5 py-2 rounded-2xl bg-white/10 text-sm font-extrabold text-amber-300">
                {state.coins} 🪙
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEMES.map((item) => {
                const owned = state.ownedThemes.includes(item.id);
                const active = state.activeTheme === item.id;
                return (
                  <div key={item.id} className="card rounded-3xl p-4 flex flex-col justify-between gap-4" style={{ borderColor: active ? `${item.primary}aa` : undefined }}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl shrink-0" style={{ background: `linear-gradient(135deg, ${item.primary}, ${item.secondary})` }} />
                      <div>
                        <div className="text-sm font-extrabold text-white">{isRtl ? item.ar : item.en}</div>
                        <div className="text-xs text-slate-400">{item.price === 0 ? (isRtl ? 'مجاني' : 'Free') : `${item.price} 🪙`}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleBuyOrEquipTheme(item)}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : owned ? 'bg-white/10 text-white' : 'btn-main text-white'}`}
                    >
                      {active ? (
                        <><Check className="w-4 h-4" /> {isRtl ? 'مفعّل حالياً' : 'Active'}</>
                      ) : owned ? (
                        isRtl ? 'تفعيل الثيم' : 'Equip Theme'
                      ) : (
                        isRtl ? `شراء (${item.price} 🪙)` : `Buy (${item.price} 🪙)`
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="space-y-5">
            <section className="card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-3xl border border-white/15">
                    {state.avatar}
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-white">{state.name}</h2>
                    <div className="text-xs font-bold" style={{ color: theme.primary }}>
                      {isRtl ? `المستوى ${levelInfo.level} · ${evoStage.ar}` : `Level ${levelInfo.level} · ${evoStage.en}`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setProfileDraft({ name: state.name, bio: state.bio, avatar: state.avatar });
                    setEditingProfile(!editingProfile);
                  }}
                  className="p-2.5 rounded-xl bg-white/10 text-slate-200"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              {!editingProfile ? (
                <p className="text-sm text-slate-300">{state.bio}</p>
              ) : (
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex flex-wrap gap-2">
                    {AVATARS.map((av) => (
                      <button
                        key={av}
                        onClick={() => setProfileDraft((d) => ({ ...d, avatar: av }))}
                        className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border ${profileDraft.avatar === av ? 'bg-white/20 border-white/40' : 'bg-white/5 border-white/10'}`}
                      >
                        {av}
                      </button>
                    ))}
                  </div>
                  <input
                    value={profileDraft.name}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder={isRtl ? 'الاسم' : 'Name'}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <input
                    value={profileDraft.bio}
                    onChange={(e) => setProfileDraft((d) => ({ ...d, bio: e.target.value }))}
                    placeholder={isRtl ? 'نبذة عنك' : 'Bio'}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setEditingProfile(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold">{isRtl ? 'إلغاء' : 'Cancel'}</button>
                    <button
                      onClick={() => {
                        setState((p: typeof state) => ({
                          ...p,
                          name: profileDraft.name.trim() || p.name,
                          bio: profileDraft.bio.trim() || p.bio,
                          avatar: profileDraft.avatar
                        }));
                        setEditingProfile(false);
                        showToast(isRtl ? 'تم حفظ التعديلات!' : 'Profile updated!');
                      }}
                      className="flex-1 py-2.5 rounded-xl btn-main text-xs font-bold text-white"
                    >
                      {isRtl ? 'حفظ' : 'Save'}
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="card rounded-3xl p-5 space-y-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                {isRtl ? `الشارات (${unlockedBadges.length}/${BADGES_DEF.length})` : `Badges (${unlockedBadges.length}/${BADGES_DEF.length})`}
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {BADGES_DEF.map((badge) => {
                  const unlocked = state.xp >= badge.reqXp && state.streak >= badge.reqStreak;
                  return (
                    <div key={badge.id} className={`p-3 rounded-2xl border flex items-center gap-2.5 ${unlocked ? 'bg-white/[0.06] border-white/20' : 'bg-white/[0.02] border-white/5 opacity-50'}`}>
                      <span className="text-2xl">{badge.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{badge[state.lang].title}</div>
                        <div className="text-[10px] text-slate-400 truncate">{badge[state.lang].desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="card rounded-3xl p-4 space-y-2.5">
              {state.notifications.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">{isRtl ? 'لا توجد إشعارات بعد.' : 'No notifications yet.'}</p>
              ) : (
                state.notifications.map((n) => (
                  <div key={n.id} className={`p-3.5 rounded-2xl border flex items-start justify-between gap-2 ${n.read ? 'border-white/5 bg-white/[0.02]' : 'border-white/25 bg-white/10'}`}>
                    <div>
                      <div className="text-sm font-bold">{n.title}</div>
                      <div className="text-xs text-slate-300 mt-0.5">{n.desc}</div>
                    </div>
                    <span className="text-[10px] text-slate-400">{n.time}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="card rounded-3xl p-5 flex items-center justify-between">
              <span className="text-sm font-bold flex items-center gap-2"><Globe className="w-4 h-4" style={{ color: theme.primary }} /> {isRtl ? 'اللغة' : 'Language'}</span>
              <div className="flex gap-2">
                <button onClick={() => setState((p: typeof state) => ({ ...p, lang: 'ar' }))} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${isRtl ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'}`}>العربية</button>
                <button onClick={() => setState((p: typeof state) => ({ ...p, lang: 'en' }))} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${!isRtl ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'}`}>English</button>
              </div>
            </div>

            <div className="card rounded-3xl p-5 space-y-3">
              <h3 className="text-sm font-bold">{isRtl ? 'البيانات والخصوصية' : 'Data & Privacy'}</h3>
              <button onClick={handleExport} className="w-full py-2.5 rounded-xl bg-white/10 text-xs font-bold flex items-center justify-center gap-2"><Download className="w-4 h-4" style={{ color: theme.primary }} /> {isRtl ? 'تصدير / مشاركة نسخة احتياطية' : 'Export / Share Backup'}</button>
              <button onClick={() => setShowResetConfirm(true)} className="w-full py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-2"><Trash2 className="w-4 h-4" /> {isRtl ? 'حذف حسابي وجميع بياناتي' : 'Delete Account & Data'}</button>
            </div>
          </div>
        )}
      </div>

      <nav className="fixed bottom-0 inset-x-0 z-40 card border-x-0 border-b-0 px-2 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className="relative flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl" style={{ color: active ? theme.primary : '#94a3b8' }}>
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-xs card rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-base font-bold text-white">{isRtl ? 'تأكيد حذف البيانات' : 'Confirm Delete'}</h3>
            <p className="text-xs text-slate-300">{isRtl ? 'سيتم مسح جميع تقدمك والبدء من الصفر.' : 'All your local progress will be wiped.'}</p>
            <div className="flex gap-2">
              <button onClick={() => setShowResetConfirm(false)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-bold">{isRtl ? 'إلغاء' : 'Cancel'}</button>
              <button onClick={handleResetAccount} className="flex-1 py-2.5 rounded-xl bg-rose-600 text-xs font-bold text-white">{isRtl ? 'حذف' : 'Delete'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
