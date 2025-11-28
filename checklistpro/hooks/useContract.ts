"use client"

import { useState, useEffect } from "react"
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi"
import { contractABI, contractAddress } from "@/lib/contract"

export const useTaskContract = () => {
  const { address } = useAccount()
  const [tasks, setTasks] = useState<{ description: string; completed: boolean }[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const { data: taskCount, refetch: refetchTaskCount } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: "getTaskCount",
  })

  const { writeContractAsync, data: hash, error, isPending } = useWriteContract()

  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  })

  useEffect(() => {
    if (!taskCount) return
    loadTasks()
  }, [taskCount])

  const loadTasks = async () => {
    const count = Number(taskCount)
    const loadedTasks = []

    for (let i = 0; i < count; i++) {
      const task = await useReadContract({
        address: contractAddress,
        abi: contractABI,
        functionName: "getTask",
        args: [BigInt(i)],
      }).data

      if (task) {
        const [description, completed] = task as [string, boolean]
        loadedTasks.push({ description, completed })
      }
    }

    setTasks(loadedTasks)
  }

  useEffect(() => {
    if (isConfirmed) {
      refetchTaskCount()
      loadTasks()
    }
  }, [isConfirmed])

  const addTask = async (description: string) => {
    try {
      setIsLoading(true)
      await writeContractAsync({
        address: contractAddress,
        abi: contractABI,
        functionName: "addTask",
        args: [description],
      })
    } catch (err) {
      console.error("Error adding task:", err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const completeTask = async (index: number) => {
    try {
      setIsLoading(true)
      await writeContractAsync({
        address: contractAddress,
        abi: contractABI,
        functionName: "completeTask",
        args: [BigInt(index)],
      })
    } catch (err) {
      console.error("Error completing task:", err)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  return {
    data: {
      taskCount: taskCount ? Number(taskCount) : 0,
      tasks,
    },
    actions: {
      addTask,
      completeTask,
    },
    state: {
      isLoading: isLoading || isPending || isConfirming,
      isPending,
      isConfirming,
      isConfirmed,
      hash,
      error,
    },
  }
}
