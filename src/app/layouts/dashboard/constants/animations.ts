export const SIDEBAR_DURATION = 0.3;
export const SIDEBAR_EASE = [0.4, 0, 0.2, 1] as const;

export const sidebarVariants = {
  initial: { width: 280 },
  expanded: { width: 280 },
  collapsed: { width: 80 },
};

export const mobileSidebarVariants = {
  hidden: { x: -280, opacity: 0 },
  visible: { x: 0, opacity: 1 },
};

export const fieldTransition = (index: number) => ({
  delay: 0.2 + index * 0.08,
  duration: 0.3,
  ease: 'easeOut' as const,
});

export const headerVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
};

export const dropdownVariants = {
  hidden: { opacity: 0, y: -8, scale: 0.96 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: 'easeOut' as const } },
  exit: { opacity: 0, y: -8, scale: 0.96, transition: { duration: 0.15 } },
};
