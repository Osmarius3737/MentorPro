import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

// Theme presets for profile customization
const themePresets = [
  { id: 'ocean', name: 'Ocean Blue', gradient: 'from-blue-500 to-cyan-400', color: '#3b82f6' },
  { id: 'sunset', name: 'Sunset', gradient: 'from-orange-500 to-pink-500', color: '#f97316' },
  { id: 'forest', name: 'Forest', gradient: 'from-green-500 to-emerald-400', color: '#10b981' },
  { id: 'purple', name: 'Purple Dream', gradient: 'from-purple-500 to-indigo-400', color: '#8b5cf6' },
  { id: 'dark', name: 'Midnight', gradient: 'from-gray-800 to-gray-600', color: '#374151' },
  { id: 'rainbow', name: 'Rainbow', gradient: 'from-red-500 via-yellow-500 to-blue-500', color: '#ef4444' }
];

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
  const [selectedTheme, setSelectedTheme] = useState('ocean');
  const [editFormData, setEditFormData] = useState({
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
    selectedInterests: ['tech']
  });

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        displayName: user.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'User',
        username: user.email ? `@${user.email.split('@')[0]}` : '@user',
        joinedDate: user.createdAt || new Date().toISOString()
      }));
    }
  }, [user]);

  const [socialStats, setSocialStats] = useState({
    followers: 0,
    following: 0,
    likes: 0,
    posts: 0
  });

  const [posts, setPosts] = useState([]);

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

  // Save profile changes
  const handleSaveProfile = () => {
    setProfileData(prev => ({
      ...prev,
      displayName: editFormData.displayName,
      bio: editFormData.bio,
      location: editFormData.location,
      website: editFormData.website,
      selectedInterests: editFormData.selectedInterests
    }));
    setIsEditing(false);
    toast({
      title: "Profile updated",
      description: "Your profile has been successfully updated.",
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

  const handleThemeChange = (themeId: string) => {
    setSelectedTheme(themeId);
    toast({
      title: 'Theme updated',
      description: 'Your profile theme has been changed successfully.'
    });
  };

  const handleLikePost = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { 
            ...post, 
            liked: !post.liked, 
            likes: post.liked ? post.likes - 1 : post.likes + 1 
          }
        : post
    ));
  };

  const currentTheme = themePresets.find(theme => theme.id === selectedTheme) || themePresets[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image with Gradient Overlay */}
      <div className="relative h-64 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${profileData.coverImage})`,
          }}
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${currentTheme.gradient} opacity-75`} />
        
        {/* Edit Cover Button */}
        <div className="absolute top-4 right-4">
          <Button variant="secondary" size="sm" className="bg-white/90 hover:bg-white">
            <Camera className="h-4 w-4 mr-2" />
            Edit Cover
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Sidebar - Profile Info */}
          <div className="lg:col-span-1">
            <Card className="mb-6">
              <CardContent className="pt-6">
                {/* Profile Picture */}
                <div className="relative flex justify-center mb-4">
                  <div className="relative">
                    <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
                      <AvatarImage src={profileData.avatar} alt={profileData.displayName} />
                      <AvatarFallback className="text-2xl">{profileData.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <Button 
                      size="icon" 
                      variant="secondary" 
                      className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-white shadow-md"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Name and Username */}
                <div className="text-center mb-4">
                  <h1 className="text-2xl font-bold text-gray-900">{profileData.displayName}</h1>
                  <p className="text-gray-600">{profileData.username}</p>
                </div>

                {/* Bio */}
                <p className="text-gray-700 text-center mb-4 leading-relaxed">
                  {profileData.bio}
                </p>

                {/* Location and Website */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {profileData.location}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <LinkIcon className="h-4 w-4 mr-2" />
                    <a href={`https://${profileData.website}`} className="text-blue-600 hover:underline">
                      {profileData.website}
                    </a>
                  </div>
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
                  <Button onClick={() => setIsEditing(true)} size="sm" className="flex-1">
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
                      <p className="font-medium text-sm">Course Completion Master</p>
                      <p className="text-xs text-gray-600">Completed 10 courses</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Star className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Perfect Score</p>
                      <p className="text-xs text-gray-600">100% on React course</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full">
                      <Users className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Community Helper</p>
                      <p className="text-xs text-gray-600">Helped 50+ students</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="posts" className="w-full">
              <div className="flex justify-between items-center mb-6">
                <TabsList>
                  <TabsTrigger value="posts">Posts</TabsTrigger>
                  <TabsTrigger value="courses">Courses</TabsTrigger>
                  <TabsTrigger value="collections">Collections</TabsTrigger>
                  <TabsTrigger value="customize">Customize</TabsTrigger>
                </TabsList>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Settings className="h-4 w-4 mr-2" />
                      Settings
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Profile Settings</DialogTitle>
                      <DialogDescription>
                        Manage your privacy and visibility settings
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="private-profile">Private Profile</Label>
                        <Switch 
                          id="private-profile" 
                          checked={profileData.isPrivate}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, isPrivate: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="show-email">Show Email</Label>
                        <Switch 
                          id="show-email" 
                          checked={profileData.showEmail}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, showEmail: checked }))
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="show-stats">Show Statistics</Label>
                        <Switch 
                          id="show-stats" 
                          checked={profileData.showStats}
                          onCheckedChange={(checked) => 
                            setProfileData(prev => ({ ...prev, showStats: checked }))
                          }
                        />
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <TabsContent value="posts" className="space-y-6">
                {/* Create Post */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={profileData.avatar} />
                        <AvatarFallback>{profileData.displayName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <Textarea 
                          placeholder="Share your learning journey..." 
                          className="resize-none border-0 p-0 focus:ring-0 text-lg"
                          rows={3}
                        />
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <Image className="h-4 w-4 mr-2" />
                              Photo
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Book className="h-4 w-4 mr-2" />
                              Course
                            </Button>
                          </div>
                          <Button size="sm">Post</Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Posts Feed */}
                {posts.map((post) => (
                  <Card key={post.id}>
                    <CardContent className="pt-6">
                      <div className="flex gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={profileData.avatar} />
                          <AvatarFallback>{profileData.displayName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium">{profileData.displayName}</span>
                            <span className="text-sm text-gray-500">{post.timestamp}</span>
                          </div>
                          <p className="text-gray-800 mb-3">{post.content}</p>
                          
                          {post.course && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                              <div className="flex items-center gap-2">
                                <Book className="h-4 w-4 text-blue-600" />
                                <span className="text-sm font-medium text-blue-800">{post.course}</span>
                              </div>
                            </div>
                          )}
                          
                          {post.image && (
                            <div className="mb-3">
                              <img 
                                src={post.image} 
                                alt="Post content" 
                                className="rounded-lg max-w-full h-auto"
                              />
                            </div>
                          )}
                          
                          <div className="flex items-center gap-6 text-sm text-gray-600">
                            <button 
                              onClick={() => handleLikePost(post.id)}
                              className={`flex items-center gap-1 hover:text-red-600 transition-colors ${
                                post.liked ? 'text-red-600' : ''
                              }`}
                            >
                              <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                              {post.likes}
                            </button>
                            <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                              <MessageCircle className="h-4 w-4" />
                              {post.comments}
                            </button>
                            <button className="flex items-center gap-1 hover:text-green-600 transition-colors">
                              <Share2 className="h-4 w-4" />
                              Share
                            </button>
                            <button className="flex items-center gap-1 hover:text-purple-600 transition-colors ml-auto">
                              <Bookmark className="h-4 w-4" />
                              Save
                            </button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="courses">
                <div className="grid gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Completed Courses</CardTitle>
                      <CardDescription>Courses you've successfully finished</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-gray-500">
                        <Book className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Your completed courses will appear here</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="collections">
                <div className="grid gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Course Collections</CardTitle>
                      <CardDescription>Curated lists of courses organized by topic</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8 text-gray-500">
                        <Bookmark className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Create collections to organize your favorite courses</p>
                        <Button className="mt-4">Create Collection</Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="customize">
                <div className="space-y-6">
                  {/* Theme Customization */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Profile Theme</CardTitle>
                      <CardDescription>Choose a theme that represents your personality</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {themePresets.map((theme) => (
                          <button
                            key={theme.id}
                            onClick={() => handleThemeChange(theme.id)}
                            className={`relative p-4 rounded-lg border-2 transition-all ${
                              selectedTheme === theme.id 
                                ? 'border-blue-500 ring-2 ring-blue-200' 
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className={`h-8 rounded bg-gradient-to-r ${theme.gradient} mb-2`} />
                            <p className="text-sm font-medium">{theme.name}</p>
                            {selectedTheme === theme.id && (
                              <div className="absolute top-2 right-2">
                                <Check className="h-4 w-4 text-blue-600" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Interest Selection */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Interests</CardTitle>
                      <CardDescription>Select topics you're passionate about</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {interests.map((interest) => {
                          const IconComponent = interest.icon;
                          const isSelected = profileData.selectedInterests.includes(interest.id);
                          return (
                            <button
                              key={interest.id}
                              onClick={() => {
                                setProfileData(prev => ({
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
                    </CardContent>
                  </Card>

                  {/* Profile Information */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Profile Information</CardTitle>
                      <CardDescription>Update your basic profile details</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="displayName">Display Name</Label>
                          <Input 
                            id="displayName"
                            value={profileData.displayName}
                            onChange={(e) => setProfileData(prev => ({ ...prev, displayName: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="username">Username</Label>
                          <Input 
                            id="username"
                            value={profileData.username}
                            onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="bio">Bio</Label>
                        <Textarea 
                          id="bio"
                          value={profileData.bio}
                          onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                          className="resize-none"
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="location">Location</Label>
                          <Input 
                            id="location"
                            value={profileData.location}
                            onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                          />
                        </div>
                        <div>
                          <Label htmlFor="website">Website</Label>
                          <Input 
                            id="website"
                            value={profileData.website}
                            onChange={(e) => setProfileData(prev => ({ ...prev, website: e.target.value }))}
                          />
                        </div>
                      </div>
                      <Button>Save Changes</Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}