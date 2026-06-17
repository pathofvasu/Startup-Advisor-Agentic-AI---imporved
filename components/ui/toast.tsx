"use client"

import * as React from "react"

export type ToastProps = {
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
}

export type ToastActionElement = React.ReactElement

export function Toast({ title, description, action }: ToastProps) {
  return (
    <div className="w-full rounded-md border bg-white p-3 shadow-sm">
      {title && <div className="font-medium">{title}</div>}
      {description && (
        <div className="text-sm text-gray-500">{description}</div>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

// IMPORTANT: add this line for safe TS module resolution
export {}