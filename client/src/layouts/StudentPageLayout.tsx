import SidebarLayout, { type SidebarNavItem } from "./SidebarLayout";
import { StudentTour } from "./student-nav/student-tour";

const navItems: SidebarNavItem[] = [
  { name: "Home", path: "/student/home" },
  { name: "Learn", path: "/student/learn" },
  { name: "Practice", path: "/student/practice" },
  { name: "Assessment", shortName: "Quiz", path: "/student/assessment" },
  { name: "My Progress", shortName: "Progress", path: "/student/progress" },
];

const StudentPageLayout = () => {
  return (
    <>
      <SidebarLayout
        navItems={navItems}
        settingsPath="/student/settings"
        loginPath="/login"
        subtitle="FSL Learning Support"
      />
      <StudentTour />
    </>
  );
};

export default StudentPageLayout;
