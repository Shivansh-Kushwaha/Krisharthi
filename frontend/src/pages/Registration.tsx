import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, MapPin, Phone, Sprout } from "lucide-react";

const Registration = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    district: "",
    block: "",
    village: "",
    farmSize: "",
    cropTypes: "",
    language: "english"
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Pre-fill profile data if the user used Google Login
  
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: resData } = await api.get('/profile');
        if (resData.success) {
           const profile = resData.data;
           setFormData({
             name: profile.name || "",
             phone: profile.phone || "",
             district: profile.district || "",
             block: profile.block || "",
             village: profile.village || "",
             farmSize: profile.farm_size ? profile.farm_size.toString() : "",
             cropTypes: Array.isArray(profile.crop_types) ? profile.crop_types.join(", ") : (profile.crop_types || ""),
             language: profile.language || "english"
           });
        }
      } catch (error) {
        console.error("Failed to fetch initial profile data", error);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // The user is already registered and logged in via Auth.tsx!
      // So we just update their profile.
      await api.put('/profile', {
        name: formData.name,
        phone: formData.phone,
        district: formData.district,
        block: formData.block,
        village: formData.village,
        farm_size: parseFloat(formData.farmSize) || 0,
        crop_types: formData.cropTypes.split(',').map(c => c.trim()),
        language: formData.language
      });

      toast({
        title: "Registration Complete!",
        description: "Your farmer profile has been successfully set up.",
      });

      // After completing registration, navigate to their dashboard
      navigate("/main_profile");
    } catch (error: any) {
      toast({
        title: "Profile setup failed",
        description: error.response?.data?.error || error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-earth p-4 lg:p-6">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-warm">
          <CardHeader className="text-center">
            <Link to="/">
          <img src="/favicon.png" alt="Krisharthi" className="h-24 w-auto sm:h-28 mx-auto mb-2" />
          </Link>
            <CardDescription>
              Tell us about yourself to access AI-powered farming assistance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-primary" />
                  Personal Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                         id="phone"
                         type="tel"
                         value={formData.phone}
                         onChange={(e) => setFormData({...formData, phone: e.target.value})}
                         placeholder="+91 98765 43210"
                         className="pl-10"
                         required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Location Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="district">District *</Label>
                    <Input
                      id="district"
                      value={formData.district}
                      onChange={(e) => setFormData({...formData, district: e.target.value})}
                      placeholder="Enter your district"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="block">Block/Taluk *</Label>
                    <Input
                      id="block"
                      value={formData.block}
                      onChange={(e) => setFormData({...formData, block: e.target.value})}
                      placeholder="Enter your block/taluk"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="village">Village/Area *</Label>
                  <Input
                    id="village"
                    value={formData.village}
                    onChange={(e) => setFormData({...formData, village: e.target.value})}
                    placeholder="Enter your village/area name"
                    required
                  />
                </div>
              </div>

              {/* Farming Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Sprout className="h-5 w-5 text-primary" />
                  Farming Details
                </h3>
                
                <div>
                  <Label htmlFor="farmSize">Farm Size (in acres)</Label>
                  <Input
                    id="farmSize"
                    type="number"
                    step="0.1"
                    value={formData.farmSize}
                    onChange={(e) => setFormData({...formData, farmSize: e.target.value})}
                    placeholder="e.g., 2.5"
                  />
                </div>

                <div>
                  <Label htmlFor="cropTypes">Main Crops Grown</Label>
                  <Textarea
                    id="cropTypes"
                    value={formData.cropTypes}
                    onChange={(e) => setFormData({...formData, cropTypes: e.target.value})}
                    placeholder="e.g., Rice, Coconut, Pepper, Cardamom..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="language">Preferred Language</Label>
                  <Select 
                    value={formData.language} 
                    onValueChange={(value) => setFormData({...formData, language: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">Hindi</SelectItem>
                      <SelectItem value="both">Both Languages</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col space-y-4">
                <Button type="submit" variant="farmer" size="lg" className="w-full" disabled={loading}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  {loading ? "Saving Profile..." : "Complete Setup"}
                </Button>
                
              
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Registration;