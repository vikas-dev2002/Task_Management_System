"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { SortingVisualizer } from "@/components/sorting-visualizer"
import { SearchingVisualizer } from "@/components/searching-visualizer"
import { StackQueueVisualizer } from "@/components/stack-queue-visualizer"
import { BinaryTreeVisualizer } from "@/components/binary-tree-visualizer"
import { BSTVisualizer } from "@/components/bst-visualizer"
import { GraphVisualizer } from "@/components/graph-visualizer"

export default function DSAVisualizer() {
  const [activeSection, setActiveSection] = useState("sorting")

  const renderContent = () => {
    switch (activeSection) {
      case "sorting":
        return <SortingVisualizer />
      case "searching":
        return <SearchingVisualizer />
      case "stack-queue":
        return <StackQueueVisualizer />
      case "binary-tree":
        return <BinaryTreeVisualizer />
      case "bst":
        return <BSTVisualizer />
      case "graph":
        return <GraphVisualizer />
      default:
        return <SortingVisualizer />
    }
  }

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <main className="flex-1 overflow-auto">{renderContent()}</main>
    </div>
  )
}
