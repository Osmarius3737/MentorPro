import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import useAuthStore from '@/store/useAuthStore';
import useUserStore from '@/store/useUserStore';
import { apiRequest } from '@/lib/queryClient';
import { Loader2, Star, BookOpen, Award, Edit } from 'lucide-react';

const Profile = () => {
  const { user, isAuthenticated } = useAuthStore();
  const { enrolledCourses, createdCourses, fetchEnrolledCourses, fetchCreatedCourses } = useUserStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    bio: '',
    avatar: ''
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
          avatar: user.avatar || ''
        });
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
        avatar: formData.avatar
      };
      
      useAuthStore.setState({ user: updatedUser });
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
  const totalLessons = enrolledCourses.reduce((total, course) => total + 5, 0); // Assuming 5 lessons per course for demo
  const inProgressCourses = enrolledCourses.length - completedCourses;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div>
          <Card className="mb-6">
            <CardContent className="pt-6 flex flex-col items-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={user.avatar || "https://github.com/shadcn.png"} />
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
                  <span className="text-neutral-500">Created Courses</span>
                  <span className="font-medium">{createdCourses.length}</span>
                </div>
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
                  Update your profile information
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
                        avatar: user.avatar || ''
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
              
              <Card className="mb-8">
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
                      <Button className="mt-4" variant="outline">Explore Courses</Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {enrolledCourses.slice(0, 3).map(enrollment => (
                        <div key={enrollment.id} className="flex items-center">
                          {enrollment.completed ? (
                            <Badge className="mr-3 bg-green-100 text-green-800">Completed</Badge>
                          ) : (
                            <Badge className="mr-3" variant="outline">In Progress</Badge>
                          )}
                          <div>
                            <h3 className="font-medium">{enrollment.course.title}</h3>
                            <p className="text-sm text-neutral-500">{enrollment.progress}% complete</p>
                          </div>
                        </div>
                      ))}
                      
                      {enrolledCourses.length > 3 && (
                        <div className="text-center mt-4">
                          <Button variant="link">View All Courses</Button>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="mr-2 h-5 w-5" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {/* Example badges */}
                    <div className="flex flex-col items-center p-4 border rounded-lg">
                      <BookOpen className="h-8 w-8 text-primary mb-2" />
                      <span className="text-sm font-medium">Course Starter</span>
                    </div>
                    {completedCourses > 0 && (
                      <div className="flex flex-col items-center p-4 border rounded-lg">
                        <Award className="h-8 w-8 text-accent-500 mb-2" />
                        <span className="text-sm font-medium">Course Completer</span>
                      </div>
                    )}
                    {createdCourses.length > 0 && (
                      <div className="flex flex-col items-center p-4 border rounded-lg">
                        <Star className="h-8 w-8 text-amber-500 mb-2" />
                        <span className="text-sm font-medium">Course Creator</span>
                      </div>
                    )}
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
