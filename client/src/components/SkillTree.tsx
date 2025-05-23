import React, { useState, useEffect, useRef } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion } from 'framer-motion';
import {
  Plus,
  Trash2,
  ArrowRight,
  ArrowDownRight,
  Maximize,
  Minimize,
  Lock,
  Unlock,
  Settings,
  Save,
  Star,
  Award,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Check,
  Edit,
  GripVertical,
  X
} from 'lucide-react';

// Define types for skill tree nodes
interface SkillNode {
  id: string;
  title: string;
  description: string;
  type: 'lesson' | 'quiz' | 'checkpoint' | 'project';
  status: 'locked' | 'unlocked' | 'completed' | 'in-progress';
  xp: number;
  position: { x: number; y: number };
  prerequisites: string[]; // IDs of nodes that must be completed first
  children: string[]; // IDs of nodes that come after this one
  lessonId?: number; // Reference to actual lesson if applicable
}

interface SkillTreeProps {
  courseId: number;
  editable?: boolean;
  onSave?: (nodes: SkillNode[]) => void;
  onNodeClick?: (nodeId: string) => void;
}

const DEMO_SKILL_NODES: SkillNode[] = [
  {
    id: 'node1',
    title: 'JavaScript Basics',
    description: 'Introduction to JavaScript syntax',
    type: 'lesson',
    status: 'completed',
    xp: 100,
    position: { x: 100, y: 100 },
    prerequisites: [],
    children: ['node2', 'node3']
  },
  {
    id: 'node2',
    title: 'Variables & Data Types',
    description: 'Learn about variables and primitive types',
    type: 'lesson',
    status: 'completed',
    xp: 120,
    position: { x: 100, y: 220 },
    prerequisites: ['node1'],
    children: ['node4']
  },
  {
    id: 'node3',
    title: 'Functions',
    description: 'Working with JavaScript functions',
    type: 'lesson',
    status: 'in-progress',
    xp: 150,
    position: { x: 300, y: 220 },
    prerequisites: ['node1'],
    children: ['node4', 'node5']
  },
  {
    id: 'node4',
    title: 'Basic Quiz',
    description: 'Test your knowledge of basics',
    type: 'quiz',
    status: 'locked',
    xp: 200,
    position: { x: 200, y: 340 },
    prerequisites: ['node2', 'node3'],
    children: ['node6']
  },
  {
    id: 'node5',
    title: 'Advanced Functions',
    description: 'Closures and higher-order functions',
    type: 'lesson',
    status: 'locked',
    xp: 180,
    position: { x: 400, y: 340 },
    prerequisites: ['node3'],
    children: ['node7']
  },
  {
    id: 'node6',
    title: 'Mini Project',
    description: 'Build a simple calculator',
    type: 'project',
    status: 'locked',
    xp: 300,
    position: { x: 200, y: 460 },
    prerequisites: ['node4'],
    children: ['node8']
  },
  {
    id: 'node7',
    title: 'Asynchronous JS',
    description: 'Promises and async/await',
    type: 'lesson',
    status: 'locked',
    xp: 220,
    position: { x: 400, y: 460 },
    prerequisites: ['node5'],
    children: ['node8']
  },
  {
    id: 'node8',
    title: 'Module Checkpoint',
    description: 'Comprehensive assessment of JavaScript basics',
    type: 'checkpoint',
    status: 'locked',
    xp: 500,
    position: { x: 300, y: 580 },
    prerequisites: ['node6', 'node7'],
    children: []
  }
];

const nodeColors = {
  lesson: {
    locked: 'bg-gray-100 border-gray-300 text-gray-500',
    unlocked: 'bg-blue-50 border-blue-200 text-blue-700',
    'in-progress': 'bg-yellow-50 border-yellow-300 text-yellow-700',
    completed: 'bg-green-50 border-green-200 text-green-700'
  },
  quiz: {
    locked: 'bg-gray-100 border-gray-300 text-gray-500',
    unlocked: 'bg-purple-50 border-purple-200 text-purple-700',
    'in-progress': 'bg-purple-100 border-purple-300 text-purple-700',
    completed: 'bg-purple-50 border-purple-200 text-purple-700'
  },
  checkpoint: {
    locked: 'bg-gray-100 border-gray-300 text-gray-500',
    unlocked: 'bg-orange-50 border-orange-200 text-orange-700',
    'in-progress': 'bg-orange-100 border-orange-300 text-orange-700',
    completed: 'bg-orange-50 border-orange-200 text-orange-700'
  },
  project: {
    locked: 'bg-gray-100 border-gray-300 text-gray-500',
    unlocked: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    'in-progress': 'bg-emerald-100 border-emerald-300 text-emerald-700',
    completed: 'bg-emerald-50 border-emerald-200 text-emerald-700'
  }
};

const nodeIcons = {
  lesson: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>,
  quiz: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  checkpoint: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>,
  project: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="7.5 4.21 12 6.81 16.5 4.21"></polyline><polyline points="7.5 19.79 7.5 14.6 3 12"></polyline><polyline points="21 12 16.5 14.6 16.5 19.79"></polyline><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
};

const statusIcons = {
  locked: <Lock size={14} />,
  unlocked: <Unlock size={14} />,
  'in-progress': <Star size={14} />,
  completed: <Check size={14} />
};

const SkillTree: React.FC<SkillTreeProps> = ({ 
  courseId, 
  editable = false, 
  onSave, 
  onNodeClick 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<SkillNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lines, setLines] = useState<JSX.Element[]>([]);
  
  // State for animations
  const [animatedPaths, setAnimatedPaths] = useState<string[]>([]);
  
  // Load nodes from server or use demo data
  useEffect(() => {
    // Would typically fetch from API
    // For now use demo data
    setNodes(DEMO_SKILL_NODES);
    setIsLoading(false);
  }, [courseId]);
  
  // Recalculate connecting lines whenever nodes change
  useEffect(() => {
    if (nodes.length > 0) {
      renderConnections();
    }
  }, [nodes, selectedNode, animatedPaths]);
  
  // Draw connections between nodes
  const renderConnections = () => {
    const newLines: JSX.Element[] = [];
    
    nodes.forEach(node => {
      node.children.forEach(childId => {
        const childNode = nodes.find(n => n.id === childId);
        
        if (!childNode) return;
        
        // Calculate start and end points
        const startX = node.position.x + 80; // width/2
        const startY = node.position.y + 50; // height/2
        const endX = childNode.position.x + 80;
        const endY = childNode.position.y + 50;
        
        // Calculate control points for curved lines
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;
        
        // Path ID for animations
        const pathId = `${node.id}-${childId}`;
        const isAnimated = animatedPaths.includes(pathId);
        const isSelected = selectedNode === node.id || selectedNode === childId;
        
        // Set styles based on status
        let strokeColor = '#d1d5db'; // Default gray
        let strokeWidth = 2;
        let dashArray = '';
        
        // If child is unlocked, change color
        if (childNode.status !== 'locked') {
          strokeColor = '#3b82f6'; // Blue for active connections
        }
        
        // If either node in the connection is selected, highlight
        if (isSelected) {
          strokeColor = '#f59e0b'; // Amber
          strokeWidth = 3;
        }
        
        // If this connection is being animated
        if (isAnimated) {
          strokeColor = '#ef4444'; // Red
          strokeWidth = 3;
        }
        
        // Create SVG path
        newLines.push(
          <motion.path
            key={pathId}
            d={`M ${startX} ${startY} Q ${midX + 30} ${midY}, ${endX} ${endY}`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={dashArray}
            initial={isAnimated ? { pathLength: 0 } : { pathLength: 1 }}
            animate={isAnimated ? { pathLength: 1 } : { pathLength: 1 }}
            transition={{ duration: isAnimated ? 0.8 : 0 }}
            markerEnd={`url(#arrowhead-${isAnimated ? 'animated' : 'normal'})`}
          />
        );
      });
    });
    
    setLines(newLines);
  };
  
  // Handle node drag in edit mode
  const handleNodeDrag = (nodeId: string, newPosition: { x: number; y: number }) => {
    if (!editable) return;
    
    setNodes(prevNodes => prevNodes.map(node => 
      node.id === nodeId 
        ? { ...node, position: newPosition } 
        : node
    ));
  };
  
  // Handle node click
  const handleNodeClick = (nodeId: string) => {
    // Skip if node is locked and we're not in edit mode
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    
    if (node.status === 'locked' && !editable) return;
    
    setSelectedNode(nodeId);
    
    if (onNodeClick) {
      onNodeClick(nodeId);
    }
    
    // Visualize path to this node
    animatePath(nodeId);
  };
  
  // Animate the path to a selected node
  const animatePath = (nodeId: string) => {
    // Find all connections leading to this node
    const pathsToAnimate: string[] = [];
    
    // Reset animations
    setAnimatedPaths([]);
    
    // Function to recursively find prerequisites
    const findPrerequisites = (id: string, visited = new Set<string>()) => {
      if (visited.has(id)) return;
      visited.add(id);
      
      const node = nodes.find(n => n.id === id);
      if (!node) return;
      
      node.prerequisites.forEach(prereqId => {
        pathsToAnimate.push(`${prereqId}-${id}`);
        findPrerequisites(prereqId, visited);
      });
    };
    
    findPrerequisites(nodeId);
    
    // Apply animations
    setTimeout(() => {
      setAnimatedPaths(pathsToAnimate);
    }, 100);
  };
  
  // Add a new node in edit mode
  const handleAddNode = () => {
    if (!editable) return;
    
    const newId = `node${Date.now()}`;
    const newNode: SkillNode = {
      id: newId,
      title: 'New Node',
      description: 'Description of this node',
      type: 'lesson',
      status: 'locked',
      xp: 100,
      position: { x: 300, y: 300 },
      prerequisites: [],
      children: []
    };
    
    setNodes([...nodes, newNode]);
    setSelectedNode(newId);
  };
  
  // Delete a node in edit mode
  const handleDeleteNode = (nodeId: string) => {
    if (!editable) return;
    
    // Remove the node
    const updatedNodes = nodes.filter(node => node.id !== nodeId);
    
    // Remove references to this node in prerequisites and children
    const cleanedNodes = updatedNodes.map(node => ({
      ...node,
      prerequisites: node.prerequisites.filter(id => id !== nodeId),
      children: node.children.filter(id => id !== nodeId)
    }));
    
    setNodes(cleanedNodes);
    setSelectedNode(null);
  };
  
  // Update node properties
  const handleUpdateNode = (nodeId: string, updates: Partial<SkillNode>) => {
    if (!editable) return;
    
    setNodes(prevNodes => prevNodes.map(node => 
      node.id === nodeId 
        ? { ...node, ...updates } 
        : node
    ));
  };
  
  // Connect two nodes
  const handleConnectNodes = (fromId: string, toId: string) => {
    if (!editable) return;
    
    // Prevent circular dependencies
    if (fromId === toId) return;
    
    setNodes(prevNodes => {
      // Add toId to fromNode's children
      const updatedNodes = prevNodes.map(node => 
        node.id === fromId 
          ? { ...node, children: [...node.children.filter(id => id !== toId), toId] } 
          : node
      );
      
      // Add fromId to toNode's prerequisites
      return updatedNodes.map(node => 
        node.id === toId 
          ? { ...node, prerequisites: [...node.prerequisites.filter(id => id !== fromId), fromId] } 
          : node
      );
    });
  };
  
  // Remove connection between nodes
  const handleRemoveConnection = (fromId: string, toId: string) => {
    if (!editable) return;
    
    setNodes(prevNodes => {
      // Remove toId from fromNode's children
      const updatedNodes = prevNodes.map(node => 
        node.id === fromId 
          ? { ...node, children: node.children.filter(id => id !== toId) } 
          : node
      );
      
      // Remove fromId from toNode's prerequisites
      return updatedNodes.map(node => 
        node.id === toId 
          ? { ...node, prerequisites: node.prerequisites.filter(id => id !== fromId) } 
          : node
      );
    });
  };
  
  // Save skill tree
  const handleSave = () => {
    if (onSave) {
      onSave(nodes);
    }
  };
  
  // Toggle zoom level
  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading skill tree...</span>
      </div>
    );
  }

  return (
    <div className="skill-tree-container relative border rounded-lg overflow-hidden bg-white">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="text-lg font-semibold">Course Skill Tree</h3>
        
        <div className="flex items-center space-x-2">
          {editable && (
            <Button size="sm" variant="outline" onClick={handleAddNode}>
              <Plus className="h-4 w-4 mr-1" />
              Add Node
            </Button>
          )}
          
          <Button size="sm" variant="ghost" onClick={toggleZoom}>
            {isZoomed ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      
      <div 
        ref={containerRef} 
        className={`skill-tree-canvas relative ${isZoomed ? 'h-[600px]' : 'h-[400px]'} overflow-auto`}
        style={{ minWidth: '100%' }}
      >
        {/* SVG layer for connections */}
        <svg 
          className="absolute top-0 left-0 w-full h-full pointer-events-none"
          style={{ minWidth: '100%', minHeight: '100%' }}
        >
          {/* Define arrow markers */}
          <defs>
            <marker
              id="arrowhead-normal"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
            </marker>
            <marker
              id="arrowhead-animated"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#ef4444" />
            </marker>
          </defs>
          
          {/* Render connection lines */}
          {lines}
        </svg>
        
        {/* Nodes */}
        <div className="nodes-container relative">
          {nodes.map(node => (
            <div
              key={node.id}
              className={`
                absolute rounded-lg border-2 p-3 w-40 transition-shadow
                ${nodeColors[node.type][node.status]}
                ${selectedNode === node.id ? 'ring-2 ring-blue-400 shadow-lg' : ''}
                ${node.status === 'locked' && !editable ? 'cursor-default' : 'cursor-pointer'}
              `}
              style={{
                left: `${node.position.x}px`,
                top: `${node.position.y}px`,
              }}
              onClick={() => handleNodeClick(node.id)}
              draggable={editable}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={(e) => {
                if (!containerRef.current) return;
                
                const rect = containerRef.current.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                handleNodeDrag(node.id, { x, y });
                setIsDragging(false);
              }}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center">
                  <span className="text-current mr-1">{nodeIcons[node.type]}</span>
                  <span className="text-xs">{statusIcons[node.status]}</span>
                </div>
                
                {editable && (
                  <button 
                    className="text-gray-400 hover:text-red-500"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteNode(node.id);
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              
              <h4 className="font-medium text-sm mt-1">{node.title}</h4>
              
              <div className="flex items-center justify-between mt-2 text-xs">
                <span>XP: {node.xp}</span>
                <div className="flex items-center">
                  {node.type === 'checkpoint' && (
                    <span className="mr-1">
                      <Award size={12} />
                    </span>
                  )}
                </div>
              </div>
              
              {node.status === 'locked' && !editable && (
                <div className="absolute inset-0 bg-gray-100 bg-opacity-70 flex items-center justify-center rounded-lg">
                  <Lock className="text-gray-500" size={20} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Settings panel for selected node */}
      {editable && selectedNode && (
        <div className="border-t p-4">
          <h4 className="font-medium mb-2">Node Settings</h4>
          {(() => {
            const node = nodes.find(n => n.id === selectedNode);
            if (!node) return null;
            
            return (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="node-title">Title</Label>
                  <Input
                    id="node-title"
                    value={node.title}
                    onChange={(e) => handleUpdateNode(node.id, { title: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="node-description">Description</Label>
                  <Textarea
                    id="node-description"
                    value={node.description}
                    onChange={(e) => handleUpdateNode(node.id, { description: e.target.value })}
                    rows={2}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="node-type">Type</Label>
                    <Select
                      value={node.type}
                      onValueChange={(value) => handleUpdateNode(node.id, { 
                        type: value as SkillNode['type'] 
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="lesson">Lesson</SelectItem>
                        <SelectItem value="quiz">Quiz</SelectItem>
                        <SelectItem value="checkpoint">Checkpoint</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="node-status">Status</Label>
                    <Select
                      value={node.status}
                      onValueChange={(value) => handleUpdateNode(node.id, { 
                        status: value as SkillNode['status'] 
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="locked">Locked</SelectItem>
                        <SelectItem value="unlocked">Unlocked</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="node-xp">XP Points</Label>
                  <Input
                    id="node-xp"
                    type="number"
                    min="0"
                    value={node.xp}
                    onChange={(e) => handleUpdateNode(node.id, { 
                      xp: parseInt(e.target.value) || 0 
                    })}
                  />
                </div>
                
                <div>
                  <Label>Connect to:</Label>
                  <Select
                    onValueChange={(toId) => {
                      if (toId && toId !== 'none') {
                        handleConnectNodes(node.id, toId);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a node to connect" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Select a node...</SelectItem>
                      {nodes
                        .filter(n => n.id !== node.id && !node.children.includes(n.id))
                        .map(n => (
                          <SelectItem key={n.id} value={n.id}>{n.title}</SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                </div>
                
                {node.children.length > 0 && (
                  <div>
                    <Label>Connected to:</Label>
                    <div className="space-y-2 mt-1">
                      {node.children.map(childId => {
                        const childNode = nodes.find(n => n.id === childId);
                        if (!childNode) return null;
                        
                        return (
                          <div key={childId} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                            <span>{childNode.title}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveConnection(node.id, childId)}
                            >
                              <X size={14} />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}
      
      {/* Footer with controls */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex justify-between items-center">
          <div className="flex space-x-3">
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
              <span className="text-xs text-gray-600">Completed</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
              <span className="text-xs text-gray-600">In Progress</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
              <span className="text-xs text-gray-600">Unlocked</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 rounded-full bg-gray-400 mr-2"></div>
              <span className="text-xs text-gray-600">Locked</span>
            </div>
          </div>
          
          {editable && (
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Save Skill Tree
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillTree;