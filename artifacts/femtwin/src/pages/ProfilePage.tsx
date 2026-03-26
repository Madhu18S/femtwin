import React, { useState, useEffect } from "react";
import { useGetProfile, useCreateOrUpdateProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, Input, Button } from "@/components/ui";
import { Activity, Save, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ProfilePage() {
  const { data: profile, isLoading } = useGetProfile();
  const { mutate: updateProfile, isPending } = useCreateOrUpdateProfile();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    age: 30,
    height: 165,
    weight: 65,
    isPostpartum: false,
    monthsPostpartum: 0,
    hasHpvHistory: false,
    lastPapSmear: "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        age: profile.age,
        height: profile.height || 0,
        weight: profile.weight || 0,
        isPostpartum: profile.isPostpartum || false,
        monthsPostpartum: profile.monthsPostpartum || 0,
        hasHpvHistory: profile.hasHpvHistory || false,
        lastPapSmear: profile.lastPapSmear || "",
      });
    }
  }, [profile]);

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Activity className="w-8 h-8 text-primary animate-pulse" />
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ data: formData }, {
      onSuccess: () => {
        toast({
          title: "Profile Updated",
          description: "Your health profile has been successfully updated in the system.",
        });
      },
      onError: (err: any) => {
        toast({
          title: "Update Failed",
          description: err.message || "An error occurred.",
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold">HEALTH PROFILE</h1>
        <p className="text-muted-foreground mt-1">Manage your baseline physiological data.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>BIOMETRIC DATA</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-display tracking-widest text-muted-foreground">AGE (YEARS)</label>
                <Input 
                  type="number" 
                  value={formData.age} 
                  onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-display tracking-widest text-muted-foreground">HEIGHT (CM)</label>
                <Input 
                  type="number" 
                  value={formData.height} 
                  onChange={e => setFormData({...formData, height: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-display tracking-widest text-muted-foreground">WEIGHT (KG)</label>
                <Input 
                  type="number" 
                  value={formData.weight} 
                  onChange={e => setFormData({...formData, weight: Number(e.target.value)})} 
                />
              </div>
            </div>

            <div className="h-px w-full bg-white/10 my-4" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-4 bg-black/20 p-4 rounded-xl border border-white/5">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.isPostpartum}
                    onChange={e => setFormData({...formData, isPostpartum: e.target.checked})}
                    className="w-5 h-5 rounded border-white/20 bg-black/50 text-primary focus:ring-primary focus:ring-offset-background"
                  />
                  <span className="text-sm font-display tracking-widest">POSTPARTUM STATUS</span>
                </label>
                
                {formData.isPostpartum && (
                  <div className="space-y-2 pl-8">
                    <label className="text-xs font-display tracking-widest text-muted-foreground">MONTHS POSTPARTUM</label>
                    <Input 
                      type="number" 
                      value={formData.monthsPostpartum} 
                      onChange={e => setFormData({...formData, monthsPostpartum: Number(e.target.value)})} 
                    />
                  </div>
                )}
              </div>

              <div className="space-y-4 bg-black/20 p-4 rounded-xl border border-white/5">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.hasHpvHistory}
                    onChange={e => setFormData({...formData, hasHpvHistory: e.target.checked})}
                    className="w-5 h-5 rounded border-white/20 bg-black/50 text-primary focus:ring-primary focus:ring-offset-background"
                  />
                  <span className="text-sm font-display tracking-widest">HPV HISTORY</span>
                </label>
                
                <div className="space-y-2 pl-8">
                  <label className="text-xs font-display tracking-widest text-muted-foreground">LAST PAP SMEAR (YYYY-MM)</label>
                  <Input 
                    type="text" 
                    placeholder="2023-10"
                    value={formData.lastPapSmear} 
                    onChange={e => setFormData({...formData, lastPapSmear: e.target.value})} 
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <><Activity className="w-4 h-4 mr-2 animate-spin" /> SAVING...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" /> UPDATE PROFILE</>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
