import WorkspaceShell from "@/components/workspace-shell";

export default function Layout({ children }) {
  return <WorkspaceShell className="auth-panel flex justify-center">{children}</WorkspaceShell>;
}
