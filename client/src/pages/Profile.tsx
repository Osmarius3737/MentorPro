import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import useAuthStore from '@/store/useAuthStore';
import useUserStore from '@/store/useUserStore';
import { apiRequest } from '@/lib/queryClient';
import { 
  Loader2, Star, BookOpen, Award, Edit, Eye, EyeOff, 
  User, Pencil, Bookmark, GraduationCap, Trophy, 
  Medal, TrendingUp, Clock, Scroll 
} from 'lucide-react';

const Profile = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { enrolledCourses, createdCourses, fetchEnrolledCourses, fetchCreatedCourses } = useUserStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    bio: '',
    avatar: '',
    isPublic: true
  });
  
  useEffect(() => {
    if (isAuthenticated) {
      fetchEnrolledCourses();
      fetchCreatedCourses();
      
      if (user) {
        setFormData({
          displayName: user.displayName || '',
          email: user.email || '',
          bio: user.bio || '',
          avatar: user.avatar || '',
          isPublic: user.isPublic !== undefined ? user.isPublic : true
        });
        setIsPublic(user.isPublic !== undefined ? user.isPublic : true);
      }
    }
  }, [isAuthenticated, user, fetchEnrolledCourses, fetchCreatedCourses]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleSwitchChange = () => {
    setFormData(prev => ({
      ...prev,
      isPublic: !prev.isPublic
    }));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    
    try {
      await apiRequest('PUT', `/api/users/${user.id}`, formData);
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      
      // Update the user in the auth store
      const updatedUser = {
        ...user,
        displayName: formData.displayName,
        email: formData.email,
        bio: formData.bio,
        avatar: formData.avatar,
        isPublic: formData.isPublic
      };
      
      useAuthStore.setState({ user: updatedUser });
      setIsPublic(formData.isPublic);
      setIsEditing(false);
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "There was an error updating your profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (!isAuthenticated || !user) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Calculate stats
  const completedCourses = enrolledCourses.filter(c => c.completed).length;
  const totalLessons = enrolledCourses.reduce((total, course) => total + 5, 0); // Estimate 5 lessons per course
  const completedLessons = enrolledCourses.reduce((total, course) => {
    // Estimate completed lessons based on progress percentage
    return total + Math.floor((course.progress / 100) * 5);
  }, 0);
  const inProgressCourses = enrolledCourses.length - completedCourses;
  
  // Calculate achievements
  const achievements = [
    {
      id: 'profile_created',
      name: 'Profile Created',
      description: 'Created your profile on Mentor',
      icon: <User className="h-8 w-8 text-primary mb-2" />,
      unlocked: true
    },
    {
      id: 'course_starter',
      name: 'Course Starter',
      description: 'Enrolled in your first course',
      icon: <BookOpen className="h-8 w-8 text-emerald-500 mb-2" />,
      unlocked: enrolledCourses.length > 0
    },
    {
      id: 'eager_learner',
      name: 'Eager Learner',
      description: 'Enrolled in 5 or more courses',
      icon: <TrendingUp className="h-8 w-8 text-sky-500 mb-2" />,
      unlocked: enrolledCourses.length >= 5
    },
    {
      id: 'course_completer',
      name: 'Course Completer',
      description: 'Completed your first course',
      icon: <Award className="h-8 w-8 text-violet-500 mb-2" />,
      unlocked: completedCourses > 0
    },
    {
      id: 'dedicated_student',
      name: 'Dedicated Student',
      description: 'Completed 5 or more courses',
      icon: <GraduationCap className="h-8 w-8 text-amber-500 mb-2" />,
      unlocked: completedCourses >= 5
    },
    {
      id: 'course_creator',
      name: 'Course Creator',
      description: 'Created your first course',
      icon: <Pencil className="h-8 w-8 text-rose-500 mb-2" />,
      unlocked: createdCourses.length > 0
    },
    {
      id: 'master_educator',
      name: 'Master Educator',
      description: 'Created 5 or more courses',
      icon: <Trophy className="h-8 w-8 text-amber-600 mb-2" />,
      unlocked: createdCourses.length >= 5
    },
    {
      id: 'curriculum_expert',
      name: 'Curriculum Expert',
      description: 'Created courses in 3 different categories',
      icon: <Scroll className="h-8 w-8 text-cyan-500 mb-2" />,
      unlocked: new Set(createdCourses.map(c => c.categoryId)).size >= 3
    }
  ];
  
  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const achievementProgress = Math.round((unlockedAchievements.length / achievements.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div>
          <Card className="mb-6">
            <CardContent className="pt-6 flex flex-col items-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={user.avatar || "https://github.com/shadcn.png"} alt={user.displayName} />
                <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold text-center">{user.displayName}</h2>
              <p className="text-neutral-500 text-center mb-4">{user.email}</p>
              
              <div className="flex items-center bg-accent-50 text-accent-700 px-4 py-2 rounded-lg mb-4 w-full justify-center">
                <Star className="h-5 w-5 mr-2 text-accent-500" />
                <div>
                  <span className="font-semibold">{user.currency || 0}</span>
                  <span className="ml-2">currency</span>
                </div>
              </div>
              
              <div className="flex items-center bg-muted px-4 py-2 rounded-lg mb-4 w-full justify-between">
                {isPublic ? (
                  <Eye className="h-5 w-5 mr-2 text-green-500" />
                ) : (
                  <EyeOff className="h-5 w-5 mr-2 text-gray-500" />
                )}
                <span className="text-sm mr-auto">
                  {isPublic ? 'Public Profile' : 'Private Profile'}
                </span>
                {!isEditing && (
                  <Switch 
                    checked={isPublic} 
                    onCheckedChange={() => {
                      setIsEditing(true);
                      setFormData(prev => ({ ...prev, isPublic: !prev.isPublic }));
                    }}
                    aria-label="Toggle profile visibility"
                  />
                )}
              </div>
              
              {!isEditing && (
                <Button 
                  variant="outline"
                  className="w-full"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              )}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Learning Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Enrolled Courses</span>
                  <span className="font-medium">{enrolledCourses.length}</span>
                </div>
                <Separator className="my-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Completed Courses</span>
                  <span className="font-medium">{completedCourses}</span>
                </div>
                <Separator className="my-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">In Progress</span>
                  <span className="font-medium">{inProgressCourses}</span>
                </div>
                <Separator className="my-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Completed Lessons</span>
                  <span className="font-medium">{completedLessons} / {totalLessons}</span>
                </div>
                <Progress value={(completedLessons / totalLessons) * 100} className="h-2 mt-2" />
                <Separator className="my-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Created Courses</span>
                  <span className="font-medium">{createdCourses.length}</span>
                </div>
                <Separator className="my-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Achievements</span>
                  <span className="font-medium">{unlockedAchievements.length} / {achievements.length}</span>
                </div>
                <Progress value={achievementProgress} className="h-2 mt-2" />
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content */}
        <div className="md:col-span-2">
          {isEditing ? (
            <Card>
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
                <CardDescription>
                  Update your profile information and privacy settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input
                      id="displayName"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      placeholder="Tell us about yourself..."
                      rows={4}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="avatar">Avatar URL</Label>
                    <Input
                      id="avatar"
                      name="avatar"
                      value={formData.avatar}
                      onChange={handleInputChange}
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2 pt-2">
                    <Switch 
                      id="isPublic" 
                      checked={formData.isPublic}
                      onCheckedChange={handleSwitchChange}
                    />
                    <Label htmlFor="isPublic" className="font-normal">
                      Make my profile public
                    </Label>
                  </div>
                  
                  <div className="text-sm text-neutral-500">
                    {formData.isPublic ? (
                      <p className="flex items-center">
                        <Eye className="h-4 w-4 mr-2 text-green-500" />
                        Your profile will be visible to other users
                      </p>
                    ) : (
                      <p className="flex items-center">
                        <EyeOff className="h-4 w-4 mr-2 text-gray-500" />
                        Your profile will be private
                      </p>
                    )}
                  </div>
                </form>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsEditing(false);
                    if (user) {
                      setFormData({
                        displayName: user.displayName || '',
                        email: user.email || '',
                        bio: user.bio || '',
                        avatar: user.avatar || '',
                        isPublic: user.isPublic !== undefined ? user.isPublic : true
                      });
                    }
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <>
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle>About Me</CardTitle>
                </CardHeader>
                <CardContent>
                  {user.bio ? (
                    <p className="whitespace-pre-line">{user.bio}</p>
                  ) : (
                    <p className="text-neutral-500 italic">No bio provided. Click "Edit Profile" to add your bio.</p>
                  )}
                </CardContent>
              </Card>
              
              <Tabs defaultValue="learning" className="mb-8">
                <TabsList className="grid grid-cols-2 mb-4">
                  <TabsTrigger value="learning">My Learning</TabsTrigger>
                  <TabsTrigger value="teaching">My Teaching</TabsTrigger>
                </TabsList>
                
                <TabsContent value="learning">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <BookOpen className="mr-2 h-5 w-5" />
                        Learning Journey
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {enrolledCourses.length === 0 ? (
                        <div className="text-center py-6">
                          <p className="text-neutral-500">You haven't enrolled in any courses yet.</p>
                          <Button className="mt-4" variant="outline" asChild>
                            <Link href="/courses">Explore Courses</Link>
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {enrolledCourses.map(enrollment => (
                            <div key={enrollment.id} className="flex flex-col">
                              <div className="flex items-center">
                                {enrollment.completed ? (
                                  <Badge className="mr-3 bg-green-100 text-green-800">Completed</Badge>
                                ) : (
                                  <Badge className="mr-3" variant="outline">In Progress</Badge>
                                )}
                                <div className="flex-1">
                                  <Link href={`/courses/${enrollment.courseId}`} className="hover:underline">
                                    <h3 className="font-medium">{enrollment.course.title}</h3>
                                  </Link>
                                  <p className="text-sm text-neutral-500">
                                    By {enrollment.author.displayName}
                                  </p>
                                </div>
                                <div className="text-sm font-medium">
                                  {enrollment.progress}%
                                </div>
                              </div>
                              <Progress value={enrollment.progress} className="h-2 mt-2" />
                              
                              <div className="flex justify-between text-xs text-neutral-500 mt-1">
                                <span>Started {new Date(enrollment.createdAt).toLocaleDateString()}</span>
                                {enrollment.completed && (
                                  <span className="flex items-center">
                                    <Medal className="h-3 w-3 mr-1 text-amber-500" />
                                    Completed
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                          
                          {enrolledCourses.length > 0 && (
                            <div className="flex justify-center mt-4">
                              <Button variant="outline" asChild>
                                <Link href="/dashboard">
                                  Go to Dashboard
                                </Link>
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                <TabsContent value="teaching">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Pencil className="mr-2 h-5 w-5" />
                          Created Courses
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href="/courses/new">
                            Create New Course
                          </Link>
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {createdCourses.length === 0 ? (
                        <div className="text-center py-6">
                          <p className="text-neutral-500">You haven't created any courses yet.</p>
                          <Button className="mt-4" asChild>
                            <Link href="/courses/new">Create Your First Course</Link>
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-6">
                          {createdCourses.map(course => (
                            <div key={course.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex justify-between items-start mb-2">
                                <Link href={`/courses/${course.id}`} className="hover:underline">
                                  <h3 className="font-medium">{course.title}</h3>
                                </Link>
                                <Badge variant={course.published ? "default" : "outline"}>
                                  {course.published ? "Published" : "Draft"}
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-neutral-500 line-clamp-2 mb-3">{course.description}</p>
                              
                              <div className="flex justify-between text-xs text-neutral-500">
                                <span className="flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Created {new Date(course.createdAt).toLocaleDateString()}
                                </span>
                                <span className="flex items-center">
                                  <Bookmark className="h-3 w-3 mr-1" />
                                  {course.enrollmentCount} students
                                </span>
                              </div>
                              
                              <div className="flex gap-2 mt-4">
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/courses/${course.id}`}>
                                    View
                                  </Link>
                                </Button>
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/courses/${course.id}/edit`}>
                                    Edit
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="mr-2 h-5 w-5" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {achievements.map(achievement => (
                      <div 
                        key={achievement.id} 
                        className={`flex flex-col items-center p-4 border rounded-lg ${
                          achievement.unlocked 
                            ? 'border-primary/20 bg-primary/5' 
                            : 'border-neutral-200 bg-neutral-50 opacity-60'
                        }`}
                        title={achievement.description}
                      >
                        {achievement.icon}
                        <span className="text-sm font-medium text-center">{achievement.name}</span>
                        {!achievement.unlocked && (
                          <span className="text-xs text-neutral-500 mt-1">Locked</span>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 text-center text-sm text-neutral-500">
                    <p>You've unlocked {unlockedAchievements.length} out of {achievements.length} achievements</p>
                    <Progress value={achievementProgress} className="h-2 mt-2 mb-4 max-w-md mx-auto" />
                    <p>Keep learning to unlock more achievements!</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
