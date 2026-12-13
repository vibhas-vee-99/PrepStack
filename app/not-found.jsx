import WorkspaceShell from "@/components/workspace-shell";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
    return (
      <WorkspaceShell className="flex justify-center">
        <section className="surface-elevated max-w-lg p-10 text-center space-y-5">
          <p className="text-muted-foreground">404</p>
          <h1>Page not found</h1>
          <Button asChild><Link href="/">Return home</Link></Button>
        </section>
      </WorkspaceShell>
    );
}
