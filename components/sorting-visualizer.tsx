"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Play, Pause, RotateCcw, Shuffle } from "lucide-react"

export function SortingVisualizer() {
  const [array, setArray] = useState<number[]>([])
  const [arraySize, setArraySize] = useState(50)
  const [algorithm, setAlgorithm] = useState("bubble")
  const [speed, setSpeed] = useState(50)
  const [comparing, setComparing] = useState<number[]>([])
  const [sorted, setSorted] = useState<number[]>([])
  const [isRunning, setIsRunning] = useState(false)

  const isRunningRef = useRef(false)

  useEffect(() => {
    generateRandomArray()
  }, [arraySize])

  const generateRandomArray = () => {
    const newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 300) + 10)
    setArray(newArray)
    setComparing([])
    setSorted([])
  }

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  const bubbleSort = async (arr: number[]) => {
    const n = arr.length
    const newArray = [...arr]

    for (let i = 0; i < n - 1 && isRunningRef.current; i++) {
      for (let j = 0; j < n - i - 1 && isRunningRef.current; j++) {
        setComparing([j, j + 1])
        await sleep(101 - speed)

        if (newArray[j] > newArray[j + 1]) {
          ;[newArray[j], newArray[j + 1]] = [newArray[j + 1], newArray[j]]
          setArray([...newArray])
        }
      }
      if (isRunningRef.current) {
        setSorted((prev) => [...prev, n - 1 - i])
      }
    }

    if (isRunningRef.current) {
      setSorted(Array.from({ length: n }, (_, i) => i))
    }
    setComparing([])
  }

  const quickSort = async (arr: number[]) => {
    const newArray = [...arr]

    const partition = async (low: number, high: number) => {
      if (!isRunningRef.current) return low

      const pivot = newArray[high]
      let i = low - 1

      for (let j = low; j < high && isRunningRef.current; j++) {
        setComparing([j, high])
        await sleep(101 - speed)

        if (newArray[j] < pivot) {
          i++
          ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
          setArray([...newArray])
        }
      }

      if (isRunningRef.current) {
        ;[newArray[i + 1], newArray[high]] = [newArray[high], newArray[i + 1]]
        setArray([...newArray])
      }
      return i + 1
    }

    const quickSortHelper = async (low: number, high: number) => {
      if (low < high && isRunningRef.current) {
        const pi = await partition(low, high)
        await quickSortHelper(low, pi - 1)
        await quickSortHelper(pi + 1, high)
      }
    }

    await quickSortHelper(0, newArray.length - 1)

    if (isRunningRef.current) {
      setSorted(Array.from({ length: newArray.length }, (_, i) => i))
    }
    setComparing([])
  }

  const handleStart = async () => {
    console.log("Start button clicked")

    if (isRunning) {
      // Stop the algorithm
      isRunningRef.current = false
      setIsRunning(false)
      return
    }

    // Start the algorithm
    setIsRunning(true)
    isRunningRef.current = true
    setSorted([])
    setComparing([])

    try {
      switch (algorithm) {
        case "bubble":
          await bubbleSort(array)
          break
        case "quick":
          await quickSort(array)
          break
        default:
          await bubbleSort(array)
      }
    } catch (error) {
      console.error("Sorting error:", error)
    }

    isRunningRef.current = false
    setIsRunning(false)
  }

  const handleReset = () => {
    isRunningRef.current = false
    setIsRunning(false)
    generateRandomArray()
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Sorting Algorithm Visualizer</CardTitle>
          <CardDescription className="text-gray-400">
            Watch how different sorting algorithms work step by step
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-4 items-center">
            <Select value={algorithm} onValueChange={setAlgorithm} disabled={isRunning}>
              <SelectTrigger className="w-48 bg-gray-700 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="bubble">Bubble Sort</SelectItem>
                <SelectItem value="quick">Quick Sort</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button onClick={handleStart} className="bg-blue-600 hover:bg-blue-700">
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? "Stop" : "Start"}
              </Button>

              <Button
                onClick={handleReset}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                disabled={isRunning}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>

              <Button
                onClick={generateRandomArray}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                disabled={isRunning}
              >
                <Shuffle className="w-4 h-4 mr-2" />
                Shuffle
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Array Size: {arraySize}</label>
              <Slider
                value={[arraySize]}
                onValueChange={(value) => setArraySize(value[0])}
                max={100}
                min={10}
                step={5}
                className="w-64"
                disabled={isRunning}
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">Speed: {speed}%</label>
              <Slider
                value={[speed]}
                onValueChange={(value) => setSpeed(value[0])}
                max={100}
                min={1}
                step={1}
                className="w-64"
              />
            </div>
          </div>

          <div className="bg-gray-900 p-4 rounded-lg min-h-[400px] flex items-end justify-center gap-1">
            {array.map((value, index) => (
              <div
                key={index}
                className={`transition-all duration-200 ${
                  comparing.includes(index) ? "bg-red-500" : sorted.includes(index) ? "bg-green-500" : "bg-blue-500"
                }`}
                style={{
                  height: `${value}px`,
                  width: `${Math.max(800 / array.length - 2, 2)}px`,
                }}
              />
            ))}
          </div>

          <div className="text-center text-gray-400">Status: {isRunning ? "Running..." : "Ready"}</div>
        </CardContent>
      </Card>
    </div>
  )
}
