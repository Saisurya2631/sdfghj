'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Loader2, HelpCircle, AlertTriangle, RefreshCw, CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import type { QuizQuestion } from '@/lib/types';
import { generateStyleQuiz, GenerateStyleQuizInput } from '@/ai/flows/generate-style-quiz';
// Removed useAuth, useRouter, Link
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { cn } from '@/lib/utils';
import Image from 'next/image'; // Added Image import for quiz completion

type AnswerStatus = 'correct' | 'incorrect' | 'unanswered';

export default function StyleQuizPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizState, setQuizState] = useState<'loading' | 'active' | 'review' | 'finished'>('loading');
  const [answerStatus, setAnswerStatus] = useState<AnswerStatus>('unanswered');
  const [error, setError] = useState<string | null>(null);

  // Removed currentUser, authLoading, router

  const quizParams: GenerateStyleQuizInput = { numberOfQuestions: 5, difficulty: 'medium' };

  const fetchQuiz = async () => {
    setQuizState('loading');
    setError(null);
    try {
      const fetchedQuestions = await generateStyleQuiz(quizParams);
      setQuestions(fetchedQuestions);
      setCurrentQuestionIndex(0);
      setScore(0);
      setSelectedAnswer(null);
      setAnswerStatus('unanswered');
      setQuizState('active');
    } catch (err) {
      console.error('Failed to fetch style quiz:', err);
      setError('Could not load the style quiz. Please try again.');
      setQuizState('loading'); 
    }
  };

  useEffect(() => {
    // Removed auth checks
    fetchQuiz();
  }, []); // Fetch quiz on initial load

  const handleAnswerSubmit = () => {
    if (!selectedAnswer) return;

    const currentQuestion = questions[currentQuestionIndex];
    if (selectedAnswer === currentQuestion.correctOptionId) {
      setScore(score + 1);
      setAnswerStatus('correct');
    } else {
      setAnswerStatus('incorrect');
    }
    setQuizState('review');
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setAnswerStatus('unanswered');
      setQuizState('active');
    } else {
      setQuizState('finished');
    }
  };

  const restartQuiz = () => {
    fetchQuiz();
  };

  if (quizState === 'loading' && !error) {
    return (
      <div className="container mx-auto flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  // Removed !currentUser check and access denied alert
  
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12">
        <Alert variant="destructive" className="max-w-2xl mx-auto">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Error Loading Quiz</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
          <Button onClick={fetchQuiz} className="mt-4">
            <RefreshCw className="mr-2 h-4 w-4" /> Try Again
          </Button>
        </Alert>
      </div>
    );
  }

  if (questions.length === 0 && quizState !== 'loading') {
     return (
        <div className="container mx-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-center">
            <Alert className="max-w-lg text-center">
                <HelpCircle className="h-5 w-5 mx-auto mb-2" />
                <AlertTitle className="text-xl font-semibold">Quiz Not Ready</AlertTitle>
                <AlertDescription className="mb-4">
                    We are preparing the quiz questions. Please try again shortly.
                </AlertDescription>
                <Button onClick={fetchQuiz} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" /> Refresh
                </Button>
            </Alert>
        </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex +1 ) / questions.length) * 100;

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="max-w-2xl mx-auto shadow-xl">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center mb-2">
            <HelpCircle className="h-8 w-8 text-primary mr-3" />
            <CardTitle className="text-3xl font-semibold">Men&apos;s Style Quiz</CardTitle>
          </div>
          <CardDescription className="text-base">
            Test your knowledge of men&apos;s fashion and style.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {quizState === 'active' || quizState === 'review' ? (
            <div className="space-y-6">
              <Progress value={progress} className="w-full mb-4" />
              <p className="text-sm text-muted-foreground text-center">Question {currentQuestionIndex + 1} of {questions.length}</p>
              <h2 className="text-xl font-semibold text-center">{currentQuestion.questionText}</h2>
              
              <RadioGroup
                value={selectedAnswer ?? undefined}
                onValueChange={setSelectedAnswer}
                className="space-y-3"
                disabled={quizState === 'review'}
              >
                {currentQuestion.options.map((option) => {
                  const isCorrect = option.id === currentQuestion.correctOptionId;
                  const isSelected = option.id === selectedAnswer;
                  let optionClass = "border-muted-foreground/50 hover:border-primary";
                  if (quizState === 'review') {
                    if (isCorrect) optionClass = "border-green-500 bg-green-500/10";
                    else if (isSelected && !isCorrect) optionClass = "border-red-500 bg-red-500/10";
                  }

                  return (
                    <Label
                      key={option.id}
                      htmlFor={option.id}
                      className={cn(
                        "flex items-center space-x-3 p-4 border rounded-md cursor-pointer transition-all",
                        optionClass,
                         isSelected && quizState !== 'review' && "ring-2 ring-primary border-primary",
                         quizState === 'review' && 'cursor-default'
                      )}
                    >
                      <RadioGroupItem value={option.id} id={option.id} />
                       <span className="font-medium">{option.text}</span>
                       {quizState === 'review' && isCorrect && <CheckCircle className="h-5 w-5 text-green-500 ml-auto" />}
                       {quizState === 'review' && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-500 ml-auto" />}
                    </Label>
                  );
                })}
              </RadioGroup>

              {quizState === 'review' && currentQuestion.explanation && (
                <Alert variant={answerStatus === 'correct' ? 'default' : 'destructive'} className="mt-4 bg-opacity-10">
                   <Lightbulb className="h-5 w-5" />
                  <AlertTitle>{answerStatus === 'correct' ? 'Correct!' : 'Incorrect'}</AlertTitle>
                  <AlertDescription>{currentQuestion.explanation}</AlertDescription>
                </Alert>
              )}

              {quizState === 'active' && (
                <Button onClick={handleAnswerSubmit} disabled={!selectedAnswer} className="w-full">
                  Submit Answer
                </Button>
              )}
              {quizState === 'review' && (
                <Button onClick={handleNextQuestion} className="w-full">
                  {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                </Button>
              )}
            </div>
          ) : quizState === 'finished' ? (
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">Quiz Finished!</h2>
              <p className="text-xl">Your Score: <span className="font-bold text-primary">{score}</span> / {questions.length}</p>
              <Image src={`https://picsum.photos/seed/quizcomplete${score}/400/300`} alt="Quiz complete celebration" width={400} height={300} className="mx-auto rounded-md shadow-md my-4" data-ai-hint="celebration quiz" />
              <Button onClick={restartQuiz} className="w-full sm:w-auto">
                <RefreshCw className="mr-2 h-4 w-4" /> Play Again
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
