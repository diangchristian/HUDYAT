import { createBrowserRouter, Navigate } from "react-router";

import HomePage from "@/pages/HomePage";
import { RequireGuest, RequireRole } from "./route-guards";

// The landing page ships in the first download; every other page and layout is fetched
// when it's first opened, so visitors to / don't download the whole app.
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  // =========================
  // PUBLIC ROUTES (guests only — a logged-in user is redirected away)
  // =========================
  {
    element: <RequireGuest />,
    children: [
      {
        path: "/",
        element: <HomePage />,
      },
      {
        path: "/login",
        lazy: page(() => import("@/pages/auth/LoginPage")),
      },
      {
        path: "/signup",
        lazy: page(() => import("@/pages/auth/SignupPage")),
      },
      {
        path: "/teacher/login",
        lazy: page(() => import("@/pages/auth/TeacherLoginPage")),
      },
      {
        path: "/admin/login",
        lazy: page(() => import("@/pages/auth/AdminLoginPage")),
      },
    ],
  },

  // =========================
  // STUDENT ROUTES (LEARNER role only)
  // =========================
  {
    element: <RequireRole allowedRoles={["LEARNER"]} />,
    children: [
      {
        lazy: page(() => import("@/layouts/StudentPageLayout")),
        children: [
          {
            path: "/student/home",
            lazy: page(() => import("@/pages/student/StudentHomePage")),
          },
          {
            path: "/student/learn",
            lazy: page(() => import("@/pages/student/LearnPage")),
          },
          {
            path: "/student/progress",
            lazy: page(() => import("@/pages/student/MyProgressPage")),
          },
          {
            path: "/student/practice",
            lazy: page(() => import("@/pages/student/PracticePage")),
          },
          {
            path: "/student/assessment",
            lazy: page(() => import("@/pages/student/AssessmentPage")),
          },
          {
            path: "/student/assessment/result",
            lazy: page(() => import("@/pages/student/AssessmentResultPage")),
          },
          {
            path: "/student/settings",
            lazy: page(() => import("@/pages/student/SettingsPage")),
          },
        ],
      },

      // =========================
      // STUDENT FULL-SCREEN ROUTES
      // =========================
      {
        lazy: page(() => import("@/layouts/NoSidebarLayout")),
        children: [
          {
            path: "/student/assessment/:categoryId",
            lazy: page(() => import("@/pages/student/TakeAssessmentPage")),
          },
          {
            path: "/student/assessment/:categoryId/sign-test",
            lazy: page(() => import("@/pages/student/SignTestPage")),
          },
          {
            path: "/student/learn/:categoryId",
            lazy: page(() => import("@/pages/student/CategoryLearnPage")),
          },
          {
            path: "/student/practice/:categoryId",
            lazy: page(() => import("@/pages/student/CategoryPracticePage")),
          },
        ],
      },
    ],
  },

  // =========================
  // TEACHER ROUTES (TEACHER role only)
  // =========================
  {
    element: (
      <RequireRole allowedRoles={["TEACHER"]} loginPath="/teacher/login" />
    ),
    children: [
      {
        lazy: page(() => import("@/layouts/TeacherPageLayout")),
        children: [
          {
            path: "/teacher",
            element: <Navigate to="/teacher/dashboard" replace />,
          },
          {
            path: "/teacher/dashboard",
            lazy: page(() => import("@/pages/teacher/TeacherDashboardPage")),
          },
          {
            path: "/teacher/lessons",
            lazy: page(() => import("@/pages/teacher/LessonsPage")),
          },
          {
            path: "/teacher/lessons/:categoryId",
            lazy: page(() => import("@/pages/teacher/LessonEditorPage")),
          },
          {
            path: "/teacher/quizzes",
            lazy: page(() => import("@/pages/teacher/QuizzesPage")),
          },
          {
            path: "/teacher/quizzes/:categoryId",
            lazy: page(() => import("@/pages/teacher/QuizEditorPage")),
          },
          {
            path: "/teacher/students",
            lazy: page(() => import("@/pages/teacher/StudentsPage")),
          },
          {
            path: "/teacher/students/:learnerId",
            lazy: page(() => import("@/pages/teacher/StudentDetailPage")),
          },
          {
            path: "/teacher/settings",
            lazy: page(() => import("@/pages/teacher/TeacherSettingsPage")),
          },
        ],
      },
    ],
  },

  // =========================
  // ADMIN ROUTES (ADMIN role only)
  // =========================
  {
    element: <RequireRole allowedRoles={["ADMIN"]} loginPath="/admin/login" />,
    children: [
      {
        lazy: page(() => import("@/layouts/AdminPageLayout")),
        children: [
          {
            path: "/admin",
            element: <Navigate to="/admin/overview" replace />,
          },
          {
            path: "/admin/overview",
            lazy: page(() => import("@/pages/admin/AdminOverviewPage")),
          },
          {
            path: "/admin/teachers",
            lazy: page(() => import("@/pages/admin/AdminTeachersPage")),
          },
          {
            path: "/admin/learners",
            lazy: page(() => import("@/pages/admin/AdminLearnersPage")),
          },
          {
            path: "/admin/activity",
            lazy: page(() => import("@/pages/admin/AdminActivityPage")),
          },
          {
            path: "/admin/settings",
            lazy: page(() => import("@/pages/admin/AdminSettingsPage")),
          },
        ],
      },
    ],
  },
]);
