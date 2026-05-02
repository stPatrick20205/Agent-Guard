import colors from "@/constants/colors";

/**
 * Returns the design tokens. AgentGuard is dark-only by design (cinematic
 * dashboard aesthetic), so this always returns the dark palette regardless
 * of system color scheme.
 */
export function useColors() {
  return { ...colors.dark, radius: colors.radius };
}
