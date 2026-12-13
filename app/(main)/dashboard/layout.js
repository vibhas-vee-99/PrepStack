import { ChartNoAxesCombined } from "lucide-react";
import { BarLoader } from "react-spinners";
import { Suspense } from "react";

export default function Layout({ children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="tool-title gradient-title"><ChartNoAxesCombined aria-hidden="true" />Industry Insights</h1>
      </div>
      <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="gray" />}
      >
        {children}
      </Suspense>
    </div>
  );
}