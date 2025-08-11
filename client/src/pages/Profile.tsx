import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { 
  Avatar, 
  AvatarFallback, 
  AvatarImage 
} from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User } from '@shared/schema-simple';
import {
  User as UserIcon,
  Shield,
  Edit3,
  CheckSquare,
  BookOpen,
  Clock,
  Award,
  Star,
  Settings,
  UserX,
  Save,
  Book,
  Loader2,
  Upload,
  Camera
} from 'lucide-react';
import { User } from '@shared/schema-simple';

// Profile form schema
const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  displayName: z.string().min(1, "Display name is required"),
  email: z.string().email("Invalid email"),
  bio: z.string().optional(),
  avatar: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Fetch current user data
  const { data: user, isLoading: userLoading } = useQuery<User | null>({
    queryKey: ['/api/user'],
    retry: false,
  });

  // Fetch user's enrolled courses
  const { data: enrolledCourses = [], isLoading: enrolledLoading } = useQuery<any[]>({
    queryKey: ['/api/users', user?.id, 'enrollments'],
    enabled: !!user?.id,
  });

  // Fetch user's created courses
  const { data: createdCourses = [], isLoading: createdLoading } = useQuery<any[]>({
    queryKey: ['/api/courses/author', user?.id],
    enabled: !!user?.id,
  });

  // Create form with react-hook-form and zod validation
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      displayName: '',
      email: '',
      bio: '',
      avatar: '',
    },
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || 'User',
        lastName: user.lastName || '',
        displayName: user.displayName || user.firstName || 'User',
        email: user.email || '',
        bio: user.bio || 'Learning enthusiast exploring new technologies and skills',
        avatar: user.avatar || 'https://github.com/shadcn.png',
      });
    }
  }, [user, form]);

  // Profile update mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormValues) => {
      if (!user?.id) throw new Error('No user found');
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || 'Profile update failed');
      }
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      setIsEditing(false);
      // Update all user-related caches to ensure UI consistency
      queryClient.setQueryData(['/api/user'], updatedUser);
      queryClient.setQueryData(['/api/auth/user'], updatedUser);
      // Force refresh of user data across the application
      queryClient.invalidateQueries({ queryKey: ['/api/user'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ProfileFormValues) => {
    updateProfileMutation.mutate(data);
  };

  const handleImageUrlChange = (url: string) => {
    setProfilePicturePreview(url);
    form.setValue('avatar', url);
  };

  const suggestedAvatars = [
    'https://github.com/shadcn.png',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
  ];

  if (userLoading) {
    return (
      <div className="container mx-auto py-10 px-4 max-w-6xl">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto py-10 px-4 max-w-6xl">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <UserX className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900">Not logged in</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Please log in to view your profile.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-6xl">
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="profile" className="flex items-center">
            <UserIcon className="mr-2 h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="learning" className="flex items-center">
            <BookOpen className="mr-2 h-4 w-4" />
            My Learning
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex items-center">
            <Award className="mr-2 h-4 w-4" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center">
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex justify-center">
                    <Avatar className="h-36 w-36">
                      <AvatarImage 
                        src={user?.avatar || "https://github.com/shadcn.png"} 
                        alt={user?.displayName || "User"} 
                      />
                      <AvatarFallback className="text-4xl">
                        {user?.displayName?.charAt(0) || user?.firstName?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <CardTitle className="text-center mt-4">
                    {user?.displayName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User'}
                  </CardTitle>
                  <div className="flex items-center justify-center mt-2 text-muted-foreground">
                    <Star className="mr-1 h-4 w-4 text-yellow-500" />
                    <span>{user?.currency || user?.credits || 0} credits</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <UserIcon className="mr-2 h-4 w-4" />
                      {user?.email}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="mr-2 h-4 w-4" />
                      Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Profile Information</CardTitle>
                    <Button
                      onClick={() => setIsEditing(!isEditing)}
                      variant={isEditing ? "outline" : "default"}
                      disabled={updateProfileMutation.isPending}
                    >
                      {isEditing ? (
                        <>
                          <Settings className="mr-2 h-4 w-4" />
                          Cancel
                        </>
                      ) : (
                        <>
                          <Edit3 className="mr-2 h-4 w-4" />
                          Edit Profile
                        </>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="John" 
                                  {...field} 
                                  value={field.value || ''}
                                  disabled={!isEditing}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Doe" 
                                  {...field} 
                                  value={field.value || ''}
                                  disabled={!isEditing}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="displayName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Display Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="johndoe" 
                                {...field} 
                                value={field.value || ''}
                                disabled={!isEditing}
                              />
                            </FormControl>
                            <FormDescription>
                              This is your public display name.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="john.doe@example.com" 
                                {...field} 
                                value={field.value || ''}
                                disabled={!isEditing}
                                type="email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="avatar"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Profile Picture</FormLabel>
                            <FormControl>
                              <div className="space-y-4">
                                <div className="flex items-center space-x-4">
                                  <Avatar className="h-20 w-20">
                                    <AvatarImage 
                                      src={profilePicturePreview || field.value || user?.avatar || "https://github.com/shadcn.png"} 
                                      alt="Preview" 
                                    />
                                    <AvatarFallback>
                                      <Camera className="h-8 w-8 text-muted-foreground" />
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1 space-y-2">
                                    <Input
                                      placeholder="Enter image URL"
                                      value={field.value || ''}
                                      onChange={(e) => {
                                        field.onChange(e);
                                        handleImageUrlChange(e.target.value);
                                      }}
                                      disabled={!isEditing}
                                    />
                                    {isEditing && (
                                      <div className="grid grid-cols-3 gap-2">
                                        {suggestedAvatars.map((avatar, index) => (
                                          <button
                                            key={index}
                                            type="button"
                                            onClick={() => handleImageUrlChange(avatar)}
                                            className="relative w-full h-12 rounded-md overflow-hidden border-2 border-transparent hover:border-primary transition-colors"
                                          >
                                            <img
                                              src={avatar}
                                              alt={`Suggested avatar ${index + 1}`}
                                              className="w-full h-full object-cover"
                                            />
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </FormControl>
                            <FormDescription>
                              {isEditing ? 'Enter a URL or choose from suggested profile pictures' : 'Your current profile picture'}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="bio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bio</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell us a little bit about yourself" 
                                className="resize-none"
                                {...field} 
                                value={field.value || ''}
                                disabled={!isEditing}
                              />
                            </FormControl>
                            <FormDescription>
                              Brief description for your profile.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {isEditing && (
                        <div className="flex justify-end space-x-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsEditing(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={updateProfileMutation.isPending}
                          >
                            {updateProfileMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Save className="mr-2 h-4 w-4" />
                                Save Changes
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="learning">
          <div className="space-y-6">
            {/* Enrolled Courses */}
            <Card>
              <CardHeader>
                <CardTitle>Enrolled Courses</CardTitle>
                <CardDescription>
                  Courses you're currently learning
                </CardDescription>
              </CardHeader>
              <CardContent>
                {enrolledLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : enrolledCourses.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {enrolledCourses.map((enrollment: any) => (
                      <div key={enrollment.id} className="border rounded-lg p-4 space-y-2">
                        <h4 className="font-semibold">{enrollment.course?.title || 'Course'}</h4>
                        <p className="text-sm text-muted-foreground">
                          {enrollment.course?.description || 'No description available'}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            Progress: {Math.round((enrollment.progress || 0) * 100)}%
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {enrollment.completed ? '✅ Completed' : '📚 In Progress'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">No enrolled courses yet</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Start learning by enrolling in a course.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Created Courses */}
            <Card>
              <CardHeader>
                <CardTitle>My Courses</CardTitle>
                <CardDescription>
                  Courses you've created and published
                </CardDescription>
              </CardHeader>
              <CardContent>
                {createdLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
                ) : createdCourses.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {createdCourses.map((course: any) => (
                      <div key={course.id} className="border rounded-lg p-4 space-y-2">
                        <h4 className="font-semibold">{course.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {course.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            {course.enrollmentCount || 0} students
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {course.published ? '🌟 Published' : '📝 Draft'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Edit3 className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">No courses created yet</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Create your first course to share knowledge with others.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="achievements">
          <div className="space-y-6">
            {/* Learning Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Learning Statistics</CardTitle>
                <CardDescription>
                  Your learning journey at a glance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-2xl font-bold text-emerald-600">
                      {enrolledCourses.length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Enrolled Courses
                    </div>
                  </div>
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-2xl font-bold text-blue-600">
                      {enrolledCourses.filter((e: any) => e.completed).length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Completed
                    </div>
                  </div>
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-2xl font-bold text-purple-600">
                      {createdCourses.length}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Courses Created
                    </div>
                  </div>
                  <div className="text-center p-4 rounded-lg border">
                    <div className="text-2xl font-bold text-yellow-600">
                      {user?.currency || user?.credits || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Credits
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
                <CardDescription>
                  Your learning milestones and accomplishments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  {/* First Course Achievement */}
                  {enrolledCourses.length > 0 && (
                    <div className="flex items-center p-4 border rounded-lg bg-emerald-50">
                      <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center mr-4">
                        <BookOpen className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-emerald-800">First Steps</h4>
                        <p className="text-sm text-emerald-600">Enrolled in your first course</p>
                      </div>
                    </div>
                  )}

                  {/* Course Creator Achievement */}
                  {createdCourses.length > 0 && (
                    <div className="flex items-center p-4 border rounded-lg bg-blue-50">
                      <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                        <Edit3 className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-blue-800">Course Creator</h4>
                        <p className="text-sm text-blue-600">Created your first course</p>
                      </div>
                    </div>
                  )}

                  {/* Completion Achievement */}
                  {enrolledCourses.filter((e: any) => e.completed).length > 0 && (
                    <div className="flex items-center p-4 border rounded-lg bg-purple-50">
                      <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mr-4">
                        <CheckSquare className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-purple-800">Achiever</h4>
                        <p className="text-sm text-purple-600">Completed your first course</p>
                      </div>
                    </div>
                  )}

                  {/* Show placeholder when no achievements */}
                  {enrolledCourses.length === 0 && createdCourses.length === 0 && (
                    <div className="col-span-2 text-center py-8">
                      <Award className="mx-auto h-12 w-12 text-muted-foreground" />
                      <h3 className="mt-2 text-sm font-semibold text-gray-900">No achievements yet</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Complete courses and create content to unlock achievements.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account preferences and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-base">Public Profile</label>
                    <div className="text-sm text-muted-foreground">
                      Make your profile visible to other users
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {user.isPublic ? 'Public' : 'Private'}
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <label className="text-base">Account Type</label>
                    <div className="text-sm text-muted-foreground">
                      Your current account status
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground capitalize">
                    {user.role || 'User'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;