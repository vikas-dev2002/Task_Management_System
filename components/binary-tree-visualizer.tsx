"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play, RotateCcw } from "lucide-react"

interface TreeNode {
  value: number
  left?: TreeNode
  right?: TreeNode
}

export function BinaryTreeVisualizer() {
  const [traversalType, setTraversalType] = useState("inorder")
  const [visitedNodes, setVisitedNodes] = useState<number[]>([])
  const [currentNode, setCurrentNode] = useState<number | null>(null)
  const [isTraversing, setIsTraversing] = useState(false)

  // Sample binary tree
  const sampleTree: TreeNode = {
    value: 1,
    left: {
      value: 2,
      left: { value: 4 },
      right: { value: 5 },
    },
    right: {
      value: 3,
      left: { value: 6 },
      right: { value: 7 },
    },
  }

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  const inorderTraversal = async (node: TreeNode | undefined, visited: number[] = []) => {
    if (!node || !isTraversing) return visited

    // Left
    if (isTraversing) {
      await inorderTraversal(node.left, visited)
    }

    // Root
    if (isTraversing) {
      setCurrentNode(node.value)
      await sleep(1000)
      visited.push(node.value)
      setVisitedNodes([...visited])
      await sleep(500)
    }

    // Right
    if (isTraversing) {
      await inorderTraversal(node.right, visited)
    }

    return visited
  }

  const preorderTraversal = async (node: TreeNode | undefined, visited: number[] = []) => {
    if (!node || !isTraversing) return visited

    // Root
    if (isTraversing) {
      setCurrentNode(node.value)
      await sleep(1000)
      visited.push(node.value)
      setVisitedNodes([...visited])
      await sleep(500)
    }

    // Left
    if (isTraversing) {
      await preorderTraversal(node.left, visited)
    }

    // Right
    if (isTraversing) {
      await preorderTraversal(node.right, visited)
    }

    return visited
  }

  const postorderTraversal = async (node: TreeNode | undefined, visited: number[] = []) => {
    if (!node || !isTraversing) return visited

    // Left
    if (isTraversing) {
      await postorderTraversal(node.left, visited)
    }

    // Right
    if (isTraversing) {
      await postorderTraversal(node.right, visited)
    }

    // Root
    if (isTraversing) {
      setCurrentNode(node.value)
      await sleep(1000)
      visited.push(node.value)
      setVisitedNodes([...visited])
      await sleep(500)
    }

    return visited
  }

  const startTraversal = async () => {
    console.log("Start traversal clicked")

    if (isTraversing) return

    setIsTraversing(true)
    setVisitedNodes([])
    setCurrentNode(null)

    try {
      switch (traversalType) {
        case "inorder":
          await inorderTraversal(sampleTree)
          break
        case "preorder":
          await preorderTraversal(sampleTree)
          break
        case "postorder":
          await postorderTraversal(sampleTree)
          break
      }
    } catch (error) {
      console.error("Traversal error:", error)
    }

    setCurrentNode(null)
    setIsTraversing(false)
  }

  const reset = () => {
    setIsTraversing(false)
    setVisitedNodes([])
    setCurrentNode(null)
  }

  const getNodeColor = (value: number) => {
    if (currentNode === value) return "bg-red-500 border-red-400"
    if (visitedNodes.includes(value)) return "bg-green-500 border-green-400"
    return "bg-blue-500 border-blue-400"
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Binary Tree Traversal Visualizer</CardTitle>
          <CardDescription className="text-gray-400">Visualize different tree traversal algorithms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-4 items-center">
            <Select value={traversalType} onValueChange={setTraversalType}>
              <SelectTrigger className="w-48 bg-gray-700 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="inorder">Inorder (Left-Root-Right)</SelectItem>
                <SelectItem value="preorder">Preorder (Root-Left-Right)</SelectItem>
                <SelectItem value="postorder">Postorder (Left-Right-Root)</SelectItem>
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

          <div className="bg-gray-900 p-8 rounded-lg">
            <div className="flex flex-col items-center space-y-8">
              {/* Root */}
              <div
                className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(1)}`}
              >
                1
              </div>

              {/* Level 2 */}
              <div className="flex space-x-32">
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(2)}`}
                >
                  2
                </div>
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(3)}`}
                >
                  3
                </div>
              </div>

              {/* Level 3 */}
              <div className="flex space-x-16">
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(4)}`}
                >
                  4
                </div>
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(5)}`}
                >
                  5
                </div>
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(6)}`}
                >
                  6
                </div>
                <div
                  className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-white font-semibold transition-all duration-300 ${getNodeColor(7)}`}
                >
                  7
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <div className="text-white mb-2">Traversal Order: {visitedNodes.join(" → ") || "Not started"}</div>
              {currentNode && <div className="text-red-400">Currently visiting: {currentNode}</div>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
