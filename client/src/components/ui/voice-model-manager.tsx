import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Trash2, 
  Link, 
  Play, 
  Download,
  AlertCircle,
  CheckCircle,
  Mic2
} from "lucide-react";

interface VoiceModel {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  dateAdded: Date;
}

interface VoiceModelManagerProps {
  onSelectModel: (model: VoiceModel | null) => void;
  selectedModel: VoiceModel | null;
}

export default function VoiceModelManager({ onSelectModel, selectedModel }: VoiceModelManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [voiceName, setVoiceName] = useState("");
  const [voiceUrl, setVoiceUrl] = useState("");
  const [errors, setErrors] = useState<{name?: string; url?: string}>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch voice models
  const { data: voiceModels = [], isLoading } = useQuery<VoiceModel[]>({
    queryKey: ["/api/voice-models"],
    queryFn: () => apiRequest("/api/voice-models")
  });

  // Add voice model mutation
  const addModelMutation = useMutation({
    mutationFn: (data: {name: string; url: string}) => apiRequest("/api/voice-models", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice-models"] });
      setIsDialogOpen(false);
      setVoiceName("");
      setVoiceUrl("");
      setErrors({});
      toast({
        title: "Voice model added",
        description: "Your voice model has been saved successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add voice model",
        variant: "destructive"
      });
    }
  });

  // Delete voice model mutation
  const deleteModelMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/voice-models/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/voice-models"] });
      if (selectedModel) {
        onSelectModel(null);
      }
      toast({
        title: "Voice model deleted",
        description: "The voice model has been removed."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete voice model",
        variant: "destructive"
      });
    }
  });

  const validateForm = () => {
    const newErrors: {name?: string; url?: string} = {};
    
    if (!voiceName.trim()) {
      newErrors.name = "Voice name is required";
    } else if (voiceName.length > 50) {
      newErrors.name = "Name must be 50 characters or less";
    }
    
    if (!voiceUrl.trim()) {
      newErrors.url = "Voice model URL is required";
    } else {
      try {
        new URL(voiceUrl);
      } catch {
        newErrors.url = "Please enter a valid URL";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      addModelMutation.mutate({ name: voiceName.trim(), url: voiceUrl.trim() });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this voice model?")) {
      deleteModelMutation.mutate(id);
    }
  };

  const handleSelectModel = (model: VoiceModel) => {
    onSelectModel(selectedModel?.id === model.id ? null : model);
  };

  const totalModels = voiceModels.length;
  const maxModels = 500;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Mic2 className="h-5 w-5 text-secondary" />
            <CardTitle>Voice Models</CardTitle>
            <Badge variant="outline">{totalModels}/{maxModels}</Badge>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                className="bg-secondary hover:bg-secondary/90"
                disabled={totalModels >= maxModels}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Voice
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Voice Model</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="voice-name">Voice Name</Label>
                  <Input
                    id="voice-name"
                    placeholder="Enter voice name (e.g., Celebrity Voice)"
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500 mt-1">{errors.name}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="voice-url">Voice Model URL</Label>
                  <Input
                    id="voice-url"
                    placeholder="Paste voice model link here"
                    value={voiceUrl}
                    onChange={(e) => setVoiceUrl(e.target.value)}
                    className={errors.url ? "border-red-500" : ""}
                  />
                  {errors.url && (
                    <p className="text-sm text-red-500 mt-1">{errors.url}</p>
                  )}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setIsDialogOpen(false);
                      setVoiceName("");
                      setVoiceUrl("");
                      setErrors({});
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={addModelMutation.isPending}
                    className="bg-secondary hover:bg-secondary/90"
                  >
                    {addModelMutation.isPending ? "Adding..." : "Add Voice"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {totalModels >= maxModels && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You've reached the maximum limit of 500 voice models.
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="text-center py-4">Loading voice models...</div>
        ) : voiceModels.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Mic2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No voice models added yet</p>
            <p className="text-sm">Add your first voice model to get started</p>
          </div>
        ) : (
          <ScrollArea className="h-64">
            <div className="space-y-2">
              {voiceModels.map((model: VoiceModel) => (
                <div
                  key={model.id}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                    selectedModel?.id === model.id 
                      ? 'bg-secondary/10 border-secondary' 
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                  onClick={() => handleSelectModel(model)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium truncate">{model.name}</h4>
                      {selectedModel?.id === model.id && (
                        <CheckCircle className="h-4 w-4 text-secondary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">{model.url}</p>
                    <p className="text-xs text-gray-400">
                      Added {new Date(model.dateAdded).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 ml-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(model.url, '_blank');
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Link className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(model.id);
                      }}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {selectedModel && (
          <div className="mt-4 p-3 bg-secondary/5 rounded-lg">
            <div className="flex items-center space-x-2 text-sm">
              <Play className="h-4 w-4 text-secondary" />
              <span className="font-medium">Active Voice:</span>
              <span>{selectedModel.name}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}