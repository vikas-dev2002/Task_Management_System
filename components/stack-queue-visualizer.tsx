"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Minus, RotateCcw } from "lucide-react"

export function StackQueueVisualizer() {
  const [stack, setStack] = useState<number[]>([])
  const [queue, setQueue] = useState<number[]>([])
  const [inputValue, setInputValue] = useState("")

  const pushToStack = () => {
    if (inputValue.trim() && !isNaN(Number(inputValue))) {
      setStack([...stack, Number(inputValue)])
      setInputValue("")
    }
  }

  const popFromStack = () => {
    if (stack.length > 0) {
      setStack(stack.slice(0, -1))
    }
  }

  const enqueue = () => {
    if (inputValue.trim() && !isNaN(Number(inputValue))) {
      setQueue([...queue, Number(inputValue)])
      setInputValue("")
    }
  }

  const dequeue = () => {
    if (queue.length > 0) {
      setQueue(queue.slice(1))
    }
  }

  const resetStack = () => setStack([])
  const resetQueue = () => setQueue([])

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Stack & Queue Visualizer</CardTitle>
          <CardDescription className="text-gray-400">
            Understand LIFO (Stack) and FIFO (Queue) data structures
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="stack" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-gray-700">
              <TabsTrigger value="stack" className="data-[state=active]:bg-blue-600">
                Stack (LIFO)
              </TabsTrigger>
              <TabsTrigger value="queue" className="data-[state=active]:bg-blue-600">
                Queue (FIFO)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="stack" className="space-y-6">
              <div className="flex gap-4 items-center">
                <Input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter a number"
                  className="w-48 bg-gray-700 border-gray-600 text-white"
                  onKeyPress={(e) => e.key === "Enter" && pushToStack()}
                />
                <Button onClick={pushToStack} className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Push
                </Button>
                <Button onClick={popFromStack} className="bg-red-600 hover:bg-red-700" disabled={stack.length === 0}>
                  <Minus className="w-4 h-4 mr-2" />
                  Pop
                </Button>
                <Button
                  onClick={resetStack}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </div>

              <div className="bg-gray-900 p-6 rounded-lg min-h-[400px] flex flex-col justify-end items-center">
                <div className="text-sm text-gray-400 mb-4">
                  Stack Size: {stack.length} | Top: {stack.length > 0 ? stack[stack.length - 1] : "Empty"}
                </div>
                <div className="flex flex-col-reverse gap-2">
                  {stack.map((value, index) => (
                    <div
                      key={index}
                      className={`w-24 h-12 bg-blue-500 border-2 border-blue-400 rounded flex items-center justify-center text-white font-semibold transition-all duration-300 ${
                        index === stack.length - 1 ? "ring-2 ring-yellow-400" : ""
                      }`}
                    >
                      {value}
                    </div>
                  ))}
                </div>
                {stack.length === 0 && <div className="text-gray-500 text-center">Stack is empty</div>}
              </div>
            </TabsContent>

            <TabsContent value="queue" className="space-y-6">
              <div className="flex gap-4 items-center">
                <Input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter a number"
                  className="w-48 bg-gray-700 border-gray-600 text-white"
                  onKeyPress={(e) => e.key === "Enter" && enqueue()}
                />
                <Button onClick={enqueue} className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Enqueue
                </Button>
                <Button onClick={dequeue} className="bg-red-600 hover:bg-red-700" disabled={queue.length === 0}>
                  <Minus className="w-4 h-4 mr-2" />
                  Dequeue
                </Button>
                <Button
                  onClick={resetQueue}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </div>

              <div className="bg-gray-900 p-6 rounded-lg min-h-[400px] flex flex-col justify-center items-center">
                <div className="text-sm text-gray-400 mb-4">
                  Queue Size: {queue.length} | Front: {queue.length > 0 ? queue[0] : "Empty"} | Rear:{" "}
                  {queue.length > 0 ? queue[queue.length - 1] : "Empty"}
                </div>
                <div className="flex gap-2 items-center">
                  <div className="text-gray-400 text-sm">Front →</div>
                  {queue.map((value, index) => (
                    <div
                      key={index}
                      className={`w-16 h-12 bg-purple-500 border-2 border-purple-400 rounded flex items-center justify-center text-white font-semibold transition-all duration-300 ${
                        index === 0
                          ? "ring-2 ring-green-400"
                          : index === queue.length - 1
                            ? "ring-2 ring-yellow-400"
                            : ""
                      }`}
                    >
                      {value}
                    </div>
                  ))}
                  <div className="text-gray-400 text-sm">← Rear</div>
                </div>
                {queue.length === 0 && <div className="text-gray-500 text-center">Queue is empty</div>}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
