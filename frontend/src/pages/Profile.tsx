import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";
import { Loader2, Upload, User, MapPin, Phone, Crop } from "lucide-react";

interface ProfileData {
  name: string; phone: string; district: string; block: string;
  village: string; farm_size: number; crop_types: string; avatar_url: string;
}

const Profile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    name: "", phone: "", district: "", block: "", village: "",
    farm_size: 0, crop_types: "", avatar_url: "",
  });

  useEffect(() => { if (user) fetchProfile(); }, [user]);

  const fetchProfile = async () => {
    try {
      const { data: resData } = await api.get('/profile');
      if (resData.success) {
        const data = resData.data;
        setProfile({
          name: data.name || "", phone: data.phone || "", district: data.district || "",
          block: data.block || "", village: data.village || "", farm_size: data.farm_size || 0,
          crop_types: Array.isArray(data.crop_types) ? data.crop_types.join(", ") : (data.crop_types || ""), avatar_url: data.avatar_url || "",
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast({ title: t("common.error"), description: "Failed to load profile data", variant: "destructive" });
    } finally { setLoading(false); }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    toast({ title: "Not implemented", description: "Avatar upload to custom backend coming soon." });
    // const file = e.target.files?.[0];
    // if (!file || !user) return;
    // setUploading(true);
    // try {
    //   // TODO: Implement Multer upload
    // } catch (error) {
    //   console.error("Error uploading avatar:", error);
    //   toast({ title: t("common.error"), description: "Failed to upload profile picture", variant: "destructive" });
    // } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const payload = {
        name: profile.name, phone: profile.phone, district: profile.district,
        block: profile.block, village: profile.village, farm_size: profile.farm_size,
        crop_types: profile.crop_types.split(",").map(c => c.trim()), avatar_url: profile.avatar_url,
      };
      await api.put('/profile', payload);
      toast({ title: t("common.success"), description: "Profile updated successfully" });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ title: t("common.error"), description: "Failed to update profile", variant: "destructive" });
    } finally { setSaving(false); }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6 max-w-3xl mx-auto">
      <div className="bg-gradient-primary rounded-2xl p-6 text-primary-foreground">
        <h1 className="text-2xl font-bold">{t("profile.title")}</h1>
        <p className="text-primary-foreground/90">{t("profile.subtitle")}</p>
      </div>

      <Card>
        <CardHeader><CardTitle>{t("profile.profilePicture")}</CardTitle><CardDescription>{t("profile.uploadPicture")}</CardDescription></CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <Avatar className="h-32 w-32">
            <AvatarImage src={profile.avatar_url} />
            <AvatarFallback className="text-4xl"><User className="h-16 w-16" /></AvatarFallback>
          </Avatar>
          <div className="relative">
            <input type="file" id="avatar-upload" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            <Button onClick={() => document.getElementById("avatar-upload")?.click()} disabled={uploading} variant="outline">
              {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
              {uploading ? t("profile.uploading") : t("profile.uploadBtn")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("profile.personalInfo")}</CardTitle><CardDescription>{t("profile.updatePersonal")}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name"><User className="h-4 w-4 inline mr-2" />{t("profile.fullName")}</Label>
            <Input id="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Not given by you" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone"><Phone className="h-4 w-4 inline mr-2" />{t("profile.phoneNumber")}</Label>
            <Input id="phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="Not given by you" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t("profile.email")}</Label>
            <Input id="email" value={user?.email || ""} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">{t("profile.emailNote")}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("profile.locationDetails")}</CardTitle><CardDescription>{t("profile.locationUsed")}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="district"><MapPin className="h-4 w-4 inline mr-2" />{t("profile.district")}</Label>
            <Input id="district" value={profile.district} onChange={(e) => setProfile({ ...profile, district: e.target.value })} placeholder="Not given by you" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="block">{t("profile.block")}</Label>
            <Input id="block" value={profile.block} onChange={(e) => setProfile({ ...profile, block: e.target.value })} placeholder="Not given by you" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="village">{t("profile.village")}</Label>
            <Input id="village" value={profile.village} onChange={(e) => setProfile({ ...profile, village: e.target.value })} placeholder="Not given by you" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{t("profile.farmInfo")}</CardTitle><CardDescription>{t("profile.farmDetails")}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="farm_size"><Crop className="h-4 w-4 inline mr-2" />{t("profile.farmSize")}</Label>
            <Input id="farm_size" type="number" value={profile.farm_size || ""} onChange={(e) => setProfile({ ...profile, farm_size: parseFloat(e.target.value) || 0 })} placeholder="Not given by you" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="crop_types">{t("profile.cropTypes")}</Label>
            <Input id="crop_types" value={profile.crop_types} onChange={(e) => setProfile({ ...profile, crop_types: e.target.value })} placeholder="Not given by you" />
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full" size="lg">
        {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{t("profile.saving")}</> : t("profile.saveChanges")}
      </Button>
    </div>
  );
};

export default Profile;
