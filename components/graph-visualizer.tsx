"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play, RotateCcw } from "lucide-react"
import type { JSX } from "react/jsx-runtime"

interface GraphNode {
  id: string
  x: number
  y: number
  neighbors: string[]
}

export function GraphVisualizer() {
  const [algorithm, setAlgorithm] = useState("dfs")
  const [visitedNodes, setVisitedNodes] = useState<string[]>([])
  const [currentNode, setCurrentNode] = useState<string | null>(null)
  const [isTraversing, setIsTraversing] = useState(false)
  const [queue, setQueue] = useState<string[]>([])
  const [stack, setStack] = useState<string[]>([])

  // Sample graph
  const graph: { [key: string]: GraphNode } = {
    A: { id: "A", x: 200, y: 100, neighbors: ["B", "C"] },
    B: { id: "B", x: 100, y: 200, neighbors: ["A", "D", "E"] },
    C: { id: "C", x: 300, y: 200, neighbors: ["A", "F"] },
    D: { id: "D", x: 50, y: 300, neighbors: ["B"] },
    E: { id: "E", x: 150, y: 300, neighbors: ["B", "F"] },
    F: { id: "F", x: 350, y: 300, neighbors: ["C", "E"] },
  }

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  const dfs = async (nodeId: string, visited: Set<string> = new Set(), stackTrace: string[] = []) => {
    if (!isTraversing || visited.has(nodeId)) return

    visited.add(nodeId)
    stackTrace.push(nodeId)

    setCurrentNode(nodeId)
    setVisitedNodes(Array.from(visited))
    setStack([...stackTrace])

    await sleep(1500)

    for (const neighbor of graph[nodeId].neighbors) {
      if (!visited.has(neighbor) && isTraversing) {
        await dfs(neighbor, visited, [...stackTrace])
      }
    }

    if (stackTrace.length > 0) {
      stackTrace.pop()
      setStack([...stackTrace])
    }
  }

  const bfs = async (startNodeId: string) => {
    const visited = new Set<string>()
    const queue = [startNodeId]

    visited.add(startNodeId)

    while (queue.length > 0 && isTraversing) {
      const nodeId = queue.shift()!

      setCurrentNode(nodeId)
      setVisitedNodes(Array.from(visited))
      setQueue([...queue])

      await sleep(1500)

      for (const neighbor of graph[nodeId].neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor)
          queue.push(neighbor)
        }
      }

      setQueue([...queue])
    }
  }

  const startTraversal = async () => {
    if (isTraversing) return

    setIsTraversing(true)
    setVisitedNodes([])
    setCurrentNode(null)
    setQueue([])
    setStack([])

    try {
      if (algorithm === "dfs") {
        await dfs("A")
      } else {
        await bfs("A")
      }
    } catch (error) {
      console.error("Traversal error:", error)
    }

    setCurrentNode(null)
    setIsTraversing(false)
    setQueue([])
    setStack([])
  }

  const reset = () => {
    setIsTraversing(false)
    setVisitedNodes([])
    setCurrentNode(null)
    setQueue([])
    setStack([])
  }

  const getNodeColor = (nodeId: string) => {
    if (currentNode === nodeId) return "#EF4444"
    if (visitedNodes.includes(nodeId)) return "#10B981"
    return "#3B82F6"
  }

  const renderEdges = () => {
    const edges: JSX.Element[] = []
    Object.values(graph).forEach((node) => {
      node.neighbors.forEach((neighborId) => {
        const neighbor = graph[neighborId]
        if (node.id < neighborId) {
          // Avoid duplicate edges
          edges.push(
            <line
              key={`${node.id}-${neighborId}`}
              x1={node.x}
              y1={node.y}
              x2={neighbor.x}
              y2={neighbor.y}
              stroke="#4B5563"
              strokeWidth="2"
            />,
          )
        }
      })
    })
    return edges
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Graph Traversal Visualizer</CardTitle>
          <CardDescription className="text-gray-400">
            Visualize Depth-First Search (DFS) and Breadth-First Search (BFS) algorithms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-4 items-center">
            <Select value={algorithm} onValueChange={setAlgorithm}>
              <SelectTrigger className="w-48 bg-gray-700 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="dfs">Depth-First Search (DFS)</SelectItem>
                <SelectItem value="bfs">Breadth-First Search (BFS)</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={startTraversal} className="bg-blue-600 hover:bg-blue-700" disabled={isTraversing}>
              <Play className="w-4 h-4 mr-2" />
              Start Traversal
            </Button>

            <Button
              onClick={reset}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900 p-4 rounded-lg">
              <svg width="100%" height="400" viewBox="0 0 400 400">
                {renderEdges()}
                {Object.values(graph).map((node) => (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="25"
                      fill={getNodeColor(node.id)}
                      stroke={getNodeColor(node.id)}
                      strokeWidth="2"
                    />
                    <text x={node.x} y={node.y + 5} textAnchor="middle" fill="white" fontSize="16" fontWeight="bold">
                      {node.id}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-900 p-4 rounded-lg">
                <h3 className="text-white font-semibold mb-2">Traversal Info</h3>
                <div className="space-y-2 text-sm">
                  <div className="text-gray-400">
                    Algorithm: <span className="text-white">{algorithm.toUpperCase()}</span>
                  </div>
                  <div className="text-gray-400">
                    Current Node: <span className="text-red-400">{currentNode || "None"}</span>
                  </div>
                  <div className="text-gray-400">
                    Visited: <span className="text-green-400">{visitedNodes.join(", ") || "None"}</span>
                  </div>
                </div>
              </div>

              {algorithm === "dfs" && stack.length > 0 && (
                <div className="bg-gray-900 p-4 rounded-lg">
                  <h3 className="text-white font-semibold mb-2">Call Stack</h3>
                  <div className="space-y-1">
                    {stack.map((node, index) => (
                      <div key={index} className="text-blue-400 text-sm">
                        {node}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {algorithm === "bfs" && queue.length > 0 && (
                <div className="bg-gray-900 p-4 rounded-lg">
                  <h3 className="text-white font-semibold mb-2">Queue</h3>
                  <div className="space-y-1">
                    {queue.map((node, index) => (
                      <div key={index} className="text-purple-400 text-sm">
                        {node}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
