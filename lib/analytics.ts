import { daysUntil, getTodayISO } from './format';
import { PriorityLevel, Project, TaskItem, TaskStatus } from './types';

export interface ProjectAnalytics {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  completionRate: number;
  onTimeDeliveryRate: number;
  totalAnggaran: number;
  totalRealisasi: number;
  budgetUtilization: number;
  overdueTasksCount: number;
  totalLoggedHours: number;
  statusBreakdown: { status: TaskStatus; count: number; color: string }[];
  budgetPerProject: {
    code: string;
    name: string;
    anggaran: number;
    realisasi: number;
    variancePct: number;
  }[];
  teamWorkload: {
    pic: string;
    activeTasks: number;
    doneTasks: number;
    totalTasks: number;
    loggedHours: number;
    estimatedHours: number;
  }[];
  priorityBreakdown: {
    priority: PriorityLevel;
    count: number;
    color: string;
  }[];
  upcomingDeadlines: {
    id: string;
    kind: 'Proyek' | 'Task';
    title: string;
    pic: string;
    deadline: string;
    daysLeft: number;
    priority: PriorityLevel;
  }[];
  weeklyVelocity: {
    week: string;
    completed: number;
    hours: number;
  }[];
}

export function computeProjectAnalytics(
  projects: Project[],
  tasks: TaskItem[]
): ProjectAnalytics {
  const today = getTodayISO();

  const totalProjects = projects.length;
  const activeProjects = projects.filter(
    (p) => p.status !== 'Selesai'
  ).length;
  const completedProjects = projects.filter(
    (p) => p.status === 'Selesai'
  ).length;

  const doneTasksCount = tasks.filter((t) => t.status === 'Done').length;
  const completionRate =
    tasks.length > 0
      ? Math.round((doneTasksCount / tasks.length) * 100)
      : projects.length > 0
      ? Math.round(
          projects.reduce((acc, p) => acc + p.progress, 0) / projects.length
        )
      : 0;

  const overdueTasks = tasks.filter(
    (t) => t.status !== 'Done' && t.dueDate < today
  );
  const overdueTasksCount = overdueTasks.length;

  const onTrackProjects = projects.filter(
    (p) => p.status === 'Selesai' || p.deadline >= today
  ).length;
  const onTimeDeliveryRate =
    projects.length > 0
      ? Math.round(
          ((onTrackProjects - Math.min(onTrackProjects, Math.floor(overdueTasksCount / 2))) /
            projects.length) *
            100
        )
      : 100;

  const totalAnggaran = projects.reduce((acc, p) => acc + p.anggaran, 0);
  const totalRealisasi = projects.reduce((acc, p) => acc + p.realisasi, 0);
  const budgetUtilization =
    totalAnggaran > 0 ? Math.round((totalRealisasi / totalAnggaran) * 100) : 0;

  const totalLoggedHours = tasks.reduce((acc, t) => acc + t.loggedHours, 0);

  const statusMeta: { status: TaskStatus; color: string }[] = [
    { status: 'To Do', color: '#475569' },
    { status: 'In Progress', color: '#0E7490' },
    { status: 'Review', color: '#F59E0B' },
    { status: 'Done', color: '#10B981' },
  ];
  const statusBreakdown = statusMeta.map((s) => ({
    status: s.status,
    color: s.color,
    count: tasks.filter((t) => t.status === s.status).length,
  }));

  const budgetPerProject = projects.map((p) => {
    const variancePct =
      p.anggaran > 0
        ? Math.round(((p.anggaran - p.realisasi) / p.anggaran) * 100)
        : 0;
    return {
      code: p.code,
      name: p.name,
      anggaran: p.anggaran,
      realisasi: p.realisasi,
      variancePct,
    };
  });

  // Team workload map
  const picMap = new Map<
    string,
    {
      activeTasks: number;
      doneTasks: number;
      loggedHours: number;
      estimatedHours: number;
    }
  >();
  tasks.forEach((t) => {
    const prev = picMap.get(t.pic) || {
      activeTasks: 0,
      doneTasks: 0,
      loggedHours: 0,
      estimatedHours: 0,
    };
    if (t.status === 'Done') {
      prev.doneTasks += 1;
    } else {
      prev.activeTasks += 1;
    }
    prev.loggedHours += t.loggedHours;
    prev.estimatedHours += t.estimatedHours;
    picMap.set(t.pic, prev);
  });

  const teamWorkload = Array.from(picMap.entries())
    .map(([pic, data]) => ({
      pic,
      activeTasks: data.activeTasks,
      doneTasks: data.doneTasks,
      totalTasks: data.activeTasks + data.doneTasks,
      loggedHours: data.loggedHours,
      estimatedHours: data.estimatedHours,
    }))
    .sort((a, b) => b.totalTasks - a.totalTasks);

  const priorityMeta: { priority: PriorityLevel; color: string }[] = [
    { priority: 'Critical', color: '#EF4444' },
    { priority: 'High', color: '#F59E0B' },
    { priority: 'Medium', color: '#0E7490' },
    { priority: 'Low', color: '#10B981' },
  ];
  const priorityBreakdown = priorityMeta.map((pm) => ({
    priority: pm.priority,
    color: pm.color,
    count: projects.filter((p) => p.priority === pm.priority).length,
  }));

  // Upcoming deadlines within 7 days (or recently overdue up to -7 days so risk is visible)
  const upcomingProjects = projects
    .filter((p) => p.status !== 'Selesai')
    .map((p) => ({
      id: p.id,
      kind: 'Proyek' as const,
      title: `${p.code} — ${p.name}`,
      pic: p.pic,
      deadline: p.deadline,
      daysLeft: daysUntil(p.deadline, today),
      priority: p.priority,
    }))
    .filter((item) => item.daysLeft <= 7);

  const upcomingTasks = tasks
    .filter((t) => t.status !== 'Done')
    .map((t) => ({
      id: t.id,
      kind: 'Task' as const,
      title: t.title,
      pic: t.pic,
      deadline: t.dueDate,
      daysLeft: daysUntil(t.dueDate, today),
      priority: t.priority,
    }))
    .filter((item) => item.daysLeft <= 7);

  const upcomingDeadlines = [...upcomingProjects, ...upcomingTasks]
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 8);

  const weeks = ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4', 'Minggu 5', 'Minggu 6'];
  const weeklyVelocity = weeks.map((week, idx) => {
    const matched = tasks.filter(
      (t) =>
        t.status === 'Done' &&
        (t.completedWeek === week || (!t.completedWeek && idx === 5))
    );
    return {
      week,
      completed: matched.length,
      hours: matched.reduce((acc, t) => acc + t.loggedHours, 0),
    };
  });

  return {
    totalProjects,
    activeProjects,
    completedProjects,
    completionRate,
    onTimeDeliveryRate,
    totalAnggaran,
    totalRealisasi,
    budgetUtilization,
    overdueTasksCount,
    totalLoggedHours,
    statusBreakdown,
    budgetPerProject,
    teamWorkload,
    priorityBreakdown,
    upcomingDeadlines,
    weeklyVelocity,
  };
}
