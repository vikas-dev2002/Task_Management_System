"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Play, RotateCcw } from "lucide-react"

export function SearchingVisualizer() {
  const [array, setArray] = useState<number[]>([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29])
  const [target, setTarget] = useState(15)
  const [algorithm, setAlgorithm] = useState("binary")
  const [currentIndex, setCurrentIndex] = useState(-1)
  const [searchRange, setSearchRange] = useState<[number, number]>([-1, -1])
  const [found, setFound] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [message, setMessage] = useState("")

  const isSearchingRef = useRef(false)

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  const linearSearch = async () => {
    console.log("Starting linear search for:", target)
    setMessage(`Searching for ${target} using Linear Search...`)

    for (let i = 0; i < array.length && isSearchingRef.current; i++) {
      setCurrentIndex(i)
      await sleep(500)

      if (array[i] === target) {
        setFound(true)
        setMessage(`Found ${target} at index ${i}!`)
        return
      }
    }

    if (isSearchingRef.current) {
      setMessage(`${target} not found in the array`)
    }
    setCurrentIndex(-1)
  }

  const binarySearch = async () => {
    console.log("Starting binary search for:", target)
    setMessage(`Searching for ${target} using Binary Search...`)

    let left = 0
    let right = array.length - 1

    while (left <= right && isSearchingRef.current) {
      setSearchRange([left, right])
      await sleep(800)

      const mid = Math.floor((left + right) / 2)
      setCurrentIndex(mid)
      await sleep(800)

      if (array[mid] === target) {
        setFound(true)
        setMessage(`Found ${target} at index ${mid}!`)
        return
      }

      if (array[mid] < target) {
        left = mid + 1
      } else {
        right = mid - 1
      }
    }

    if (isSearchingRef.current) {
      setMessage(`${target} not found in the array`)
    }
    setCurrentIndex(-1)
    setSearchRange([-1, -1])
  }

  const handleSearch = async () => {
    console.log("Search button clicked")

    if (isSearching) return

    setIsSearching(true)
    isSearchingRef.current = true
    setFound(false)
    setCurrentIndex(-1)
    setSearchRange([-1, -1])
    setMessage("")

    try {
      if (algorithm === "linear") {
        await linearSearch()
      } else {
        await binarySearch()
      }
    } catch (error) {
      console.error("Search error:", error)
      setMessage("Search encountered an error")
    }

    isSearchingRef.current = false
    setIsSearching(false)
  }

  const handleReset = () => {
    isSearchingRef.current = false
    setIsSearching(false)
    setCurrentIndex(-1)
    setSearchRange([-1, -1])
    setFound(false)
    setMessage("")
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Searching Algorithm Visualizer</CardTitle>
          <CardDescription className="text-gray-400">
            Visualize how different searching algorithms find elements in arrays
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-4 items-center">
            <Select value={algorithm} onValueChange={setAlgorithm} disabled={isSearching}>
              <SelectTrigger className="w-48 bg-gray-700 border-gray-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="linear">Linear Search</SelectItem>
                <SelectItem value="binary">Binary Search</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="number"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              placeholder="Target value"
              className="w-32 bg-gray-700 border-gray-600 text-white"
              disabled={isSearching}
            />

            <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700" disabled={isSearching}>
              <Play className="w-4 h-4 mr-2" />
              {isSearching ? "Searching..." : "Search"}
            </Button>

            <Button
              onClick={handleReset}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
              disabled={isSearching}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg">
            <div className="flex justify-center items-center gap-2 flex-wrap">
              {array.map((value, index) => (
                <div
                  key={index}
                  className={`w-12 h-12 flex items-center justify-center rounded border-2 transition-all duration-300 ${
                    found && currentIndex === index
                      ? "bg-green-500 border-green-400 text-white"
                      : currentIndex === index
                        ? "bg-red-500 border-red-400 text-white"
                        : searchRange[0] <= index && index <= searchRange[1] && algorithm === "binary"
                          ? "bg-yellow-500 border-yellow-400 text-black"
                          : "bg-gray-700 border-gray-600 text-white"
                  }`}
                >
                  {value}
                </div>
              ))}
            </div>

            <div className="mt-4 text-center">
              {message && (
                <p
                  className={`font-semibold ${
                    found
                      ? "text-green-400"
                      : isSearching
                        ? "text-blue-400"
                        : message.includes("not found")
                          ? "text-red-400"
                          : "text-gray-400"
                  }`}
                >
                  {message}
                </p>
              )}
              {!message && !isSearching && (
                <p className="text-gray-400">Enter a target value and click "Search" to start</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
