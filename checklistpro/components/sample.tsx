"use client"

import { useState } from "react"
import { useAccount } from "wagmi"
import { useTaskContract } from "@/hooks/useContract"

const SampleIntregation = () => {
  const { isConnected } = useAccount()
  const [taskDescription, setTaskDescription] = useState("")
  const [taskIndex, setTaskIndex] = useState("")
  const { data, actions, state } = useTaskContract()

  const handleAddTask = async () => {
    if (!taskDescription) return
    try {
      await actions.addTask(taskDescription)
      setTaskDescription("")
    } catch (err) {
      console.error("Error:", err)
    }
  }

  const handleCompleteTask = async () => {
    const index = Number(taskIndex)
    if (isNaN(index)) return
    try {
      await actions.completeTask(index)
      setTaskIndex("")
    } catch (err) {
      console.error("Error:", err)
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <h2 className="text-2xl font-bold mb-3">Task Contract</h2>
          <p>Please connect your wallet to interact with the contract.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold">Task Priority Smart Contract</h1>

        <div className="bg-card border rounded-lg p-4">
          <p>Total Tasks: {data.taskCount}</p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">Add New Task</h2>
          <input
            type="text"
            placeholder="Task description"
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <button
            onClick={handleAddTask}
            disabled={state.isLoading}
            className="w-full mt-2 px-6 py-2 bg-primary text-primary-foreground rounded-lg"
          >
            {state.isLoading ? "Adding..." : "Add Task"}
          </button>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">Complete Task</h2>
          <input
            type="number"
            placeholder="Task index"
            value={taskIndex}
            onChange={(e) => setTaskIndex(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <button
            onClick={handleCompleteTask}
            disabled={state.isLoading}
            className="w-full mt-2 px-6 py-2 bg-destructive text-destructive-foreground rounded-lg"
          >
            {state.isLoading ? "Completing..." : "Complete Task"}
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold">Tasks</h2>
          {data.tasks.map((task, i) => (
            <div key={i} className="border p-3 rounded-lg">
              <p>{task.description}</p>
              <p>Status: {task.completed ? "Completed" : "Pending"}</p>
            </div>
          ))}
        </div>

        {state.hash && (
          <div className="p-4 border rounded-lg">
            <p className="text-xs">Transaction Hash:</p>
            <p className="text-xs break-all">{state.hash}</p>
          </div>
        )}

        {state.error && (
          <div className="p-4 border border-red-500 rounded-lg">
            <p className="text-red-500">Error: {state.error.message}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default SampleIntregation
