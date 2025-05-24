import React, { useEffect } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { 
  Card,
  CardContent,
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Palette, CheckCircle, Wand2, Sparkles, Layers, Settings2 } from 'lucide-react';

const ThemeSettings = () => {
  const { 
    theme, 
    setTheme, 
    animations, 
    setAnimations, 
    highContrast, 
    setHighContrast,
    density,
    setDensity
  } = useTheme();
  const { toast } = useToast();
  
  // Preview text for density settings
  const getDensityPreviewText = () => {
    switch(density) {
      case 'compact':
        return 'Compact: Lessons are displayed close together for efficient viewing';
      case 'comfortable':
        return 'Comfortable: Balanced spacing for optimal reading experience';
      case 'spacious':
        return 'Spacious: More room between lessons for a relaxed experience';
      default:
        return 'Comfortable: Balanced spacing for optimal reading experience';
    }
  };

  const handleSaveSettings = () => {
    // In a real app, this would save to user preferences in the database
    toast({
      title: "Theme settings saved",
      description: "Your visualization preferences have been updated.",
      variant: "default"
    });
  };

  return (
    <div className="container mx-auto py-10 px-4 max-w-6xl">
      <div className="flex flex-col space-y-2 mb-6">
        <h1 className="text-3xl font-heading font-bold tracking-tight">Visualization Themes</h1>
        <p className="text-muted-foreground">
          Customize how your lessons and courses are visualized in the application
        </p>
      </div>

      <Tabs defaultValue="themes" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="themes" className="flex items-center">
            <Palette className="mr-2 h-4 w-4" />
            Themes
          </TabsTrigger>
          <TabsTrigger value="accessibility" className="flex items-center">
            <CheckCircle className="mr-2 h-4 w-4" />
            Accessibility
          </TabsTrigger>
          <TabsTrigger value="animation" className="flex items-center">
            <Sparkles className="mr-2 h-4 w-4" />
            Animation
          </TabsTrigger>
          <TabsTrigger value="layout" className="flex items-center">
            <Layers className="mr-2 h-4 w-4" />
            Layout
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="themes">
          <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
            <Card className="md:col-span-1">
              <CardHeader>
                <CardTitle>Theme Selection</CardTitle>
                <CardDescription>
                  Choose how your lessons and course progress are visualized
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  defaultValue={theme} 
                  onValueChange={(value) => setTheme(value)}
                  className="space-y-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="galaxy" id="galaxy" />
                    <Label htmlFor="galaxy" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-900 mr-2">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                      </span>
                      Cosmic Learning Map
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="livingcircles" id="livingcircles" />
                    <Label htmlFor="livingcircles" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-pink-700 mr-2">
                        <span className="text-pink-200 text-xs">😊</span>
                      </span>
                      Living Circles
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="riverofcircles" id="riverofcircles" />
                    <Label htmlFor="riverofcircles" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-cyan-700 mr-2">
                        <span className="text-cyan-200 text-xs">🌊</span>
                      </span>
                      River of Circles
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="garden" id="garden" />
                    <Label htmlFor="garden" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-green-700 mr-2">
                        <span className="text-green-200 text-xs">🌱</span>
                      </span>
                      AI Gardener
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="pixelrpg" id="pixelrpg" />
                    <Label htmlFor="pixelrpg" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-900 mr-2">
                        <Wand2 className="h-3.5 w-3.5 text-emerald-300" />
                      </span>
                      Pixel RPG
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="dna" id="dna" />
                    <Label htmlFor="dna" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-900 mr-2">
                        <Settings2 className="h-3.5 w-3.5 text-blue-300" />
                      </span>
                      DNA Helix
                    </Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="standard" id="standard" />
                    <Label htmlFor="standard" className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gray-200 mr-2">
                        <Layers className="h-3.5 w-3.5 text-gray-700" />
                      </span>
                      Standard List
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Theme Preview</CardTitle>
                <CardDescription>
                  A preview of how your selected theme will look
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="aspect-video rounded-lg bg-muted relative overflow-hidden border">
                  {theme === 'galaxy' && (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-950 via-purple-900 to-blue-950 p-6 flex items-center justify-center">
                      <div className="relative w-full max-w-md">
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-indigo-600/20 blur-xl"></div>
                        <div className="relative z-10 grid grid-cols-3 gap-4">
                          {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div key={i} className={`flex items-center justify-center rounded-full ${i <= 3 ? 'bg-indigo-700' : 'bg-indigo-950 border border-indigo-700/50'} ${animations ? 'hover:scale-110' : ''} transition-all duration-300 w-16 h-16 mx-auto`}>
                              <span className="text-indigo-200 font-medium">{i}</span>
                            </div>
                          ))}
                        </div>
                        <div className="absolute w-full h-0.5 bg-gradient-to-r from-transparent via-indigo-500 to-transparent top-1/2 -translate-y-1/2"></div>
                      </div>
                    </div>
                  )}
                  
                  {theme === 'livingcircles' && (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 p-6 flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-5 mx-auto">
                        {[1, 2, 3, 4, 5, 6].map((i) => {
                          const emotions = ["😊", "🧐", "🤯", "👀", "🤔", "😎"];
                          const colors = [
                            "bg-green-500", "bg-yellow-500", "bg-purple-500", 
                            "bg-blue-400", "bg-indigo-500", "bg-gray-500"
                          ];
                          return (
                            <div key={i} className="relative group">
                              <div className={`w-16 h-16 ${colors[i-1]} rounded-full flex items-center justify-center text-white font-bold ${animations ? 'hover:scale-110' : ''} transition-all duration-300`}>
                                <span>{i}</span>
                                <div className="absolute inset-0 rounded-full bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 text-2xl">
                                  {emotions[i-1]}
                                </div>
                              </div>
                              <div className="w-16 text-center mt-1 text-xs font-medium">Lesson {i}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {theme === 'riverofcircles' && (
                    <div className="w-full h-full bg-gradient-to-b from-cyan-100 to-blue-300 p-6 flex items-center justify-center overflow-hidden">
                      <div className="relative w-full">
                        {/* River */}
                        <div className="absolute inset-x-0 h-32 bg-blue-500/40 top-1/2 -translate-y-1/2 rounded-full"></div>
                        
                        {/* Stones */}
                        <div className="relative z-10 flex flex-wrap justify-center items-center gap-4">
                          {[1, 2, 3, 4, 5, 6].map((i) => {
                            const isKey = i % 3 === 0;
                            const colors = [
                              "bg-gradient-to-br from-slate-300 to-slate-400",
                              "bg-gradient-to-br from-amber-200 to-amber-300",
                              "bg-gradient-to-br from-slate-100 to-slate-200"
                            ];
                            const colorIndex = i <= 2 ? 0 : (i <= 4 ? 1 : 2);
                            return (
                              <div key={i} className={`${animations ? 'animate-bounce-slow' : ''}`}>
                                <div 
                                  className={`${colors[colorIndex]} rounded-full flex items-center justify-center font-bold shadow-md`}
                                  style={{
                                    width: isKey ? '60px' : '46px',
                                    height: isKey ? '60px' : '46px'
                                  }}
                                >
                                  {i}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Animated wave */}
                        {animations && (
                          <div 
                            className="absolute left-0 right-0 h-2 bg-white/30 top-1/2 -translate-y-1/2"
                            style={{
                              animation: 'wave 3s infinite linear',
                            }}
                          ></div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {theme === 'garden' && (
                    <div className="w-full h-full bg-gradient-to-b from-green-100 to-green-200 p-6 flex items-center justify-center">
                      <div className="relative w-full">
                        {/* Sun */}
                        <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-yellow-300 opacity-80"></div>
                        
                        {/* Ground */}
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-amber-800 via-amber-700 to-transparent"></div>
                        
                        {/* Plants */}
                        <div className="relative z-10 flex justify-center items-end gap-8 pt-12">
                          {[1, 2, 3, 4, 5, 6].map((i) => {
                            const plants = ["🌱", "🌿", "🌸", "🌱", "🌿", "🥀"];
                            return (
                              <div key={i} className="flex flex-col items-center mb-6">
                                {/* Flower pot */}
                                <div className="mt-auto">
                                  <div className="text-2xl mb-1">{plants[i-1]}</div>
                                  <div className="w-10 h-6 bg-gradient-to-r from-orange-600 to-orange-400 mx-auto rounded-t-xl"></div>
                                </div>
                                <div className="mt-2 text-xs font-medium">Lesson {i}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {theme === 'pixelrpg' && (
                    <div className="w-full h-full bg-blue-500 p-6 flex items-center justify-center" style={{ backgroundImage: 'linear-gradient(rgba(91, 110, 225, 1) 80%, rgba(83, 201, 74, 1) 80%)' }}>
                      <div className="w-full max-w-md space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div 
                            key={i} 
                            className={`
                              p-3 bg-white border-2 border-black border-b-4 border-r-4 
                              shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                              ${i === 1 ? 'ml-auto w-4/5' : 'mr-auto w-4/5'}
                            `}
                          >
                            <div className="flex items-center">
                              <span className="mr-2">{i === 1 ? '✓' : (i === 2 ? '▶' : '!')}</span>
                              <div className="font-bold text-sm">Lesson {i}</div>
                            </div>
                            <div className="text-xs mt-1 opacity-70">Description for lesson {i}</div>
                          </div>
                        ))}
                        
                        {/* Character */}
                        <div className="absolute bottom-6 right-8 w-10 h-16">
                          <div className="w-full h-full bg-red-500 rounded-t-lg border-2 border-black relative">
                            <div className="w-6 h-6 bg-orange-200 rounded-full border-2 border-black absolute -top-5 left-1/2 transform -translate-x-1/2"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {theme === 'dna' && (
                    <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 p-6 flex items-center justify-center">
                      <div className="relative w-full max-w-md min-h-[150px]">
                        {/* DNA strands */}
                        <svg 
                          width="100%" 
                          height="100%" 
                          viewBox="0 0 100 100" 
                          preserveAspectRatio="none" 
                          className="absolute inset-0"
                        >
                          <path 
                            d="M30,0 Q10,25 30,50 Q50,75 30,100" 
                            fill="none" 
                            stroke="#3b82f6" 
                            strokeWidth="2"
                          />
                          <path 
                            d="M70,0 Q90,25 70,50 Q50,75 70,100" 
                            fill="none" 
                            stroke="#3b82f6" 
                            strokeWidth="2"
                          />
                        </svg>
                        
                        {/* Lesson nodes */}
                        <div className="relative z-10">
                          <div className="flex justify-start mb-8">
                            <div className="w-48 p-3 bg-green-100 border-2 border-green-400 rounded-lg shadow-sm">
                              <div className="flex items-center">
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-2">
                                  <span className="font-bold">1</span>
                                </div>
                                <span className="font-medium text-sm">Lesson 1</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex justify-end mb-8">
                            <div className="w-48 p-3 bg-blue-100 border-2 border-blue-400 rounded-lg shadow-sm">
                              <div className="flex items-center">
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center mr-2">
                                  <span className="font-bold">2</span>
                                </div>
                                <span className="font-medium text-sm">Lesson 2</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {theme === 'standard' && (
                    <div className="w-full h-full bg-background p-6 flex items-center justify-center">
                      <div className="w-full max-w-md space-y-2">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <div key={i} className={`p-3 rounded-md ${i <= 3 ? 'bg-primary/10 border-l-4 border-primary' : 'bg-muted border-l-4 border-muted-foreground/20'} flex items-center`}>
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3">
                              <span className="text-primary font-medium">{i}</span>
                            </div>
                            <div>
                              <div className="h-2.5 w-24 bg-primary/20 rounded"></div>
                              <div className="h-2 w-16 bg-muted-foreground/20 rounded mt-1"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="accessibility">
          <Card>
            <CardHeader>
              <CardTitle>Accessibility Options</CardTitle>
              <CardDescription>
                Customize your visualization settings for better accessibility
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="high-contrast">High Contrast Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Increases contrast to improve readability
                  </p>
                </div>
                <Switch 
                  id="high-contrast" 
                  checked={highContrast}
                  onCheckedChange={setHighContrast}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="animations">Animations</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable animations throughout the application
                  </p>
                </div>
                <Switch 
                  id="animations" 
                  checked={animations}
                  onCheckedChange={setAnimations}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="animation">
          <Card>
            <CardHeader>
              <CardTitle>Animation Settings</CardTitle>
              <CardDescription>
                Customize how animations behave throughout the application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="animations-master">Master Animation Toggle</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable or disable all animations throughout the application
                  </p>
                </div>
                <Switch 
                  id="animations-master" 
                  checked={animations}
                  onCheckedChange={setAnimations}
                />
              </div>
              
              <div className={animations ? 'opacity-100' : 'opacity-50 pointer-events-none'}>
                <Separator className="my-6" />
                
                <div className="grid gap-4">
                  <div>
                    <Label htmlFor="animation-speed">Animation Speed</Label>
                    <Select defaultValue="normal" disabled={!animations}>
                      <SelectTrigger id="animation-speed" className="mt-1.5">
                        <SelectValue placeholder="Select animation speed" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="slow">Slow</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="fast">Fast</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="hover-animations">Hover Effects</Label>
                        <Switch id="hover-animations" defaultChecked disabled={!animations} />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="transition-animations">Page Transitions</Label>
                        <Switch id="transition-animations" defaultChecked disabled={!animations} />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="progress-animations">Progress Indicators</Label>
                        <Switch id="progress-animations" defaultChecked disabled={!animations} />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Label htmlFor="background-animations">Background Effects</Label>
                        <Switch id="background-animations" defaultChecked disabled={!animations} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="layout">
          <Card>
            <CardHeader>
              <CardTitle>Layout Preferences</CardTitle>
              <CardDescription>
                Customize the spacing and density of course visualizations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="density-setting" className="mb-2 block">Lesson Density</Label>
                <Select 
                  value={density} 
                  onValueChange={setDensity}
                >
                  <SelectTrigger id="density-setting">
                    <SelectValue placeholder="Select density setting" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-2">
                  {getDensityPreviewText()}
                </p>
              </div>
              
              <Separator />
              
              <div>
                <Label className="mb-2 block">Course Grid View</Label>
                <RadioGroup defaultValue="adaptive" className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="adaptive" id="adaptive" />
                    <Label htmlFor="adaptive">
                      Adaptive (Based on screen size)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="grid" id="grid" />
                    <Label htmlFor="grid">
                      Always Grid
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="list" id="list" />
                    <Label htmlFor="list">
                      Always List
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end mt-8">
        <Button 
          variant="default" 
          onClick={handleSaveSettings}
          className="px-8"
        >
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default ThemeSettings;