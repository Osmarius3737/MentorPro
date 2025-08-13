import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { 
  User, Users, Heart, MessageCircle, Share2, Settings, Camera, 
  MapPin, Calendar, Link as LinkIcon, Trophy, Star, Bookmark,
  Globe, Lock, Eye, MoreHorizontal, Edit3, Check, X,
  Palette, Image, Music, Gamepad2, Book, Code
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ObjectUploader } from '@/components/ObjectUploader';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

// Theme presets for profile customization
const themes = {
  ocean: { name: 'Ocean Blue', gradient: 'bg-gradient-to-br from-blue-400 to-blue-600', description: 'Calm and professional' },
  sunset: { name: 'Sunset Orange', gradient: 'bg-gradient-to-br from-orange-400 to-pink-500', description: 'Warm and energetic' },
  forest: { name: 'Forest Green', gradient: 'bg-gradient-to-br from-green-400 to-green-600', description: 'Natural and peaceful' },
  purple: { name: 'Royal Purple', gradient: 'bg-gradient-to-br from-purple-400 to-purple-600', description: 'Creative and bold' }
};

// Available interests for users to select
const interests = [
  { id: 'tech', name: 'Technology', icon: Code },
  { id: 'design', name: 'Design', icon: Palette },
  { id: 'music', name: 'Music', icon: Music },
  { id: 'gaming', name: 'Gaming', icon: Gamepad2 },
  { id: 'reading', name: 'Reading', icon: Book },
  { id: 'photography', name: 'Photography', icon: Camera }
];

export default function SocialProfile() {
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  
  // Show loading state while user data is being fetched
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  // Show auth required if no user
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to view your profile</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <a href="/auth">Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [isEditing, setIsEditing] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof themes>('ocean');
  const [editFormData, setEditFormData] = useState<{
    displayName: string;
    bio: string;
    location: string;
    website: string;
    selectedInterests: string[];
  }>({
    displayName: '',
    bio: '',
    location: '',
    website: '',
    selectedInterests: []
  });

  const [profileData, setProfileData] = useState({
    displayName: user?.displayName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User',
    username: user?.email ? `@${user.email.split('@')[0]}` : '@user',
    bio: 'Learning enthusiast exploring new technologies and skills',
    location: '',
    website: '',
    joinedDate: user?.createdAt || new Date().toISOString(),
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=200&fit=crop',
    isPrivate: false,
    showEmail: false,
    showStats: true,
    selectedInterests: ['tech'] as string[]
  });

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        displayName: user.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
        username: user.email ? `@${user.email.split('@')[0]}` : '@user',
        joinedDate: user.createdAt || new Date().toISOString(),
        avatar: user.avatar || prev.avatar // Use user's avatar from database
      }));
    }
  }, [user]);

  const [socialStats, setSocialStats] = useState({
    followers: 0,
    following: 0,
    likes: 0,
    posts: 0
  });

  const { toast } = useToast();

  // Initialize edit form when editing starts
  const handleEditProfile = () => {
    setEditFormData({
      displayName: profileData.displayName,
      bio: profileData.bio,
      location: profileData.location,
      website: profileData.website,
      selectedInterests: profileData.selectedInterests
    });
    setIsEditing(true);
  };

  // Profile update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!user?.id) throw new Error('No user found');
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          displayName: data.displayName,
          bio: data.bio,
          avatar: data.avatar,
          firstName: data.displayName?.split(' ')[0] || user.firstName,
          lastName: data.displayName?.split(' ').slice(1).join(' ') || user.lastName
        }),
      });
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Profile update failed');
      }
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      // Update local state with updated user data
      setProfileData(prev => ({
        ...prev,
        displayName: updatedUser.displayName || editFormData.displayName,
        bio: updatedUser.bio || editFormData.bio,
        location: editFormData.location,
        website: editFormData.website,
        selectedInterests: editFormData.selectedInterests,
        avatar: updatedUser.avatar || prev.avatar // Use avatar from updated user data
      }));
      
      // Invalidate user query to refresh navbar and other components
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your profile has been successfully updated and saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Save profile changes
  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      displayName: editFormData.displayName,
      bio: editFormData.bio,
      location: editFormData.location,
      website: editFormData.website,
      selectedInterests: editFormData.selectedInterests,
      avatar: profileData.avatar
    });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditFormData({
      displayName: '',
      bio: '',
      location: '',
      website: '',
      selectedInterests: []
    });
  };

  const handleThemeChange = (themeId: keyof typeof themes) => {
    setSelectedTheme(themeId);
    toast({
      title: 'Theme updated',
      description: 'Your profile theme has been changed successfully.'
    });
  };

  return (
    <>
      <div className={`min-h-screen ${themes[selectedTheme].gradient}`}>
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Profile Header */}
              <Card className="mb-6">
                <div className="relative">
                  <div 
                    className="h-32 rounded-t-lg bg-cover bg-center"
                    style={{ backgroundImage: `url(${profileData.coverImage})` }}
                  />
                  <Avatar className="absolute -bottom-12 left-4 h-24 w-24 border-4 border-white">
                    <AvatarImage src={profileData.avatar} />
                    <AvatarFallback className="text-lg">
                      {profileData.displayName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <CardContent className="pt-16 pb-6">
                  <div className="mb-4">
                    <h1 className="text-2xl font-bold text-gray-900">{profileData.displayName}</h1>
                    <p className="text-gray-600">{profileData.username}</p>
                    <p className="text-sm text-gray-700 mt-2">{profileData.bio}</p>
                  </div>

                  {/* Profile Details */}
                  <div className="space-y-2 mb-4">
                    {profileData.location && (
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        {profileData.location}
                      </div>
                    )}
                    {profileData.website && (
                      <div className="flex items-center text-sm text-gray-600">
                        <LinkIcon className="h-4 w-4 mr-2" />
                        <a href={`https://${profileData.website}`} className="text-blue-600 hover:underline">
                          {profileData.website}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      Joined {new Date(profileData.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                  </div>

                  {/* Social Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{socialStats.followers}</div>
                      <div className="text-sm text-gray-600">Followers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{socialStats.following}</div>
                      <div className="text-sm text-gray-600">Following</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button onClick={handleEditProfile} size="sm" className="flex-1">
                      <Edit3 className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Interests */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Interests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profileData.selectedInterests.map(interestId => {
                      const interest = interests.find(i => i.id === interestId);
                      if (!interest) return null;
                      const IconComponent = interest.icon;
                      return (
                        <Badge key={interestId} variant="secondary" className="flex items-center gap-1">
                          <IconComponent className="h-3 w-3" />
                          {interest.name}
                        </Badge>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Achievements */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-yellow-100 rounded-full">
                        <Trophy className="h-4 w-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Getting Started</p>
                        <p className="text-xs text-gray-600">Created your profile</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="posts" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="posts">Posts</TabsTrigger>
                  <TabsTrigger value="courses">Courses</TabsTrigger>
                  <TabsTrigger value="themes">Themes</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                {/* Posts Tab */}
                <TabsContent value="posts" className="space-y-6 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Create Post</CardTitle>
                      <CardDescription>Share your learning journey with the community</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Textarea 
                        placeholder="What's on your mind?" 
                        className="mb-4"
                      />
                      <div className="flex justify-between items-center">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Image className="h-4 w-4 mr-2" />
                            Photo
                          </Button>
                          <Button variant="ghost" size="sm">
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Link
                          </Button>
                        </div>
                        <Button>Post</Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Posts Feed */}
                  <Card>
                    <CardContent className="text-center py-8">
                      <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                      <p className="text-gray-600">Start sharing your learning journey!</p>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Courses Tab */}
                <TabsContent value="courses" className="space-y-6 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>My Learning Progress</CardTitle>
                      <CardDescription>Track your enrolled courses and achievements</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8">
                        <Book className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No courses enrolled</h3>
                        <p className="text-gray-600 mb-4">Start your learning journey by enrolling in courses</p>
                        <Button>Browse Courses</Button>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Themes Tab */}
                <TabsContent value="themes" className="space-y-6 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Profile Themes</CardTitle>
                      <CardDescription>Customize your profile appearance</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(themes).map(([themeId, theme]) => (
                          <button
                            key={themeId}
                            onClick={() => handleThemeChange(themeId as keyof typeof themes)}
                            className={`p-4 rounded-lg border-2 transition-all ${
                              selectedTheme === themeId 
                                ? 'border-blue-500 ring-2 ring-blue-200' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className={`h-20 rounded-lg mb-3 ${theme.gradient}`}></div>
                            <p className="font-medium">{theme.name}</p>
                            <p className="text-sm text-gray-600">{theme.description}</p>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings" className="space-y-6 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Privacy Settings</CardTitle>
                      <CardDescription>Control who can see your profile and activity</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="private-profile">Private Profile</Label>
                          <p className="text-sm text-gray-600">Make your profile visible only to followers</p>
                        </div>
                        <Switch 
                          id="private-profile"
                          checked={profileData.isPrivate}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, isPrivate: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="show-email">Show Email</Label>
                          <p className="text-sm text-gray-600">Display your email address on your profile</p>
                        </div>
                        <Switch 
                          id="show-email"
                          checked={profileData.showEmail}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, showEmail: checked }))
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label htmlFor="show-stats">Show Statistics</Label>
                          <p className="text-sm text-gray-600">Display your learning statistics publicly</p>
                        </div>
                        <Switch 
                          id="show-stats"
                          checked={profileData.showStats}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, showStats: checked }))
                          }
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your profile information and interests
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Profile Picture Selection */}
            <div className="space-y-4">
              <div>
                <Label>Profile Picture</Label>
                <p className="text-sm text-gray-600 mb-3">Choose a profile picture</p>
                <div className="flex flex-col space-y-4">
                  {/* Current Avatar Preview */}
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={profileData.avatar} alt="Current avatar" />
                      <AvatarFallback className="text-lg">
                        {profileData.displayName?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">Current picture</p>
                      <p className="text-xs text-gray-500">Click an option below to change</p>
                    </div>
                  </div>
                  
                  {/* File Upload */}
                  <div>
                    <Label className="text-sm font-medium">Upload from your computer:</Label>
                    <div className="mt-2">
                      <ObjectUploader
                        maxNumberOfFiles={1}
                        maxFileSize={5 * 1024 * 1024} // 5MB
                        onGetUploadParameters={async () => {
                          const response = await fetch('/api/objects/upload', {
                            method: 'POST',
                            credentials: 'include',
                          });
                          if (!response.ok) {
                            throw new Error('Failed to get upload URL');
                          }
                          const data = await response.json();
                          return {
                            method: 'PUT' as const,
                            url: data.uploadURL,
                          };
                        }}
                        onComplete={async (result) => {
                          if (result.successful && result.successful.length > 0) {
                            const uploadedFile = result.successful[0];
                            const avatarUrl = uploadedFile.uploadURL;
                            
                            // Update profile data with the new avatar
                            setProfileData(prev => ({ ...prev, avatar: avatarUrl || '' }));
                            
                            // Save avatar to backend
                            try {
                              const response = await fetch('/api/profile/avatar', {
                                method: 'PUT',
                                headers: {
                                  'Content-Type': 'application/json',
                                },
                                credentials: 'include',
                                body: JSON.stringify({ avatarUrl }),
                              });
                              
                              if (response.ok) {
                                const result = await response.json();
                                const newAvatarPath = result.avatarPath || '';
                                
                                // Update profile data with the server-returned avatar path
                                setProfileData(prev => ({ ...prev, avatar: newAvatarPath }));
                                
                                // Invalidate and refetch user data to ensure auth state is updated
                                queryClient.invalidateQueries({ queryKey: ['/api/user'] });
                                
                                toast({
                                  title: "Profile picture updated",
                                  description: "Your new profile picture has been saved successfully.",
                                });
                              }
                            } catch (error) {
                              console.error('Error saving avatar:', error);
                              toast({
                                title: "Upload successful",
                                description: "Picture uploaded but there was an issue saving it. Please try again.",
                                variant: "destructive",
                              });
                            }
                          }
                        }}
                        buttonClassName="w-full"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Choose Photo from Computer
                      </ObjectUploader>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-displayName">Display Name</Label>
                <Input
                  id="edit-displayName"
                  value={editFormData.displayName}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, displayName: e.target.value }))}
                  placeholder="Your display name"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-bio">Bio</Label>
                <Textarea
                  id="edit-bio"
                  value={editFormData.bio}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-location">Location</Label>
                  <Input
                    id="edit-location"
                    value={editFormData.location}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Your location"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-website">Website</Label>
                  <Input
                    id="edit-website"
                    value={editFormData.website}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="your-website.com"
                  />
                </div>
              </div>
            </div>

            {/* Interests Selection */}
            <div>
              <Label>Interests</Label>
              <p className="text-sm text-gray-600 mb-3">Select topics you're interested in</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {interests.map((interest) => {
                  const IconComponent = interest.icon;
                  const isSelected = editFormData.selectedInterests.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => {
                        setEditFormData(prev => ({
                          ...prev,
                          selectedInterests: isSelected 
                            ? prev.selectedInterests.filter(id => id !== interest.id)
                            : [...prev.selectedInterests, interest.id]
                        }));
                      }}
                      className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <IconComponent className="h-4 w-4" />
                      <span className="text-sm font-medium">{interest.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}