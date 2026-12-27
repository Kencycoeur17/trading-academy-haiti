import { COURSES } from '@/lib/content'

export const REQUIRED_PERCENT = 80

/** Grades exact server-authored questions, independent of the guest device's settings. */
export function gradeLesson(level: number, answers: unknown) {
  if (!Number.isInteger(level) || level < 0 || level >= COURSES.length) return null
  const questions = COURSES[level].questions
  if (!Array.isArray(answers) || answers.length !== questions.length || !questions.length) return null
  if (questions.some((q, i) => !Number.isInteger(answers[i]) || answers[i] < 0 || answers[i] >= q.options.length)) return null
  const score = questions.filter((q, i) => q.answer === answers[i]).length
  return { score, total: questions.length, passed: score * 100 >= REQUIRED_PERCENT * questions.length }
}
