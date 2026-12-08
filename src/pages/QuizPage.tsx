import { Quiz } from '@/features/quiz/Quiz';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function QuizPage() {
  useDocumentTitle('Quiz');
  return <Quiz />;
}
