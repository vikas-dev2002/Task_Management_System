"use client"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { BarChart3, Search, Layers, GitBranch, Binary, Network, Code2 } from "lucide-react"

interface SidebarProps {
  activeSection: string
  setActiveSection: (section: string) => void
}

export function Sidebar({ activeSection, setActiveSection }: SidebarProps) {
  const sections = [
    {
      id: "sorting",
      label: "Sorting Algorithms",
      icon: BarChart3,
      algorithms: ["Bubble Sort", "Selection Sort", "Insertion Sort", "Merge Sort", "Quick Sort", "Heap Sort"],
    },
    {
      id: "searching",
      label: "Searching Algorithms",
      icon: Search,
      algorithms: ["Linear Search", "Binary Search", "Jump Search", "Interpolation Search"],
    },
    {
      id: "stack-queue",
      label: "Stack & Queue",
      icon: Layers,
      algorithms: ["Stack Operations", "Queue Operations", "Circular Queue", "Priority Queue"],
    },
    {
      id: "binary-tree",
      label: "Binary Tree",
      icon: GitBranch,
      algorithms: ["Inorder Traversal", "Preorder Traversal", "Postorder Traversal", "Level Order"],
    },
    {
      id: "bst",
      label: "Binary Search Tree",
      icon: Binary,
      algorithms: ["Insert", "Delete", "Search", "Find Min/Max"],
    },
    {
      id: "graph",
      label: "Graph Traversal",
      icon: Network,
      algorithms: ["Depth First Search", "Breadth First Search", "Dijkstra's Algorithm"],
    },
  ]

  return (
    <div className="w-80 bg-gray-800 border-r border-gray-700">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <Code2 className="h-8 w-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">DSA Visualizer</h1>
        </div>

        <ScrollArea className="h-[calc(100vh-120px)]">
          <div className="space-y-4">
            {sections.map((section) => {
              const Icon = section.icon
              return (
                <div key={section.id}>
                  <Button
                    variant={activeSection === section.id ? "secondary" : "ghost"}
                    className={`w-full justify-start text-left h-auto p-3 ${
                      activeSection === section.id
                        ? "bg-blue-600 hover:bg-blue-700 text-white"
                        : "text-gray-300 hover:text-white hover:bg-gray-700"
                    }`}
                    onClick={() => setActiveSection(section.id)}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    <div>
                      <div className="font-medium">{section.label}</div>
                      <div className="text-xs opacity-70 mt-1">{section.algorithms.length} algorithms</div>
                    </div>
                  </Button>
                  {activeSection === section.id && (
                    <div className="ml-8 mt-2 space-y-1">
                      {section.algorithms.map((algo) => (
                        <div key={algo} className="text-sm text-gray-400 py-1">
                          • {algo}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}
