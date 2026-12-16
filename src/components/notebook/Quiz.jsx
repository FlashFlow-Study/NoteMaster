import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";

export default function Quiz({ questions }) {
  const [answers, setAnswers] = useState({});
  // Answers are keyed by question index, so they belong to one question set. When a new set
  // arrives (compared by content, so a refetch of the same quiz keeps them), start unanswered.
  const questionSet = JSON.stringify(questions);
  const [answeredSet, setAnsweredSet] = useState(questionSet);
  if (answeredSet !== questionSet) {
    setAnsweredSet(questionSet);
    setAnswers({});
  }

  if (!questions.length) {
    return <p className="text-sm text-muted-foreground">No questions were generated. Try again.</p>;
  }

  const answered = Object.keys(answers).length;
  const correct = questions.reduce(
    (total, question, index) => (answers[index] === question.answer_index ? total + 1 : total),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-[12px] text-muted-foreground">
        <p>{answered ? `${correct} of ${answered} correct` : `${questions.length} questions`}</p>
        {answered > 0 && (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="flex items-center gap-1 hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Start over
          </button>
        )}
      </div>

      {questions.map((question, index) => {
        const chosen = answers[index];
        const answeredThis = chosen !== undefined;
        return (
          <div key={index}>
            <p className="text-[13.5px] font-medium leading-snug text-foreground">
              {index + 1}. {question.question}
            </p>
            <div className="mt-2 space-y-1.5">
              {question.options.map((option, optionIndex) => {
                const isCorrect = optionIndex === question.answer_index;
                const isChosen = optionIndex === chosen;
                const state = !answeredThis
                  ? "idle"
                  : isCorrect
                    ? "correct"
                    : isChosen
                      ? "wrong"
                      : "muted";
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    disabled={answeredThis}
                    onClick={() => setAnswers((prev) => ({ ...prev, [index]: optionIndex }))}
                    className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-[12.5px] transition-colors ${
                      state === "correct"
                        ? "border-emerald-600/40 bg-emerald-500/10 text-foreground"
                        : state === "wrong"
                          ? "border-destructive/40 bg-destructive/5 text-foreground"
                          : state === "muted"
                            ? "border-border text-muted-foreground"
                            : "border-border text-foreground hover:border-foreground/30"
                    }`}
                  >
                    <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-current text-[9px]">
                      {state === "correct" ? (
                        <Check className="h-2.5 w-2.5" />
                      ) : state === "wrong" ? (
                        <X className="h-2.5 w-2.5" />
                      ) : (
                        String.fromCharCode(65 + optionIndex)
                      )}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>
            {answeredThis && (
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                {question.explanation}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}