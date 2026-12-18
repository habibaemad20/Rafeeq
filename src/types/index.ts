export type Status = 0 | 1 | 2
export type Priority = 0 | 1 | 2

export interface User {
  id: string
  name: string
  email: string
  hash: string
}

export interface Project {
  id: string
  userId: string
  name: string
  desc: string
  color: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  userId: string
  projectId: string
  title: string
  status: Status
  priority: Priority
  due: string
  createdAt: string
   completedAt?: string
}