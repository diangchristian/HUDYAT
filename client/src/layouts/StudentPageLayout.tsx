import SidebarLayout, { type SidebarNavItem } from "./SidebarLayout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getAvatarEmoji } from "@/components/common/avatars.constants";
import { StudentTour } from "./student-nav/student-tour";

const navItems: SidebarNavItem[] = [
  { name: "Home", path: "/student/home" },
  { name: "Learn", path: "/student/learn" },
  { name: "Practice", path: "/student/practice" },
  { name: "Assessment", shortName: "Quiz", path: "/student/assessment" },
  { name: "My Progress", shortName: "Progress", path: "/student/progress" },
];

const StudentPageLayout = () => {
  const { data: user } = useCurrentUser();

  return (
    <>
      <SidebarLayout
        navItems={navItems}
        settingsPath="/student/settings"
        loginPath="/login"
        avatar={getAvatarEmoji(user?.avatarKey)}
        subtitle="FSL Learning Support"
      />
      <StudentTour />
    </>
  );
};

export default StudentPageLayout;
