import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  UserPlus, 
  History, 
  MessageSquare, 
  Eye, 
  Edit, 
  Check, 
  X,
  Clock,
  GitBranch
} from 'lucide-react';

interface Collaborator {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  role: 'editor' | 'viewer' | 'reviewer';
  permissions: {
    canEdit: boolean;
    canInvite: boolean;
    canPublish: boolean;
    canDelete: boolean;
  };
  acceptedAt?: string;
  invitedBy: string;
}

interface ChangeLogEntry {
  id: string;
  userId: string;
  userName: string;
  changeType: 'lesson_added' | 'content_modified' | 'course_updated' | 'collaborator_added';
  description: string;
  comment?: string;
  timestamp: string;
  oldValue?: any;
  newValue?: any;
}

interface CollaborativeCourseEditorProps {
  courseId: number;
  collaborators: Collaborator[];
  changeLog: ChangeLogEntry[];
  currentUserId: string;
  isOwner: boolean;
  onInviteCollaborator: (email: string, role: string) => void;
  onUpdateCollaboratorRole: (collaboratorId: string, newRole: string) => void;
  onRemoveCollaborator: (collaboratorId: string) => void;
  onAddChangeLogEntry: (entry: Omit<ChangeLogEntry, 'id' | 'timestamp'>) => void;
}

const CollaborativeCourseEditor: React.FC<CollaborativeCourseEditorProps> = ({
  courseId,
  collaborators,
  changeLog,
  currentUserId,
  isOwner,
  onInviteCollaborator,
  onUpdateCollaboratorRole,
  onRemoveCollaborator,
  onAddChangeLogEntry
}) => {
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'editor' | 'viewer' | 'reviewer'>('viewer');
  const [showChangeLog, setShowChangeLog] = useState(false);
  const [changeComment, setChangeComment] = useState('');

  const roleLabels = {
    editor: { label: 'Edytor', color: 'bg-green-100 text-green-800', description: 'Może edytować treść' },
    viewer: { label: 'Czytelnik', color: 'bg-blue-100 text-blue-800', description: 'Może tylko przeglądać' },
    reviewer: { label: 'Recenzent', color: 'bg-purple-100 text-purple-800', description: 'Może komentować i sugerować' }
  };

  const changeTypeLabels = {
    lesson_added: { label: 'Dodano lekcję', icon: '📚' },
    content_modified: { label: 'Zmodyfikowano treść', icon: '✏️' },
    course_updated: { label: 'Zaktualizowano kurs', icon: '🔄' },
    collaborator_added: { label: 'Dodano współpracownika', icon: '👥' }
  };

  const handleInviteCollaborator = () => {
    if (inviteEmail.trim()) {
      onInviteCollaborator(inviteEmail.trim(), inviteRole);
      setInviteEmail('');
      setShowInviteForm(false);
      
      onAddChangeLogEntry({
        userId: currentUserId,
        userName: 'Ty',
        changeType: 'collaborator_added',
        description: `Zaproszono ${inviteEmail} jako ${roleLabels[inviteRole].label}`,
        comment: changeComment
      });
      setChangeComment('');
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'przed chwilą';
    if (diffMins < 60) return `${diffMins} min temu`;
    if (diffHours < 24) return `${diffHours} godz. temu`;
    return `${diffDays} dni temu`;
  };

  const canManageCollaborators = isOwner || collaborators.find(c => c.userId === currentUserId)?.permissions.canInvite;

  return (
    <div className="space-y-6">
      {/* Collaborators Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Współpracownicy ({collaborators.length})</span>
            </CardTitle>
            {canManageCollaborators && (
              <Button
                onClick={() => setShowInviteForm(!showInviteForm)}
                size="sm"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Zaproś
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Invite Form */}
          {showInviteForm && (
            <div className="mb-6 p-4 border rounded-lg bg-gray-50">
              <h4 className="font-medium mb-3">Zaproś współpracownika</h4>
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="adres@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([role, config]) => (
                      <SelectItem key={role} value={role}>
                        <div>
                          <div className="font-medium">{config.label}</div>
                          <div className="text-xs text-gray-600">{config.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Textarea
                  placeholder="Opcjonalny komentarz do zaproszenia"
                  value={changeComment}
                  onChange={(e) => setChangeComment(e.target.value)}
                  className="h-20"
                />
                <div className="flex space-x-2">
                  <Button onClick={handleInviteCollaborator}>
                    Wyślij zaproszenie
                  </Button>
                  <Button variant="outline" onClick={() => setShowInviteForm(false)}>
                    Anuluj
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Collaborators List */}
          <div className="space-y-3">
            {collaborators.length === 0 ? (
              <div className="text-center py-6 text-gray-600">
                <Users className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>Brak współpracowników</p>
                <p className="text-sm">Zaproś innych do współpracy nad tym kursem</p>
              </div>
            ) : (
              collaborators.map((collaborator) => (
                <div key={collaborator.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src={collaborator.userAvatar} />
                      <AvatarFallback>{collaborator.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{collaborator.userName}</div>
                      <div className="text-sm text-gray-600">
                        {collaborator.acceptedAt 
                          ? `Dołączył ${formatTimeAgo(collaborator.acceptedAt)}`
                          : 'Oczekuje na akceptację'
                        }
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={roleLabels[collaborator.role].color}>
                      {roleLabels[collaborator.role].label}
                    </Badge>
                    {canManageCollaborators && collaborator.userId !== currentUserId && (
                      <div className="flex space-x-1">
                        <Select
                          value={collaborator.role}
                          onValueChange={(newRole) => onUpdateCollaboratorRole(collaborator.id, newRole)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(roleLabels).map(([role, config]) => (
                              <SelectItem key={role} value={role}>
                                {config.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveCollaborator(collaborator.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Permissions Overview */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <h4 className="font-medium mb-2 text-blue-900">Uprawnienia ról</h4>
            <div className="text-sm space-y-1 text-blue-800">
              <div><strong>Edytor:</strong> Może edytować treść, dodawać lekcje, zapraszać innych</div>
              <div><strong>Recenzent:</strong> Może komentować, sugerować zmiany, przeglądać</div>
              <div><strong>Czytelnik:</strong> Może tylko przeglądać zawartość kursu</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Log */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>Historia zmian</span>
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowChangeLog(!showChangeLog)}
            >
              {showChangeLog ? 'Ukryj' : 'Pokaż wszystkie'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {changeLog.slice(0, showChangeLog ? undefined : 5).map((entry) => (
              <div key={entry.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                <div className="text-lg">{changeTypeLabels[entry.changeType]?.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="font-medium">{entry.userName}</div>
                    <div className="text-sm text-gray-600">{formatTimeAgo(entry.timestamp)}</div>
                  </div>
                  <div className="text-sm text-gray-700 mb-1">{entry.description}</div>
                  {entry.comment && (
                    <div className="text-xs text-gray-600 italic">"{entry.comment}"</div>
                  )}
                  {entry.oldValue && entry.newValue && (
                    <div className="mt-2 text-xs">
                      <details className="cursor-pointer">
                        <summary className="text-blue-600 hover:text-blue-800">
                          Zobacz szczegóły zmian
                        </summary>
                        <div className="mt-1 p-2 bg-gray-50 rounded text-xs">
                          <div className="text-red-600">- {JSON.stringify(entry.oldValue)}</div>
                          <div className="text-green-600">+ {JSON.stringify(entry.newValue)}</div>
                        </div>
                      </details>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {changeLog.length === 0 && (
              <div className="text-center py-6 text-gray-600">
                <GitBranch className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p>Brak historii zmian</p>
                <p className="text-sm">Zmiany będą pojawiać się tutaj automatycznie</p>
              </div>
            )}

            {changeLog.length > 5 && !showChangeLog && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => setShowChangeLog(true)}
              >
                Pokaż więcej ({changeLog.length - 5} pozostałych)
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Real-time Collaboration Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>Aktywni użytkownicy</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex -space-x-2">
              {collaborators.filter(c => c.acceptedAt).slice(0, 5).map((collaborator) => (
                <Avatar key={collaborator.id} className="border-2 border-white">
                  <AvatarImage src={collaborator.userAvatar} />
                  <AvatarFallback>{collaborator.userName.charAt(0)}</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <div className="text-sm text-gray-600">
              {collaborators.filter(c => c.acceptedAt).length} aktywnych współpracowników
            </div>
          </div>
          
          {/* Live editing indicators */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-gray-600">Jan Kowalski edytuje "Wprowadzenie do React"</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="text-gray-600">Anna Nowak przegląda kurs</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CollaborativeCourseEditor;