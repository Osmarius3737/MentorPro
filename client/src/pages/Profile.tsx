import { useState, useEffect } from 'react';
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
import {
  User,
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
// import { User } from '@shared/schema-simple';

// Create profile schema based on UpsertUser schema
const profileSchema = z.object({
  firstName: z.string().nullable().optional(),
  lastName: z.string().nullable().optional(),
  displayName: z.string().nullable().optional(),
  email: z.string().email().nullable().optional(),
  bio: z.string().nullable().optional(),
  avatar: z.string().nullable().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user, updateUserInfo } = useAuth();
  const { toast } = useToast();
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [stats, setStats] = useState({
    coursesCompleted: 0,
    hoursLearned: 0,
    totalEnrollments: 0,
  });

  // Create form with react-hook-form and zod validation
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      displayName: user?.displayName || '',
      email: user?.email || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    },
  });

  // Update form when user data changes
  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        displayName: user.displayName || '',
        email: user.email || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
      });
    }
  }, [user, form]);

  // Fetch user's enrolled courses
  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      if (!user) return;
      
      try {
        const response = await fetch(`/api/users/${user.id}/enrollments`);
        if (response.ok) {
          const data = await response.json();
          setEnrolledCourses(data);
          
          // Calculate stats
          const completed = data.filter((course: any) => course.completed).length;
          setStats({
            coursesCompleted: completed,
            hoursLearned: Math.floor(data.length * 5), // Estimating 5 hours per course
            totalEnrollments: data.length,
          });
        }
      } catch (error) {
        console.error('Error fetching enrolled courses:', error);
      }
    };
    
    fetchEnrolledCourses();
    
    // Mock achievements for now
    setAchievements([
      { id: 1, title: 'First Course Completed', icon: <Award className="h-6 w-6 text-purple-500" />, date: '2023-05-15' },
      { id: 2, title: 'Perfect Score', icon: <Star className="h-6 w-6 text-yellow-500" />, date: '2023-06-22' },
      { id: 3, title: 'Consistent Learner', icon: <Clock className="h-6 w-6 text-blue-500" />, date: '2023-07-10' },
    ]);
  }, [user]);

  const onSubmit = async (data: ProfileFormValues) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Prepare the data for the API
      const updateData: Partial<UpsertUser> = {
        id: user.id,
        ...data
      };
      
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        updateUserInfo(updatedUser);
        
        toast({
          title: 'Profile updated',
          description: 'Your profile has been updated successfully.',
        });
        
        setIsEditing(false);
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to update your profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Sign in Required</CardTitle>
            <CardDescription>
              Please sign in to view your profile
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center">
            <Button asChild>
              <a href="/auth">Sign In</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-6xl">
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="profile" className="flex items-center">
            <User className="mr-2 h-4 w-4" />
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
                        src={user.avatar || "https://github.com/shadcn.png"} 
                        alt={user.displayName || "User"} 
                      />
                      <AvatarFallback className="text-4xl">
                        {user.displayName?.charAt(0) || user.firstName?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <CardTitle className="text-center mt-4">
                    {user.displayName || `${user.firstName} ${user.lastName}`}
                  </CardTitle>
                  <div className="flex items-center justify-center mt-2 text-muted-foreground">
                    <Star className="mr-1 h-4 w-4 text-accent-500" />
                    <span>{user.currency || 0} credits</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-sm text-muted-foreground">Email</h3>
                      <p>{user.email}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-muted-foreground">Member since</h3>
                      <p>{new Date(user.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-3 gap-4 py-2">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{stats.coursesCompleted}</div>
                        <div className="text-xs text-muted-foreground">Completed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{stats.hoursLearned}</div>
                        <div className="text-xs text-muted-foreground">Hours</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{stats.totalEnrollments}</div>
                        <div className="text-xs text-muted-foreground">Courses</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="md:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>
                      Update your profile information
                    </CardDescription>
                  </div>
                  <Button 
                    variant={isEditing ? "outline" : "secondary"} 
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? (
                      <>
                        <UserX className="mr-2 h-4 w-4" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Edit3 className="mr-2 h-4 w-4" />
                        Edit Profile
                      </>
                    )}
                  </Button>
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
                                      src={field.value || user.avatar || "https://github.com/shadcn.png"} 
                                      alt="Preview" 
                                    />
                                    <AvatarFallback>
                                      <Camera className="h-8 w-8 text-muted-foreground" />
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex-1">
                                    <Input
                                      placeholder="Enter image URL"
                                      value={field.value || ''}
                                      onChange={field.onChange}
                                      disabled={!isEditing}
                                    />
                                  </div>
                                </div>
                              </div>
                            </FormControl>
                            <FormDescription>
                              Enter a URL to your profile picture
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="avatar"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Avatar URL</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="https://example.com/avatar.jpg" 
                                {...field} 
                                value={field.value || ''}
                                disabled={!isEditing}
                              />
                            </FormControl>
                            <FormDescription>
                              Enter a URL for your profile picture
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {isEditing && (
                        <Button type="submit" disabled={isLoading} className="w-full">
                          {isLoading ? (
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
                      )}
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="learning">
          <Card className="border-none shadow-none">
            <CardHeader>
              <CardTitle>My Learning Journey</CardTitle>
              <CardDescription>
                Track your progress across all enrolled courses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {enrolledCourses.length === 0 ? (
                <div className="text-center py-12">
                  <Book className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                  <h3 className="mt-4 text-lg font-semibold">No courses yet</h3>
                  <p className="text-muted-foreground mt-2">
                    You haven't enrolled in any courses yet
                  </p>
                  <Button className="mt-6" asChild>
                    <a href="/explore">Browse Courses</a>
                  </Button>
                </div>
              ) : (
                <div className="space-y-8">
                  {enrolledCourses.map((enrollment: any) => {
                    // Safely handle enrollment structure in case course field is missing
                    const courseTitle = enrollment.course?.title || 'Untitled Course';
                    const courseCategoryName = enrollment.course?.categoryName || '';
                    const courseId = enrollment.courseId || enrollment.course?.id;
                    const hasThumbnail = enrollment.course && enrollment.course.thumbnail;
                    
                    return (
                      <div key={enrollment.id} className="flex flex-col border rounded-lg overflow-hidden">
                        <div className="flex items-center p-4 bg-background">
                          <div className="mr-4">
                            {hasThumbnail ? (
                              <img 
                                src={enrollment.course.thumbnail} 
                                alt={courseTitle}
                                className="h-16 w-16 object-cover rounded"
                              />
                            ) : (
                              <div className="h-16 w-16 rounded bg-muted flex items-center justify-center">
                                <BookOpen className="h-6 w-6 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold">{courseTitle}</h3>
                            <div className="text-sm text-muted-foreground mt-1">
                              {courseCategoryName}
                            </div>
                          </div>
                          <div className="flex items-center">
                            {enrollment.completed ? (
                              <div className="flex items-center text-green-600 mr-4">
                                <CheckSquare className="mr-1 h-4 w-4" />
                                <span>Completed</span>
                              </div>
                            ) : (
                              <div className="flex items-center mr-4">
                                <Clock className="mr-1 h-4 w-4" />
                                <span>{enrollment.progress}% completed</span>
                              </div>
                            )}
                            <Button size="sm" variant="outline" asChild>
                              <a href={`/courses/${courseId}`}>Resume</a>
                            </Button>
                          </div>
                        </div>
                        <div className="bg-muted h-2">
                          <div 
                            className={`h-full ${enrollment.completed ? 'bg-green-500' : 'bg-primary'}`}
                            style={{ width: `${enrollment.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="achievements">
          <Card className="border-none shadow-none">
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
              <CardDescription>
                Your learning milestones and badges
              </CardDescription>
            </CardHeader>
            <CardContent>
              {achievements.length === 0 ? (
                <div className="text-center py-12">
                  <Award className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                  <h3 className="mt-4 text-lg font-semibold">No achievements yet</h3>
                  <p className="text-muted-foreground mt-2">
                    Complete courses to unlock achievements
                  </p>
                  <Button className="mt-6" asChild>
                    <a href="/explore">Find Courses</a>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {achievements.map((achievement) => (
                    <Card key={achievement.id} className="overflow-hidden">
                      <div className="bg-muted py-6 flex justify-center">
                        {achievement.icon}
                      </div>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold text-center mb-2">{achievement.title}</h3>
                        <p className="text-xs text-center text-muted-foreground">
                          Earned on {new Date(achievement.date).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Manage your account settings and preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-medium">Privacy</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p>Public Profile</p>
                    <p className="text-sm text-muted-foreground">
                      Make your profile visible to other users
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    <Shield className="mr-2 h-4 w-4" />
                    {user.isPublic ? 'Public' : 'Private'}
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <h3 className="font-medium">Notifications</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p>Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive updates about courses and platform news
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    Currently Enabled
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <h3 className="font-medium">Account Management</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p>Change Password</p>
                    <p className="text-sm text-muted-foreground">
                      Update your account password
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    Change Password
                  </Button>
                </div>
                <div className="flex items-center justify-between pt-4">
                  <div>
                    <p className="text-red-600">Delete Account</p>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all data
                    </p>
                  </div>
                  <Button variant="destructive" disabled>
                    Delete Account
                  </Button>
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