import { Brain, Target, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StatsCards({ assessments }) {
  const getAverageScore = () => {
    if (!assessments?.length) return 0;
    const total = assessments.reduce(
      (sum, assessment) => sum + assessment.quizScore,
      0
    );
    return (total / assessments.length).toFixed(1);
  };

  const getLatestAssessment = () => {
    if (!assessments?.length) return null;
    return assessments.at(-1);
  };

  const getTotalQuestions = () => {
    if (!assessments?.length) return 0;
    return assessments.reduce(
      (sum, assessment) => sum + assessment.questions.length,
      0
    );
  };

  const average = getAverageScore();
  const latest = getLatestAssessment()?.quizScore.toFixed(1) || 0;

  return (
    <div className="practice-metrics grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-medium">Average Score</CardTitle>
          <Trophy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="metric-value">{average}%<ScoreRing score={average} /></div>
          <p className="text-xs text-muted-foreground">
            Across all assessments
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-medium">
            Questions Practiced
          </CardTitle>
          <Brain className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="metric-value">{getTotalQuestions()}</div>
          <p className="text-xs text-muted-foreground">Total questions</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-medium">Latest Score</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="metric-value">
            {latest}%<ScoreRing score={latest} />
          </div>
          <p className="text-xs text-muted-foreground">Most recent quiz</p>
        </CardContent>
      </Card>
    </div>
  );
}
function ScoreRing({ score }) {
  return (
    <svg className="score-ring" viewBox="0 0 80 80" aria-hidden="true">
      <g fill="none" stroke="currentColor" transform="rotate(-90 40 40)">
        <circle cx="40" cy="40" r="36" opacity=".38" strokeDasharray="1 3" strokeWidth="4" />
        <circle cx="40" cy="40" r="29" opacity=".14" strokeWidth="6" />
        <circle cx="40" cy="40" r="29" pathLength="100" strokeDasharray={`${score} 100`}
          strokeWidth="6" strokeLinecap={Number(score) ? "round" : "butt"} />
      </g>
    </svg>
  );
}
