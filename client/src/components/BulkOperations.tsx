
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Download, 
  Upload, 
  FileText, 
  Edit, 
  Trash2, 
  Copy, 
  Move, 
  Tag,
  Settings,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';

interface BulkOperationsProps {
  items: any[];
  selectedItems: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onRefresh: () => void;
  type: 'courses' | 'lessons';
}

interface BulkAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  requiresInput?: boolean;
  inputType?: 'text' | 'select' | 'textarea';
  inputOptions?: { value: string; label: string; }[];
}

const BulkOperations: React.FC<BulkOperationsProps> = ({
  items,
  selectedItems,
  onSelectionChange,
  onRefresh,
  type
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [actionInput, setActionInput] = useState<string>('');
  const [showActionDialog, setShowActionDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const bulkActions: BulkAction[] = [
    {
      id: 'publish',
      label: 'Publish',
      icon: <CheckCircle className="h-4 w-4" />,
      description: 'Make selected items publicly visible'
    },
    {
      id: 'unpublish',
      label: 'Unpublish',
      icon: <AlertCircle className="h-4 w-4" />,
      description: 'Hide selected items from public view'
    },
    {
      id: 'duplicate',
      label: 'Duplicate',
      icon: <Copy className="h-4 w-4" />,
      description: 'Create copies of selected items'
    },
    {
      id: 'move',
      label: 'Move to Category',
      icon: <Move className="h-4 w-4" />,
      description: 'Move selected items to a different category',
      requiresInput: true,
      inputType: 'select',
      inputOptions: [
        { value: '1', label: 'Technology' },
        { value: '2', label: 'Business' },
        { value: '3', label: 'Design' },
        { value: '4', label: 'Science' }
      ]
    },
    {
      id: 'add-hashtags',
      label: 'Add Hashtags',
      icon: <Tag className="h-4 w-4" />,
      description: 'Add hashtags to selected items',
      requiresInput: true,
      inputType: 'text'
    },
    {
      id: 'update-description',
      label: 'Update Description',
      icon: <Edit className="h-4 w-4" />,
      description: 'Update description for selected items',
      requiresInput: true,
      inputType: 'textarea'
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Trash2 className="h-4 w-4" />,
      description: 'Permanently delete selected items'
    }
  ];

  const handleSelectAll = () => {
    if (selectedItems.length === items.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(items.map(item => item.id.toString()));
    }
  };

  const handleExport = async () => {
    if (selectedItems.length === 0) {
      toast({
        title: "No items selected",
        description: "Please select items to export",
        variant: "destructive"
      });
      return;
    }

    setIsExporting(true);
    try {
      // Mock export functionality
      const selectedData = items.filter(item => 
        selectedItems.includes(item.id.toString())
      );

      const exportData = {
        type,
        exportDate: new Date().toISOString(),
        items: selectedData
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Export completed",
        description: `${selectedItems.length} ${type} exported successfully`
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "An error occurred during export",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async (file: File) => {
    setIsImporting(true);
    setImportProgress(0);

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (data.type !== type) {
        throw new Error(`Invalid file type. Expected ${type}, got ${data.type}`);
      }

      // Mock import with progress
      for (let i = 0; i <= 100; i += 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setImportProgress(i);
      }

      toast({
        title: "Import completed",
        description: `${data.items.length} ${type} imported successfully`
      });

      onRefresh();
    } catch (error) {
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : "Invalid file format",
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
      setImportProgress(0);
    }
  };

  const handleBulkAction = async () => {
    if (!selectedAction || selectedItems.length === 0) return;

    const action = bulkActions.find(a => a.id === selectedAction);
    if (!action) return;

    try {
      // Mock API call for bulk action
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Action completed",
        description: `${action.label} applied to ${selectedItems.length} items`
      });

      setShowActionDialog(false);
      setSelectedAction('');
      setActionInput('');
      onRefresh();
    } catch (error) {
      toast({
        title: "Action failed",
        description: "An error occurred while performing the bulk action",
        variant: "destructive"
      });
    }
  };

  const renderActionInput = () => {
    const action = bulkActions.find(a => a.id === selectedAction);
    if (!action?.requiresInput) return null;

    switch (action.inputType) {
      case 'select':
        return (
          <Select value={actionInput} onValueChange={setActionInput}>
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {action.inputOptions?.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case 'textarea':
        return (
          <Textarea
            value={actionInput}
            onChange={(e) => setActionInput(e.target.value)}
            placeholder="Enter description..."
            rows={3}
          />
        );
      default:
        return (
          <Input
            value={actionInput}
            onChange={(e) => setActionInput(e.target.value)}
            placeholder="Enter value..."
          />
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Bulk Operations</span>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={selectedItems.length === items.length && items.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <Label className="text-sm">
              {selectedItems.length} / {items.length} selected
            </Label>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Export/Import */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={selectedItems.length === 0 || isExporting}
            className="w-full"
          >
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export
          </Button>
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="w-full"
          >
            {isImporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Import
          </Button>
        </div>

        {isImporting && (
          <div className="space-y-2">
            <Label>Importing...</Label>
            <Progress value={importProgress} />
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImport(file);
          }}
          className="hidden"
        />

        {/* Bulk Actions */}
        <div className="space-y-2">
          <Label>Bulk Actions</Label>
          <div className="grid grid-cols-2 gap-2">
            {bulkActions.slice(0, 4).map(action => (
              <Button
                key={action.id}
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedAction(action.id);
                  setShowActionDialog(true);
                }}
                disabled={selectedItems.length === 0}
                className="justify-start"
              >
                {action.icon}
                <span className="ml-2 truncate">{action.label}</span>
              </Button>
            ))}
          </div>
          
          <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                disabled={selectedItems.length === 0}
                className="w-full justify-start"
              >
                <Settings className="mr-2 h-4 w-4" />
                More Actions...
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Bulk Actions</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Select Action</Label>
                  <Select value={selectedAction} onValueChange={setSelectedAction}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an action" />
                    </SelectTrigger>
                    <SelectContent>
                      {bulkActions.map(action => (
                        <SelectItem key={action.id} value={action.id}>
                          <div className="flex items-center gap-2">
                            {action.icon}
                            <div>
                              <div>{action.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {action.description}
                              </div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {renderActionInput()}

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleBulkAction} disabled={!selectedAction}>
                    Apply to {selectedItems.length} items
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default BulkOperations;
