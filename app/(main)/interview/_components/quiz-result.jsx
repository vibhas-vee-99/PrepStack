"use client";

import { useState } from "react";
import MissedQuestionPractice from "@/components/missed-question-practice";
import { Trophy, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function QuizResult({
  result,
  hideStartNew = false,
  onStartNew,
}) {
  const [retrying, setRetrying] = useState(false);
  if (!result) return null;
  const missed = result.questions.filter(question => !question.isCorrect);
  if (retrying) return <MissedQuestionPractice questions={missed} onClose={() => setRetrying(false)} />;

  return (
    <div className={hideStartNew ? "quiz-review" : "quiz-review surface-elevated py-6 mx-auto"}>
      <h2 className="flex items-center gap-2 px-6 text-2xl font-semibold tracking-tight">
        <Trophy className="h-6 w-6 text-primary" />
        Quiz Results
      </h2>

      <CardContent className="space-y-6">
        {/* Score Overview */}
        <div className="text-center space-y-2">
          <h3 className="text-2xl font-bold">{result.quizScore.toFixed(1)}%</h3>
          <Progress value={result.quizScore} className="w-full" />
        </div>

        {missed.length > 0 && (
          <Button onClick={() => setRetrying(true)}>Retry missed questions ({missed.length})</Button>
        )}

        {/* Improvement Tip */}
        {result.improvementTip && (
          <div className="surface-inset p-4">
            <p className="font-medium">Improvement Tip:</p>
            <p className="text-muted-foreground">{result.improvementTip}</p>
          </div>
        )}

        {/* Questions Review */}
        <div className="space-y-4">
          <h3 className="font-medium">Question Review</h3>
          {result.questions.map((q, index) => (
            <div key={index} className="surface-inset p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium">{q.question}</p>
                {q.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-[var(--positive)] flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Your answer: {q.userAnswer}</p>
                {!q.isCorrect && <p>Correct answer: {q.answer}</p>}
              </div>
              <div className="text-sm border-t pt-3">
                <p className="font-medium">Explanation:</p>
                <p>{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {!hideStartNew && (
        <CardFooter>
          <Button onClick={onStartNew} className="w-full">
            Start New Quiz
          </Button>
        </CardFooter>
      )}
    </div>
  );
}