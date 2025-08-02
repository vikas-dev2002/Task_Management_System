"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, Trash2, RotateCcw } from "lucide-react"
import type { JSX } from "react/jsx-runtime" // Import JSX to fix the undeclared variable error

interface BSTNode {
  value: number
  left?: BSTNode
  right?: BSTNode
}

export function BSTVisualizer() {
  const [root, setRoot] = useState<BSTNode | null>(null)
  const [inputValue, setInputValue] = useState("")
  const [searchValue, setSearchValue] = useState("")
  const [highlightedNodes, setHighlightedNodes] = useState<number[]>([])
  const [foundNode, setFoundNode] = useState<number | null>(null)

  const insertNode = (node: BSTNode | null, value: number): BSTNode => {
    if (!node) {
      return { value }
    }

    if (value < node.value) {
      node.left = insertNode(node.left || null, value)
    } else if (value > node.value) {
      node.right = insertNode(node.right || null, value)
    }

    return node
  }

  const deleteNode = (node: BSTNode | null, value: number): BSTNode | null => {
    if (!node) return null

    if (value < node.value) {
      node.left = deleteNode(node.left || null, value)
    } else if (value > node.value) {
      node.right = deleteNode(node.right || null, value)
    } else {
      if (!node.left) return node.right || null
      if (!node.right) return node.left || null

      const minRight = findMin(node.right)
      node.value = minRight.value
      node.right = deleteNode(node.right, minRight.value)
    }

    return node
  }

  const findMin = (node: BSTNode): BSTNode => {
    while (node.left) {
      node = node.left
    }
    return node
  }

  const searchNode = async (node: BSTNode | null, value: number, path: number[] = []): Promise<boolean> => {
    if (!node) {
      setHighlightedNodes(path)
      setFoundNode(null)
      return false
    }

    const newPath = [...path, node.value]
    setHighlightedNodes(newPath)

    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (node.value === value) {
      setFoundNode(node.value)
      return true
    }

    if (value < node.value) {
      return await searchNode(node.left || null, value, newPath)
    } else {
      return await searchNode(node.right || null, value, newPath)
    }
  }

  const handleInsert = () => {
    if (inputValue.trim() && !isNaN(Number(inputValue))) {
      const value = Number(inputValue)
      setRoot(insertNode(root, value))
      setInputValue("")
      setHighlightedNodes([])
      setFoundNode(null)
    }
  }

  const handleDelete = () => {
    if (inputValue.trim() && !isNaN(Number(inputValue))) {
      const value = Number(inputValue)
      setRoot(deleteNode(root, value))
      setInputValue("")
      setHighlightedNodes([])
      setFoundNode(null)
    }
  }

  const handleSearch = async () => {
    if (searchValue.trim() && !isNaN(Number(searchValue)) && root) {
      const value = Number(searchValue)
      setHighlightedNodes([])
      setFoundNode(null)

      try {
        await searchNode(root, value)
      } catch (error) {
        console.error("Search error:", error)
      }
    }
  }

  const reset = () => {
    setRoot(null)
    setInputValue("")
    setSearchValue("")
    setHighlightedNodes([])
    setFoundNode(null)
  }

  const renderTree = (node: BSTNode | null, x = 400, y = 50, level = 0): JSX.Element[] => {
    if (!node) return []

    const elements: JSX.Element[] = []
    const horizontalSpacing = 200 / (level + 1)

    // Render connections
    if (node.left) {
      elements.push(
        <line
          key={`line-left-${node.value}`}
          x1={x}
          y1={y + 25}
          x2={x - horizontalSpacing}
          y2={y + 75}
          stroke="#4B5563"
          strokeWidth="2"
        />,
      )
    }

    if (node.right) {
      elements.push(
        <line
          key={`line-right-${node.value}`}
          x1={x}
          y1={y + 25}
          x2={x + horizontalSpacing}
          y2={y + 75}
          stroke="#4B5563"
          strokeWidth="2"
        />,
      )
    }

    // Render node
    const isHighlighted = highlightedNodes.includes(node.value)
    const isFound = foundNode === node.value

    elements.push(
      <g key={`node-${node.value}`}>
        <circle
          cx={x}
          cy={y}
          r="25"
          fill={isFound ? "#10B981" : isHighlighted ? "#EF4444" : "#3B82F6"}
          stroke={isFound ? "#059669" : isHighlighted ? "#DC2626" : "#2563EB"}
          strokeWidth="2"
        />
        <text x={x} y={y + 5} textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">
          {node.value}
        </text>
      </g>,
    )

    // Render children
    elements.push(...renderTree(node.left, x - horizontalSpacing, y + 100, level + 1))
    elements.push(...renderTree(node.right, x + horizontalSpacing, y + 100, level + 1))

    return elements
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Binary Search Tree Visualizer</CardTitle>
          <CardDescription className="text-gray-400">
            Insert, delete, and search operations on a Binary Search Tree
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-4 items-center">
            <Input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter a number"
              className="w-48 bg-gray-700 border-gray-600 text-white"
            />
            <Button onClick={handleInsert} className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Insert
            </Button>
            <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>

          <div className="flex gap-4 items-center">
            <Input
              type="number"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search for a number"
              className="w-48 bg-gray-700 border-gray-600 text-white"
            />
            <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
            <Button
              onClick={reset}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Clear Tree
            </Button>
          </div>

          <div className="bg-gray-900 p-4 rounded-lg min-h-[500px]">
            {root ? (
              <svg width="100%" height="500" viewBox="0 0 800 500">
                {renderTree(root)}
              </svg>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                Tree is empty. Insert some numbers to get started!
              </div>
            )}
          </div>

          {highlightedNodes.length > 0 && (
            <div className="text-center">
              <p className="text-blue-400">Search path: {highlightedNodes.join(" → ")}</p>
              {foundNode && <p className="text-green-400 mt-2">Found {foundNode}!</p>}
              {!foundNode && highlightedNodes.length > 0 && (
                <p className="text-red-400 mt-2">Value not found in tree</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
