import React, { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Code,
  FileText,
  Lock,
  Star,
  Zap,
  BookOpen,
  PenTool,
  Layers,
  Divide,
  Edit3,
  Video,
  Play,
  Brain,
  Compass
} from 'lucide-react';

// Define types for learning paths
interface LearningPathNode {
  id: string;
  title: string;
  type: 'lesson' | 'quiz' | 'project' | 'skill';
  status: 'locked' | 'available' | 'completed' | 'in-progress';
  description?: string;
  duration?: number; // in minutes
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  dependsOn?: string[]; // IDs of nodes that must be completed first
  position: { x: number; y: number };
  childNodes?: string[]; // IDs of next nodes
  branches?: { 
    id: string;
    title: string; 
    targetNodeId: string; 
    description?: string;
  }[]; // For branching paths
}

interface PathConnection {
  from: string;
  to: string;
  type: 'required' | 'optional' | 'branch';
  branchId?: string; // If this is a branch connection
}

interface LearningPath {
  id: string;
  title: string;
  description?: string;
  courseId: number;
  nodes: LearningPathNode[];
  connections: PathConnection[];
}

// Set of Node Icons based on type
const nodeIcons = {
  'lesson': <BookOpen size={20} />,
  'quiz': <FileText size={20} />,
  'project': <PenTool size={20} />,
  'skill': <Brain size={20} />
};

// Color mapping for node status
const statusColors = {
  'locked': 'bg-gray-200 text-gray-500 border-gray-300',
  'available': 'bg-blue-50 text-blue-700 border-blue-200 hover:border-blue-400',
  'in-progress': 'bg-yellow-50 text-yellow-700 border-yellow-300 hover:border-yellow-500',
  'completed': 'bg-green-50 text-green-700 border-green-300 hover:border-green-500'
};

// Status icon mapping
const statusIcons = {
  'locked': <Lock size={16} />,
  'available': <Compass size={16} />,
  'in-progress': <Clock size={16} />,
  'completed': <Check size={16} />
};

const LearningPathVisualizer: React.FC<{
  courseId: number;
  editable?: boolean;
  onNodeClick?: (nodeId: string) => void;
  onPathChange?: (path: LearningPath) => void;
}> = ({ courseId, editable = false, onNodeClick, onPathChange }) => {
  // Get container ref for positioning calculations
  const containerRef = useRef<HTMLDivElement>(null);
  
  // For dragging nodes in edit mode
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  
  // State for animation
  const [animatedConnections, setAnimatedConnections] = useState<string[]>([]);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [showBranchMenu, setShowBranchMenu] = useState<string | null>(null);
  
  // Fetch learning path data
  const { data: learningPath, isLoading, error } = useQuery({
    queryKey: ['learningPath', courseId],
    queryFn: async () => {
      try {
        // Fetch path from API
        const response = await fetch(`/api/courses/${courseId}/learning-path`);
        if (!response.ok) {
          throw new Error('Failed to fetch learning path');
        }
        return await response.json();
      } catch (error) {
        console.error('Error fetching learning path:', error);
        
        // For demo purposes, return a mock path if API is not ready yet
        return DEMO_LEARNING_PATH;
      }
    },
  });
  
  // Create a mutable copy for editing
  const [editablePath, setEditablePath] = useState<LearningPath | null>(null);
  
  useEffect(() => {
    if (learningPath) {
      setEditablePath(JSON.parse(JSON.stringify(learningPath)));
    }
  }, [learningPath]);
  
  // Handle node click events
  const handleNodeClick = (nodeId: string) => {
    if (onNodeClick) {
      onNodeClick(nodeId);
    }
    
    // Visualize the path to this node with animation
    if (!editable) {
      animatePath(nodeId);
    }
  };
  
  // Animate the path leading to a selected node
  const animatePath = (targetNodeId: string) => {
    if (!learningPath) return;
    
    // Find all connections that lead to the target node
    const connectionsToAnimate: string[] = [];
    const findConnections = (nodeId: string, visited = new Set<string>()) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);
      
      for (const conn of learningPath.connections) {
        if (conn.to === nodeId) {
          connectionsToAnimate.push(`${conn.from}-${conn.to}`);
          findConnections(conn.from, visited);
        }
      }
    };
    
    findConnections(targetNodeId);
    
    // Reset and then animate the connections sequentially
    setAnimatedConnections([]);
    setTimeout(() => {
      setAnimatedConnections(connectionsToAnimate);
    }, 100);
  };
  
  // Handle node drag in edit mode
  const handleDragStart = (nodeId: string) => {
    if (!editable) return;
    setDraggedNode(nodeId);
  };
  
  const handleDrag = (e: React.DragEvent, nodeId: string) => {
    if (!editable || !editablePath) return;
    
    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - containerRect.left;
      const y = e.clientY - containerRect.top;
      
      // Update node position
      const updatedNodes = editablePath.nodes.map(node => 
        node.id === nodeId 
          ? { ...node, position: { x, y } } 
          : node
      );
      
      setEditablePath({
        ...editablePath,
        nodes: updatedNodes
      });
    }
  };
  
  const handleDragEnd = () => {
    if (!editable || !editablePath) return;
    setDraggedNode(null);
    
    // Notify parent component of the path change
    if (onPathChange) {
      onPathChange(editablePath);
    }
  };
  
  // Handle branch selection
  const handleBranchSelect = (nodeId: string, branchId: string) => {
    if (!learningPath) return;
    
    // Find the node and branch
    const node = learningPath.nodes.find(n => n.id === nodeId);
    if (!node || !node.branches) return;
    
    const branch = node.branches.find(b => b.id === branchId);
    if (!branch) return;
    
    // Navigate to the target node of this branch
    const targetNodeId = branch.targetNodeId;
    if (onNodeClick) {
      onNodeClick(targetNodeId);
    }
    
    // Animate the selected branch
    const branchConnection = learningPath.connections.find(
      conn => conn.from === nodeId && conn.to === targetNodeId && conn.branchId === branchId
    );
    
    if (branchConnection) {
      setAnimatedConnections([`${nodeId}-${targetNodeId}`]);
    }
    
    setShowBranchMenu(null);
  };
  
  // Render path connections as SVG
  const renderConnections = () => {
    if (!editablePath) return null;
    
    return editablePath.connections.map((conn) => {
      const fromNode = editablePath.nodes.find(n => n.id === conn.from);
      const toNode = editablePath.nodes.find(n => n.id === conn.to);
      
      if (!fromNode || !toNode) return null;
      
      const fromX = fromNode.position.x + 75; // Node width / 2
      const fromY = fromNode.position.y + 50; // Node height / 2
      const toX = toNode.position.x + 75;
      const toY = toNode.position.y + 50;
      
      // Calculate control points for curves
      const dx = toX - fromX;
      const dy = toY - fromY;
      const controlX1 = fromX + dx * 0.4;
      const controlY1 = fromY + dy * 0.1;
      const controlX2 = fromX + dx * 0.6;
      const controlY2 = fromY + dy * 0.9;
      
      const connectionId = `${conn.from}-${conn.to}`;
      const isAnimated = animatedConnections.includes(connectionId);
      const isHighlighted = hoveredNode === conn.from || hoveredNode === conn.to;
      
      // Styling based on connection type
      let pathColor = '#d1d5db'; // Default gray
      let pathWidth = 2;
      let dashArray = '';
      
      if (conn.type === 'required') {
        pathColor = '#3b82f6'; // Blue for required
      } else if (conn.type === 'optional') {
        pathColor = '#8b5cf6'; // Purple for optional
        dashArray = '5,5';
      } else if (conn.type === 'branch') {
        pathColor = '#10b981'; // Green for branches
      }
      
      if (isHighlighted) {
        pathWidth = 3;
        pathColor = '#f59e0b'; // Amber when highlighted
      }
      
      if (isAnimated) {
        pathColor = '#ef4444'; // Red when animated
        pathWidth = 3;
      }
      
      return (
        <motion.path
          key={connectionId}
          d={`M ${fromX} ${fromY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${toX} ${toY}`}
          fill="none"
          stroke={pathColor}
          strokeWidth={pathWidth}
          strokeDasharray={dashArray}
          initial={isAnimated ? { pathLength: 0 } : { pathLength: 1 }}
          animate={isAnimated ? { pathLength: 1 } : { pathLength: 1 }}
          transition={{ duration: isAnimated ? 0.8 : 0 }}
          markerEnd={`url(#arrow-${conn.type}${isAnimated ? '-animated' : ''})`}
        />
      );
    });
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading learning path...</span>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="text-center p-6 bg-red-50 rounded-lg">
        <p className="text-red-500">Error loading the learning path. Please try again later.</p>
      </div>
    );
  }
  
  if (!editablePath) {
    return (
      <div className="text-center p-6">
        <p>No learning path available for this course.</p>
      </div>
    );
  }

  return (
    <div className="learning-path-container relative overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold">{editablePath.title}</h3>
        {editablePath.description && (
          <p className="text-sm text-gray-500 mt-1">{editablePath.description}</p>
        )}
      </div>
      
      <div 
        ref={containerRef} 
        className="learning-path-viewport relative h-[500px] overflow-auto p-6"
        style={{ minWidth: '100%', minHeight: '500px' }}
      >
        {/* SVG layer for connections */}
        <svg 
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
          style={{ minWidth: '100%', minHeight: '100%' }}
        >
          {/* Define arrow markers */}
          <defs>
            <marker
              id="arrow-required"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
            </marker>
            <marker
              id="arrow-optional"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#8b5cf6" />
            </marker>
            <marker
              id="arrow-branch"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
            </marker>
            <marker
              id="arrow-required-animated"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
            <marker
              id="arrow-optional-animated"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
            <marker
              id="arrow-branch-animated"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
          </defs>
          
          {/* Render connections between nodes */}
          {renderConnections()}
        </svg>
        
        {/* Nodes layer */}
        <div className="relative">
          {editablePath.nodes.map((node) => (
            <div 
              key={node.id}
              className={`absolute p-2 rounded-lg border-2 transition-all duration-200 ${statusColors[node.status]} ${hoveredNode === node.id ? 'ring-2 ring-blue-400 shadow-lg' : ''} ${editable ? 'cursor-move' : 'cursor-pointer'}`}
              style={{ 
                left: `${node.position.x}px`, 
                top: `${node.position.y}px`,
                width: '150px',
                zIndex: hoveredNode === node.id ? 10 : 1
              }}
              onClick={() => node.status !== 'locked' && handleNodeClick(node.id)}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              draggable={editable}
              onDragStart={() => handleDragStart(node.id)}
              onDrag={(e) => handleDrag(e, node.id)}
              onDragEnd={handleDragEnd}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {nodeIcons[node.type]}
                  <div className="ml-2 w-3 h-3">
                    {statusIcons[node.status]}
                  </div>
                </div>
                {node.branches && node.branches.length > 0 && (
                  <button 
                    className="text-gray-500 hover:text-gray-700 focus:outline-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowBranchMenu(showBranchMenu === node.id ? null : node.id);
                    }}
                  >
                    <ChevronDown size={16} />
                  </button>
                )}
              </div>
              
              <h4 className="text-sm font-medium mt-1">{node.title}</h4>
              
              {node.duration && (
                <div className="flex items-center mt-1 text-xs text-gray-500">
                  <Clock size={12} className="mr-1" />
                  <span>{node.duration} min</span>
                </div>
              )}
              
              {/* Branch menu popup */}
              {showBranchMenu === node.id && node.branches && (
                <div className="absolute top-full left-0 z-20 mt-1 w-48 rounded-md bg-white shadow-lg border border-gray-200">
                  <div className="py-1">
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b">
                      Choose your path:
                    </div>
                    {node.branches.map((branch) => (
                      <button
                        key={branch.id}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => handleBranchSelect(node.id, branch.id)}
                      >
                        {branch.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Controls and legend */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex flex-wrap justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-xs text-gray-600">Required</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
              <span className="text-xs text-gray-600">Optional</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-xs text-gray-600">Branch</span>
            </div>
          </div>
          
          {editable && (
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => {
                if (onPathChange && editablePath) {
                  onPathChange(editablePath);
                }
              }}
            >
              Save Changes
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

// Demo learning path for testing/preview
const DEMO_LEARNING_PATH: LearningPath = {
  id: 'path1',
  title: 'Web Development Fundamentals',
  description: 'Learn the core skills of modern web development',
  courseId: 1,
  nodes: [
    {
      id: 'node1',
      title: 'HTML Basics',
      type: 'lesson',
      status: 'completed',
      description: 'Introduction to HTML',
      duration: 30,
      position: { x: 100, y: 100 }
    },
    {
      id: 'node2',
      title: 'CSS Styling',
      type: 'lesson',
      status: 'completed',
      description: 'Learn CSS fundamentals',
      duration: 45,
      position: { x: 300, y: 100 },
      dependsOn: ['node1']
    },
    {
      id: 'node3',
      title: 'Layout Quiz',
      type: 'quiz',
      status: 'completed',
      description: 'Test your HTML & CSS knowledge',
      position: { x: 500, y: 100 },
      dependsOn: ['node2']
    },
    {
      id: 'node4',
      title: 'JavaScript Basics',
      type: 'lesson',
      status: 'in-progress',
      description: 'Introduction to JavaScript',
      duration: 60,
      position: { x: 300, y: 250 },
      dependsOn: ['node2'],
      branches: [
        {
          id: 'branch1',
          title: 'Frontend Path',
          targetNodeId: 'node5',
          description: 'Focus on UI development'
        },
        {
          id: 'branch2',
          title: 'Backend Path',
          targetNodeId: 'node6',
          description: 'Focus on server-side development'
        }
      ]
    },
    {
      id: 'node5',
      title: 'React Fundamentals',
      type: 'lesson',
      status: 'available',
      description: 'Learn React basics',
      duration: 90,
      position: { x: 150, y: 400 },
      dependsOn: ['node4']
    },
    {
      id: 'node6',
      title: 'Node.js Basics',
      type: 'lesson',
      status: 'locked',
      description: 'Server-side JavaScript with Node.js',
      duration: 75,
      position: { x: 450, y: 400 },
      dependsOn: ['node4']
    },
    {
      id: 'node7',
      title: 'Final Project',
      type: 'project',
      status: 'locked',
      description: 'Build a complete web application',
      position: { x: 300, y: 550 },
      dependsOn: ['node5', 'node6']
    }
  ],
  connections: [
    { from: 'node1', to: 'node2', type: 'required' },
    { from: 'node2', to: 'node3', type: 'required' },
    { from: 'node2', to: 'node4', type: 'required' },
    { from: 'node4', to: 'node5', type: 'branch', branchId: 'branch1' },
    { from: 'node4', to: 'node6', type: 'branch', branchId: 'branch2' },
    { from: 'node5', to: 'node7', type: 'required' },
    { from: 'node6', to: 'node7', type: 'required' }
  ]
};

export default LearningPathVisualizer;