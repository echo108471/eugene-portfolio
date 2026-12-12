// A bounded snapshot of the public statistics at daviscattlelog.com/grade-distribution.
// Counts for ECS120 follow gradeLabels order. Each professor keeps a Cattlelog palette color.
export const gradeLabels = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'P*', 'NP*']

export interface Professor {
  id: string
  name: string
  color: string
  gpa: number
  counts: number[]
  trend: Record<string, number>
}

// As on Cattlelog, an empty selection shows the campus distribution.
export const campus: Professor = {
  id: 'default', color: 'var(--cd-blue)', name: 'UC Davis Average', gpa: 3.28,
  counts: [363881, 720817, 330906, 249437, 283992, 148535, 117308, 138992, 65542, 26678, 40350, 13565, 54411],
  trend: { F2022: 3.31, W2023: 3.26, S2023: 3.27, SU2023: 3.72, F2023: 3.26, W2024: 3.29,
    S2024: 3.31, SU2024: 3.73, F2024: 3.27, W2025: 3.28, S2025: 3.28 },
}

export const professors: Professor[] = [
  { id: 'david-doty', name: 'David Doty', gpa: 3.13, color: 'var(--cd-violet)',
    counts: [48, 126, 100, 83, 102, 56, 35, 31, 21, 8, 12, 3, 14, 32, 7],
    trend: { W2023: 3.15, W2024: 3.11, F2024: 3.39, F2025: 2.85 } },
  { id: 'isaac-kim', name: 'Isaac Kim', gpa: 3.25, color: 'var(--cd-coral)',
    counts: [3, 48, 63, 48, 45, 29, 8, 5, 3, 3, 2, 1, 3, 16, 5],
    trend: { W2025: 3.21, W2026: 3.31 } },
  { id: 'julian-panetta', name: 'Julian Panetta', gpa: 3.13, color: 'var(--cd-sky)',
    counts: [9, 40, 19, 20, 14, 8, 15, 6, 4, 3, 0, 1, 6, 11, 2],
    trend: { S2025: 3.13 } },
  { id: 'matthew-franklin', name: 'Matthew Franklin', gpa: 3.5, color: 'var(--cd-amber)',
    counts: [0, 23, 50, 50, 20, 1, 0, 0, 0, 0, 0, 0, 0, 5],
    trend: { S2024: 3.5 } },
  { id: 'phillip-rogaway', name: 'Phillip Rogaway', gpa: 3.09, color: 'var(--cd-green)',
    counts: [4, 28, 5, 21, 29, 12, 3, 10, 5, 0, 3, 0, 1, 28, 6],
    trend: { S2023: 3.09 } },
  { id: 'yelena-frid', name: 'Yelena Frid', gpa: 3.5, color: 'var(--cd-pink)',
    counts: [32, 133, 75, 59, 35, 24, 11, 10, 1, 2, 1, 0, 3, 23, 3],
    trend: { F2022: 3.52, F2023: 3.49 } },
]
